// js/native.js — iPhone / iPad / Android features, used only inside the Capacitor app.
//
// On the website (GitHub Pages) every function here is a no-op or returns null, so the
// web app behaves exactly as before. Inside the app, Capacitor injects window.Capacitor
// and these helpers reach the native camera, barcode scanner and push notifications.

import { state, sbClient, getActiveUser, initSupabase } from './state.js';

const cap = () => window.Capacitor;

export function isNativeApp() {
  try { return !!(cap() && cap().isNativePlatform && cap().isNativePlatform()); } catch (_) { return false; }
}

export function nativePlatform() {
  return isNativeApp() ? cap().getPlatform() : 'web';
}

const pluginCache = {};
function plugin(name) {
  if (!isNativeApp()) return null;
  if (!pluginCache[name]) {
    try { pluginCache[name] = cap().registerPlugin(name); } catch (_) { return null; }
  }
  return pluginCache[name];
}

// ---------------------------------------------------------------------------
// Barcode / QR scanning (native camera scanner; works offline)
// Returns the scanned text, '' if the user cancelled, or null when native scanning
// is not available (the caller then falls back to the html5-qrcode web scanner).
// ---------------------------------------------------------------------------
export async function scanBarcodeNative() {
  const scanner = plugin('CapacitorBarcodeScanner');
  if (!scanner) return null;
  try {
    const res = await scanner.scanBarcode({
      hint: 17,            // ALL barcode and QR formats
      scanInstructions: 'Point the camera at a QR code or barcode',
      scanButton: false,
      scanText: ' ',
      cameraDirection: 1,  // back camera
      scanOrientation: 3,  // follow device rotation
      cancelButtonAccessibilityLabel: 'Cancel scan',
      android: { scanningLibrary: 'mlkit' },
    });
    return res && res.ScanResult ? String(res.ScanResult) : '';
  } catch (e) {
    const msg = String((e && (e.message || e.code)) || '');
    if (/cancel/i.test(msg)) return '';
    if (/permission|denied/i.test(msg)) throw new Error('Camera permission is off. Turn it on in Settings → SA Kitchen → Camera.');
    throw e;
  }
}

// ---------------------------------------------------------------------------
// Photos: native camera or photo library. Returns a JPEG data URL, or null on web.
// ---------------------------------------------------------------------------
export async function takePhotoNative({ maxWidth = 1024, quality = 70 } = {}) {
  const camera = plugin('Camera');
  if (!camera) return null;
  const photo = await camera.getPhoto({
    resultType: 'dataUrl',
    source: 'PROMPT', // lets the user choose camera or photo library
    quality,
    width: maxWidth,
    correctOrientation: true,
    allowEditing: false,
  });
  return photo && photo.dataUrl ? photo.dataUrl : null;
}

// ---------------------------------------------------------------------------
// Push notifications
// The device token is saved in Supabase (kms_push_devices, via kms_register_push_device) against
// the signed-in user.
// The send-push Edge Function delivers alerts to those devices (see supabase/functions/send-push).
// ---------------------------------------------------------------------------
let pushListenersReady = false;
let lastToken = '';

async function savePushToken(token) {
  lastToken = token;
  const u = getActiveUser();
  if (!sbClient || !token || !u) return;
  try {
    const { error } = await sbClient.rpc('kms_register_push_device', {
      p_token: token,
      p_platform: nativePlatform(),
      p_user_id: String(u.id),
      p_user_name: u.name || '',
    });
    if (error) console.warn('Push token save failed', error);
  } catch (e) { console.warn('Push token save failed', e); }
}

export async function initPushNotifications() {
  const push = plugin('PushNotifications');
  if (!push) return;
  try {
    if (!pushListenersReady) {
      pushListenersReady = true;
      await push.addListener('registration', (t) => savePushToken(t && t.value));
      await push.addListener('registrationError', (err) => console.warn('Push registration error', err));
      await push.addListener('pushNotificationActionPerformed', (action) => {
        const tab = action && action.notification && action.notification.data && action.notification.data.tab;
        if (tab && window.kmsOpenTab) window.kmsOpenTab(tab);
      });
    }
    let perm = await push.checkPermissions();
    if (perm.receive === 'prompt' || perm.receive === 'prompt-with-rationale') perm = await push.requestPermissions();
    if (perm.receive !== 'granted') return;
    await push.register();
  } catch (e) { console.warn('Push setup failed', e); }
}

// Call after a user signs in so the device is linked to the right person.
export function onUserSignedIn() {
  if (!isNativeApp()) return;
  if (lastToken) savePushToken(lastToken);
  else initPushNotifications();
}

// ---------------------------------------------------------------------------
// App start-up inside the native shell
// ---------------------------------------------------------------------------
export function initNativeShell() {
  if (!isNativeApp()) return;
  document.documentElement.classList.add('kms-native', 'kms-' + nativePlatform());

  // Reconnect and upload offline changes as soon as the device is back online.
  window.addEventListener('online', () => { try { initSupabase(); } catch (_) {} });

  // Coming back to the app from the background: refresh data and re-link push.
  const app = plugin('App');
  if (app) {
    app.addListener('appStateChange', (s) => {
      if (s && s.isActive) { try { initSupabase(); } catch (_) {} }
    }).catch(() => {});
  }

  try { const splash = plugin('SplashScreen'); if (splash) splash.hide(); } catch (_) {}

  if (state && state.activeUserId && !state.isLocked) initPushNotifications();
}

// ---------------------------------------------------------------------------
// Offline sign-in (app only)
// After a successful online sign-in, a salted PBKDF2 hash of the PIN is kept in the
// iOS Keychain / Android Keystore. With no connection, that person can sign in on this
// device for up to 30 days after their last online sign-in. Five wrong PINs in a row
// erase the saved hash, so the next sign-in has to be online again.
// ---------------------------------------------------------------------------
const OFFLINE_PIN_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;
const OFFLINE_PIN_MAX_FAILS = 5;
const OFFLINE_PIN_ITERATIONS = 210000;
const offlineKey = (userId) => 'kms-offline-pin:' + String(userId);
const failKey = (userId) => 'kms-offline-pin-fails:' + String(userId);

const toB64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
const fromB64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function pbkdf2(pin, salt, iterations) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(String(pin)), 'PBKDF2', false, ['deriveBits']);
  return crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, key, 256);
}

function sameBytes(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

export function offlineSignInAvailable() {
  return isNativeApp() && !!plugin('SecureStoragePlugin') && !!(window.crypto && crypto.subtle);
}

export async function rememberOfflinePin(userId, pin, role) {
  if (!offlineSignInAvailable() || !userId || !pin) return;
  try {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const hash = await pbkdf2(pin, salt, OFFLINE_PIN_ITERATIONS);
    const record = { v: 1, salt: toB64(salt), hash: toB64(hash), iter: OFFLINE_PIN_ITERATIONS, verifiedAt: Date.now(), role: role || '' };
    await plugin('SecureStoragePlugin').set({ key: offlineKey(userId), value: JSON.stringify(record) });
    try { localStorage.removeItem(failKey(userId)); } catch (_) {}
  } catch (e) { console.warn('Could not save offline sign-in', e); }
}

export async function forgetOfflinePin(userId) {
  if (!offlineSignInAvailable() || !userId) return;
  try { await plugin('SecureStoragePlugin').remove({ key: offlineKey(userId) }); } catch (_) {}
  try { localStorage.removeItem(failKey(userId)); } catch (_) {}
}

// Resolves { ok: true, role } or { ok: false, error: 'none' | 'expired' | 'bad_pin' | 'too_many' }.
export async function verifyOfflinePin(userId, pin) {
  if (!offlineSignInAvailable()) return { ok: false, error: 'none' };
  let record = null;
  try {
    const res = await plugin('SecureStoragePlugin').get({ key: offlineKey(userId) });
    record = JSON.parse(res.value);
  } catch (_) { return { ok: false, error: 'none' }; }
  if (!record || !record.salt || !record.hash) return { ok: false, error: 'none' };
  if (!(Date.now() - Number(record.verifiedAt || 0) <= OFFLINE_PIN_MAX_AGE_MS)) {
    await forgetOfflinePin(userId);
    return { ok: false, error: 'expired' };
  }
  const hash = new Uint8Array(await pbkdf2(pin, fromB64(record.salt), Number(record.iter) || OFFLINE_PIN_ITERATIONS));
  if (sameBytes(hash, fromB64(record.hash))) {
    try { localStorage.removeItem(failKey(userId)); } catch (_) {}
    return { ok: true, role: record.role || '' };
  }
  let fails = 0;
  try { fails = (Number(localStorage.getItem(failKey(userId))) || 0) + 1; localStorage.setItem(failKey(userId), String(fails)); } catch (_) {}
  if (fails >= OFFLINE_PIN_MAX_FAILS) {
    await forgetOfflinePin(userId);
    return { ok: false, error: 'too_many' };
  }
  return { ok: false, error: 'bad_pin' };
}
