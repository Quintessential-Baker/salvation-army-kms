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
    if (/permission|denied/i.test(msg)) throw new Error('Camera permission is off. Turn it on in Settings → Salvation Army KMS → Camera.');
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
