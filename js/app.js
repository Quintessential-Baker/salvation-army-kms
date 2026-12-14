import { runMasterPdfResetAndSync } from './december_menu_import.js?v=1796745202005';
import { renderSmartMenuView, initSmartMenuPanelHooks } from './menu_suggestions.js?v=1796213286051';
import { renderEodCloseout } from './views/eod_closeout.js?v=1796259195673';
import { showServiceCloseoutModal } from './service_closeout.js?v=1796183671151';
import {localDateStr, closeModal, LOCATIONS, TEMP_CHECKS, CLEANING_TASKS, STOCK_UNITS, normStockUnit, cleanItemName, addDays, dLabel, parseFlexibleDate, nowStamp, uid, esc, normUnit, formatKitchenFraction, formatKitchenAmt, isAnnouncementActiveToday, showToast, openModal, askConfirm, SHELF_PRESETS, normalizeInventoryItem, serviceDaysBetween, allMonTueWedFriBetween } from './utils.js';
// js/app.js?v=1796053455283'./utils.js';

import {STORAGE_KEY, SUPABASE_URL, SUPABASE_ANON_KEY, WEAK_PINS,
  state, undoSnapshot, sbClient, syncStatus, sessionPin,
  setRenderCallback, replaceState, setSessionPin, cloudManaged,
  saveState, getDefaultState, buildSeedInventory,
  normalizeRecipe, parsePastedRecipe, parseIngredientLine, recomputeIngredientPer100,
  ROLE_RANK, normalizeRole, sortUsersByRoleAndName, isAdminRole,
  canManageUserAccount, isMgmtOrHigher, isStaffOrHigher,
  getActiveUser, getAllowedTabs, ensureOwnerIntegrity,
  logActivity, snapUndo, doUndo, recordUsage, relearnPars,
  itemNeed, forecastWeekday, predictedPortions, demandForDays, suggestedOrderAmount,
  verifyPin, makeUser, newSalt, hashPin,
  updateSyncUI, edgeFetch, rpcLogin, rpcSetPin, pinErrorText,
  randomTempPin, stripLocalPins, requireRelogin,
  syncToSupabase, forceLiveStatus, initSupabase
, computeAccurateOrderSuggestions, getAlertConfig, buildWeeklyExecutiveDigest, evaluateSmartAlertTriggers, resetTo1113Inventory, loadDecember2026Menu, getAutoHolidayAndOrderAnnouncements , applyStandardExpirationOnReceive } from './state.js';
window.getAlertConfig = window.getAlertConfig || function() { return Object.assign({ recipients: [], lowStock: false, dailySummary: false, fridayAudit: false, monthlyOrder: false, lastSent: '' }, (state && state.alertConfig) || {}); };

import { renderDashboard } from './views/dashboard.js?v=1796209132305';
import { renderStock } from './views/stock.js?v=1796214843984';
import { renderOrders } from './views/orders.js?v=1796212636847';
import { VENDOR_CATALOG, getCatalogMetaForItem, getEffectiveUnitPrice, committedAndNetAvailable } from './state.js';
import { isNativeApp, scanBarcodeNative, initNativeShell, onUserSignedIn, offlineSignInAvailable, rememberOfflinePin, forgetOfflinePin, verifyOfflinePin } from './native.js';
import { renderReceive, showDonationTaxReceiptModal } from './views/receive.js';
import { renderMenu, showMenuPrintSuiteModal, showBulkMenuModal } from './views/menu.js?v=1796209132305';
import { renderPrep } from './views/prep.js?v=1796183200660';
import { renderRecipes, COMMUNITY_KITCHEN_STARTERS } from './views/recipes.js?v=1796212299086';
import { renderSafety, showBlankSafetySheetModal, showManualSafetyEntryModal } from './views/safety.js?v=1796259149283';
import { renderStorage } from './views/storage.js?v=1796209132305';
import { renderChecklists } from './views/checklists.js';
import { renderForecasting, destroyForecastChart } from './views/forecasting.js?v=1796218384660';
import { renderRecords } from './views/records.js?v=1796209132305';
import { renderReport } from './views/report.js?v=1796112302816';
import { renderUsers } from './views/users.js?v=1796256347370';
import {
  renderHelp, renderPageGuideBanner, tourState, getRoleTourSteps,
  lastDiagnosticReport, runSystemDiagnostics, showDiagnosticModal,
  runTourStepDemo, restoreTourDemoSandbox
} from './views/help.js?v=1796211616056';

let trainingStep = 0;

// Direct high-priority handler for Recipe Card + QR printing so no earlier click branch can intercept it
document.addEventListener('click', (e) => {
  if (e.target.closest('#btn-print-rec-modal-now')) {
    e.preventDefault();
    e.stopImmediatePropagation();
    window.print();
    return;
  }
  if (e.target.closest('#btn-print-recipe-sheet')) {
    e.preventDefault();
    e.stopImmediatePropagation();
    try {
      const rec = (state.recipes || []).find(r => r.id === state.selectedRecipeId) || (state.recipes || [])[0];
      if (!rec) { showToast('Select a recipe first', 'warn'); return; }
      const scale = Number(state.recipeScale || rec.base_servings || 65);
      const rNorm = typeof normalizeRecipe === 'function' ? normalizeRecipe(rec) : rec;
      const baseServ = Number(rNorm.base_servings || 65) || 65;
      const factor = scale / baseServ;
      let qrSvg = '';
      try {
        if (window.qrcode) {
          const qr = window.qrcode(0, 'M');
          qr.addData(String(rNorm.id || rec.id));
          qr.make();
          qrSvg = qr.createSvgTag({ cellSize: 3, margin: 1 });
        }
      } catch (_) {}
      document.body.classList.add('printing-modal');
      const cols = Array.from(new Set([40, 50, scale, 70, 80])).sort((a, b) => a - b);

      openModal(`Printable Standardized Recipe Card — ${rNorm.name}`, `
        <div class="space-y-3 text-xs">
          <div class="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-lg bg-black/5 border border-[var(--line)] no-print">
            <div class="opacity-80">Formatted as a <strong>1-Page Letter Standardized Recipe Card</strong> with scannable QR code &amp; 40–80 scaling matrix.</div>
            <button type="button" id="btn-print-rec-modal-now" class="kms-btn-navy px-4 py-1.5 text-xs font-semibold">Print Recipe Sheet (Letter)</button>
          </div>

          <div class="rounded-xl border-2 border-[#1b365d] overflow-hidden shadow-sm">
            <div class="bg-[#1b365d] text-white px-4 py-3 flex items-center justify-between gap-3 border-b-4 border-[#b3122b] print-keep">
              <div class="flex items-center gap-3 min-w-0">
                <div class="w-10 h-10 rounded-lg bg-[#b3122b] text-white flex items-center justify-center font-black text-base shadow shrink-0">SA</div>
                <div class="min-w-0">
                  <div class="sa-sub text-[10px] font-bold uppercase tracking-widest text-amber-300">The Salvation Army &bull; Butler, PA &bull; Standardized Recipe Card</div>
                  <h2 class="text-base sm:text-lg font-black tracking-tight leading-tight">${esc(rNorm.name)}</h2>
                  <div class="sa-meta text-[11px] text-white/90 mt-0.5">
                    Category: <strong>${esc(rNorm.category || 'Main')}</strong> &bull;
                    Prep: <strong>${rNorm.prep_min || 20}m</strong> &bull;
                    Cook: <strong>${rNorm.cook_min || 35}m</strong> &bull;
                    Active Target: <strong>${scale} Portions</strong>
                  </div>
                </div>
              </div>
              ${qrSvg ? `
                <div class="bg-white text-slate-900 p-1.5 rounded-lg text-center shrink-0 shadow">
                  <div class="w-14 h-14 flex items-center justify-center [&>svg]:w-full [&>svg]:h-full">${qrSvg}</div>
                  <div class="text-[9px] font-mono font-bold mt-0.5">${esc(rNorm.id)}</div>
                </div>
              ` : ''}
            </div>

            <div class="p-3 bg-white text-slate-900 space-y-2.5">
              ${((rNorm.allergens || []).length || rNorm.notes || rNorm.photo_url) ? `
                <div class="flex flex-wrap items-center justify-between gap-3 p-2.5 rounded-lg bg-slate-50 border border-slate-200 print-keep">
                  <div class="space-y-1 flex-1 min-w-[200px]">
                    ${(rNorm.allergens || []).length
                      ? `<div class="text-xs font-extrabold text-[#b3122b]">&#9888; FDA BIG 9 ALLERGENS: ${esc(rNorm.allergens.join(', ').toUpperCase())}</div>`
                      : `<div class="text-xs font-bold text-emerald-700">&#10003; No Major FDA Big 9 Allergens Listed</div>`}
                    ${rNorm.notes ? `<div class="text-xs text-slate-700"><strong>Chef / Service Notes:</strong> ${esc(rNorm.notes)}</div>` : ''}
                  </div>
                  ${rNorm.photo_url ? `<img src="${esc(rNorm.photo_url)}" alt="${esc(rNorm.name)}" class="w-16 h-16 rounded-lg object-cover border border-slate-300 shrink-0" />` : ''}
                </div>
              ` : ''}

              <div>
                <div class="flex items-center justify-between mb-1">
                  <span class="font-extrabold uppercase tracking-wider text-[11px] text-[#1b365d]">Scaled Ingredients Matrix (Active: ${scale} Portions Highlighted)</span>
                  <span class="text-[10px] font-semibold text-slate-500">Base Yield: ${baseServ} servings</span>
                </div>
                <table class="w-full text-left border-collapse border border-slate-300 text-xs">
                  <thead>
                    <tr class="bg-[#1b365d] text-white uppercase text-[10px]">
                      <th class="border border-black py-1.5 px-2">Ingredient</th>
                      ${cols.map(p => `<th class="border border-black py-1.5 px-2 text-center ${p === scale ? 'bg-[#b3122b] font-black' : ''}">${p} Port.${p === scale ? ' ★' : ''}</th>`).join('')}
                    </tr>
                  </thead>
                  <tbody>
                    ${(rNorm.ingredients || []).map((g, idx) => `
                      <tr class="${idx % 2 === 1 ? 'bg-slate-50' : 'bg-white'}">
                        <td class="border border-slate-300 py-1.5 px-2 font-bold">&#9744; ${esc(g.name)}</td>
                        ${cols.map(p => {
                          const f = p / baseServ;
                          const isTarget = p === scale;
                          return `<td class="border border-slate-300 py-1.5 px-2 text-center ${isTarget ? 'bg-red-50 font-black text-[#b3122b]' : 'font-semibold'}">${esc(formatKitchenAmt((g.qty || 0) * f, g.unit))}</td>`;
                        }).join('')}
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>

              ${(rNorm.steps || []).length ? `
                <div class="p-3 rounded-xl bg-slate-50 border border-slate-300 space-y-1.5 print-keep">
                  <div class="flex items-center justify-between border-b border-slate-200 pb-1">
                    <span class="font-extrabold uppercase tracking-wider text-[11px] text-[#1b365d]">Preparation &amp; Service Directions</span>
                    <span class="text-[10px] font-bold text-[#b3122b]">Cook &ge;165&deg;F &bull; Hot Hold &ge;135&deg;F &bull; Cold &le;41&deg;F</span>
                  </div>
                  <ol class="list-decimal list-inside space-y-1 text-xs leading-relaxed text-black">
                    ${rNorm.steps.map(s => `<li>${esc(s)}</li>`).join('')}
                  </ol>
                </div>
              ` : ''}

              <div class="grid grid-cols-3 gap-3 pt-1 text-[11px] font-semibold text-slate-700 print-keep">
                <div class="border-b border-black pb-0.5">Prepared By:</div>
                <div class="border-b border-black pb-0.5">Final Cook Temp (&ge;165&deg;F):</div>
                <div class="border-b border-black pb-0.5">Date / Portions Made:</div>
              </div>
            </div>
          </div>
        </div>
      `);
    } catch (err) {
      console.error('Print Recipe + QR error:', err);
      showToast('Recipe print error: ' + (err && err.message ? err.message : err), 'error');
    }
  }
}, true);
let inactivityTimer = null;
const firedAlertIds = new Set();

function pruneExpiredAlerts() {
  const todayStr = localDateStr();
  if (!Array.isArray(state.announcements)) return;
  const before = state.announcements.length;
  state.announcements = state.announcements.filter(a => !a.expires_at || a.expires_at >= todayStr);
  if (state.announcements.length !== before) saveState();
}

function checkScheduledAlerts() {
  const now = new Date();
  const todayStr = localDateStr(now);
  const u = getActiveUser();
  let triggered = false;
  (state.announcements || []).forEach(a => {
    if (!a.alert_at || firedAlertIds.has(a.id + ':' + todayStr)) return;
    if (a.dismissed_by && a.dismissed_by[u.id] === todayStr) return;
    if (isAnnouncementActiveToday(a, now)) {
      const goLiveMs = new Date(a.alert_at).getTime();
      if (!isNaN(goLiveMs) && now.getTime() - goLiveMs >= 0 && now.getTime() - goLiveMs < 120000) {
        firedAlertIds.add(a.id + ':' + todayStr);
        showToast(`Alert: ${a.title}`, a.priority === 'urgent' ? 'error' : 'warn');
        triggered = true;
      }
    }
  });
  if (triggered && state.activeTab === 'dashboard') render();
}

// Navigation Definition (5 clean groups)
const NAV_GROUPS = [
  { id: 'home', label: 'Home', tabs: [{ id: 'dashboard', label: 'Dashboard' }] },
  { id: 'stock', label: 'Stock & Orders', tabs: [
    { id: 'stock', label: 'Stock' },
    { id: 'orders', label: 'Orders & POs' },
    { id: 'receive', label: 'PO Check-In & Donations' },
    { id: 'records', label: 'Blind Count & Waste' }
  ]},
  { id: 'kitchen', label: 'Kitchen & Menu', tabs: [
    { id: 'menu', label: 'Menu & Daily Sheet' }, { id: 'menu_planner', label: 'Smart Menu Planner' },
    { id: 'prep', label: 'Next-Day Prep' },
    { id: 'recipes', label: 'Recipes' }
  ]},
  { id: 'safety', label: 'Safety & Forecast', tabs: [
    { id: 'safety', label: 'Temps & Cleaning' },
    { id: 'storage', label: 'Date Labels & Salad Bar' },
    { id: 'checklists', label: 'Checklists' },
    { id: 'forecasting', label: 'Served & Forecast' }
  ]},
  { id: 'eod', label: 'EOD Closeout', tabs: [{ id: 'eod', label: 'EOD Closeout' }] }, { id: 'admin', label: 'Admin & Reports', tabs: [
    { id: 'report', label: 'Monthly Report' },
    { id: 'users', label: 'Users & Activity' },
    { id: 'help', label: 'Help & Training' }
  ]}
];

function updateChatBadge() {
  const badge = document.getElementById('chat-badge');
  if (!badge) return;
  const u = getActiveUser();
  const lastRead = (state.chatLastRead && state.chatLastRead[u.id]) || 0;
  const unread = (state.messages || []).filter(m =>
    m.sender_id !== u.id &&
    (m.recipient_id === 'ALL' || m.recipient_id === u.id) &&
    (m.created_at_ms || 0) > lastRead
  ).length;
  badge.textContent = String(unread);
  badge.classList.toggle('hidden', unread === 0);
}

function renderNav() {
  const locked = !!state.isLocked;
  ['btn-sync-pill', 'btn-quick-help', 'btn-open-chat', 'btn-switch-user', 'btn-lock-app', 'btn-tools', 'nav-groups', 'nav-subtabs', 'mobile-dock'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.toggle('hidden', locked);
  });
  const tmEl = document.getElementById('tools-menu');
  if (tmEl && locked) tmEl.classList.add('hidden');
  if (locked) {
    closeModal();
    document.getElementById('hdr-user').textContent = 'Locked';
    return;
  }
  const u = getActiveUser();
  const allowed = getAllowedTabs(u);
  if (!allowed.includes(state.activeTab)) state.activeTab = allowed[0];
  document.getElementById('hdr-user').textContent = `${u.name} (${u.role})`;
  updateChatBadge();

  const activeGrp = NAV_GROUPS.find(g => g.tabs.some(t => t.id === state.activeTab)) || NAV_GROUPS[0];
  const grpEl = document.getElementById('nav-groups');
  grpEl.innerHTML = NAV_GROUPS.map(g => {
    const visTabs = (Array.isArray(g && g.tabs) ? g.tabs : []).filter(t => allowed.includes(t.id));
    if (!visTabs.length) return '';
    const isOn = g.id === activeGrp.id;
    return `<button type="button" data-grp="${g.id}" class="px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition ${isOn ? 'bg-[#b3122b] text-white shadow' : 'text-white/80 hover:bg-white/10'}">${g.label}</button>`;
  }).join('');

  const subEl = document.getElementById('nav-subtabs');
  const visSub = (Array.isArray(activeGrp.tabs) ? activeGrp.tabs : []).filter(t => allowed.includes(t.id));
  subEl.classList.toggle('hidden', visSub.length <= 1);
  subEl.innerHTML = visSub.map(t => {
    const isOn = t.id === state.activeTab;
    return `<button type="button" data-tab="${t.id}" class="px-3 py-1 rounded-md text-xs font-semibold transition ${isOn ? 'bg-white text-[#1b365d] shadow-sm' : 'text-white/85 hover:bg-white/15'}">${t.label}</button>`;
  }).join('');

  const dockEl = document.getElementById('mobile-dock');
  const dockTabs = [
    ['dashboard', 'Home'], ['stock', 'Stock'], ['menu', 'Menu'], ['safety', 'Safety'], ['receive', 'PO & Donations']
  ].filter(([id]) => allowed.includes(id));
  dockEl.innerHTML = dockTabs.map(([id, lbl]) => `
    <button type="button" data-tab="${id}" class="px-2.5 py-1.5 rounded-lg text-xs font-bold ${state.activeTab === id ? 'bg-[#b3122b] text-white' : 'opacity-75'}">${lbl}</button>
  `).join('');
}

function checkMandatoryModals() {
  const u = getActiveUser();
  const pinB = document.getElementById('pin-change-backdrop');
  const trnB = document.getElementById('training-backdrop');
  if (state.isLocked) {
    pinB.classList.add('hidden'); pinB.classList.remove('flex');
    trnB.classList.add('hidden'); trnB.classList.remove('flex');
    return;
  }
  if (u.must_change_pin) {
    document.getElementById('pin-change-sub').textContent = `Hi ${u.name}, please set your personal 6+ character PIN before using the system.`;
    pinB.classList.remove('hidden'); pinB.classList.add('flex');
    trnB.classList.add('hidden'); trnB.classList.remove('flex');
    return;
  }
  pinB.classList.add('hidden'); pinB.classList.remove('flex');
  const pendingTrn = (state.trainingModules || []).filter(m => (m.role === 'ALL' || normalizeRole(m.role) === normalizeRole(u.role)) && !(u.completed_training_ids || []).includes(m.id));
  if (pendingTrn.length && !u.onboarding_completed) {
    if (trainingStep >= pendingTrn.length) trainingStep = pendingTrn.length - 1;
    const mod = pendingTrn[trainingStep];
    document.getElementById('trn-title').textContent = mod.title;
    document.getElementById('trn-body').textContent = mod.content;
    document.getElementById('trn-step').textContent = `${trainingStep + 1} / ${pendingTrn.length}`;
    document.getElementById('btn-trn-prev').disabled = trainingStep === 0;
    document.getElementById('btn-trn-next').textContent = trainingStep === pendingTrn.length - 1 ? 'Complete Training ✓' : 'Next →';
    trnB.classList.remove('hidden'); trnB.classList.add('flex');
  } else {
    trnB.classList.add('hidden'); trnB.classList.remove('flex');
  }
}

export function render() {
  if (typeof state !== 'undefined' && state.activeTab !== 'help') { document.querySelectorAll('#kms-help-root, #kms-training-center, #kms-policy-update-controls, #butler-simple-help').forEach(el => el.remove()); }
  const lockEl = document.getElementById('lock-screen');
  if (lockEl && sessionPin) {
    lockEl.classList.add('hidden');
    lockEl.style.display = 'none';
  }
  relearnPars();
  renderNav();
  updateSyncUI();
  destroyForecastChart();
  const main = document.getElementById('app-main');

  if (state.isLocked) {
    const activeUsers = sortUsersByRoleAndName(state.users.filter(u => u.active !== false));
    main.innerHTML = `
      <div class="max-w-md mx-auto mt-10 kms-card p-6 space-y-4 shadow-md">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-lg bg-[#b3122b] text-white flex items-center justify-center font-bold">SA</div>
          <div>
            <h2 class="text-base font-bold">Kitchen OS Locked</h2>
            <p class="text-xs opacity-70">Select your profile and enter your PIN.</p>
          </div>
        </div>
        <form id="form-unlock" class="space-y-3">
          <select name="userId" class="kms-input w-full text-sm">
            ${activeUsers.map(u => `<option value="${u.id}" ${u.id === state.activeUserId ? 'selected' : ''}>${esc(u.name)} — ${esc(u.role)}</option>`).join('')}
          </select>
          <input name="pin" type="password" required placeholder="Enter your personal PIN" class="kms-input w-full text-sm" />
          <div id="unlock-err" class="text-xs font-bold text-red-600 hidden">Incorrect PIN.</div>
          <button type="submit" class="kms-btn-primary w-full py-2.5 text-sm">Sign In &amp; Unlock</button>
        </form>
      </div>
    `;
    checkMandatoryModals();
    return;
  }

  try {
    switch (state.activeTab) {
    case 'dashboard': renderDashboard(main); break;
    case 'stock': renderStock(main); break;
    case 'orders': renderOrders(main); break;
    case 'receive': renderReceive(main); break;
    case 'menu': renderMenu(main); break;
    case 'menu_planner': renderSmartMenuView(main); break;
    case 'prep': renderPrep(main); break;
    case 'recipes': renderRecipes(main); break;
    case 'safety': renderSafety(main); break;
    case 'storage': renderStorage(main); break;
    case 'checklists': renderChecklists(main); break;
    case 'forecasting': renderForecasting(main); break;
    case 'eod': renderEodCloseout(main); break;case 'records': renderRecords(main); break;
    case 'report': renderReport(main); break;
    case 'users': renderUsers(main); break;
    case 'help': renderHelp(main); break;
    default: renderDashboard(main);
    }
  } catch (viewErr) {
    console.error("View render error:", viewErr);
    main.innerHTML = `<div class="kms-card p-5 border-l-4 border-l-red-600 space-y-2"><div class="text-xs font-extrabold uppercase text-red-600">Module Render Diagnostics</div><p class="text-xs font-semibold">${String(viewErr && viewErr.message || viewErr)}</p></div>`;
  }

  const guideHtml = renderPageGuideBanner(state.activeTab);
  if (guideHtml) main.insertAdjacentHTML('afterbegin', guideHtml);

  if (tourState.active) {
    const steps = getRoleTourSteps();
    const idx = Math.min(tourState.stepIndex, Math.max(0, steps.length - 1));
    const step = steps[idx];
    if (step) {
      if (!tourState.completedTabs) tourState.completedTabs = {};
      tourState.completedTabs[step.tab] = true;
      const pct = Math.round(((idx + 1) / steps.length) * 100);
      const banner = document.createElement('div');
      banner.id = 'tour-banner';
      banner.className = 'mb-4 bg-[#1b365d] text-white rounded-xl p-4 shadow-lg border border-white/20 no-print';
      banner.innerHTML = `
        <div class="space-y-2.5">
          <div class="w-full h-1.5 bg-white/15 rounded-full overflow-hidden">
            <div class="h-full bg-emerald-400 transition-all duration-300" style="width:${pct}%"></div>
          </div>
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div class="space-y-1.5 flex-1 min-w-[240px]">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="px-2 py-0.5 rounded bg-emerald-500 text-white text-[10px] font-extrabold uppercase tracking-wider">Interactive Demo &bull; Step ${idx + 1} of ${steps.length}</span>
                <strong class="text-sm sm:text-base text-white">${esc(step.title)}</strong>
              </div>
              <p class="text-xs sm:text-sm text-white/95 leading-relaxed">${esc(step.desc)}</p>
              <p class="text-xs text-emerald-200 font-medium"><strong>How to Use:</strong> ${esc(step.tryIt)}</p>
              ${tourState.demoActive && tourState.demoNote ? `<div class="mt-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/25 border border-emerald-300/40 text-xs text-emerald-100"><strong>Live Demo Active:</strong> ${esc(tourState.demoNote)} <span class="opacity-80">(Sandboxed — restores automatically on Next or Skip)</span></div>` : ''}
            </div>
            <div class="flex flex-wrap items-center gap-1.5 shrink-0">
              <button type="button" id="btn-tour-demo" class="px-3 py-1.5 rounded-lg ${tourState.demoActive ? 'bg-amber-400 text-slate-950' : 'bg-sky-400 text-slate-950'} text-xs font-extrabold hover:opacity-90">${tourState.demoActive ? 'Reset Demo Data' : '▶ Demonstrate Feature'}</button>
              <button type="button" id="btn-tour-prev" ${idx === 0 ? 'disabled' : ''} class="px-2.5 py-1.5 rounded-lg border border-white/30 text-white text-xs font-semibold ${idx === 0 ? 'opacity-40 cursor-not-allowed' : 'hover:bg-white/15'}">&larr; Back</button>
              ${idx < steps.length - 1
                ? `<button type="button" id="btn-tour-next" class="px-3.5 py-1.5 rounded-lg bg-[#b3122b] hover:bg-[#910d22] text-white text-xs font-semibold">Next Feature &rarr;</button>`
                : `<button type="button" id="btn-tour-finish" class="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold">Finish Tour &#10003;</button>`}
              <button type="button" id="btn-tour-exit" class="px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-semibold">Skip Tour</button>
            </div>
          </div>
        </div>
      `;
      main.insertAdjacentElement('afterbegin', banner);
    }
  }
  checkMandatoryModals();
}

setRenderCallback(() => {
  // Never wipe the PIN login form while locked if it is already rendered
  if (state.isLocked && document.getElementById('form-unlock')) return;
  // Never steal focus or erase text while the user is typing or inside an open modal
  const ae = document.activeElement;
  const isTyping = ae && /^(INPUT|TEXTAREA|SELECT)$/i.test(ae.tagName);
  const modalOpen = Boolean(
    document.getElementById('tc-login-modal') ||
    document.querySelector('#modal-backdrop:not(.hidden), .kms-modal-open')
  );
  if (isTyping || modalOpen) return;
  render();
});

// Modals & Helpers
function showSwitchUserModal() {
  const active = sortUsersByRoleAndName(state.users.filter(u => u.active !== false));
  openModal('Switch User (PIN Required)', `
    <form id="form-switch-user" class="space-y-3">
      <select name="userId" class="kms-input w-full text-sm">${active.map(u => `<option value="${u.id}" ${u.id === state.activeUserId ? 'selected' : ''}>${esc(u.name)} — ${esc(u.role)}</option>`).join('')}</select>
      <input name="pin" type="password" required placeholder="Enter PIN" class="kms-input w-full text-sm" />
      <div id="sw-err" class="text-xs font-bold text-red-600 hidden">Incorrect PIN.</div>
      <button type="submit" class="kms-btn-primary w-full py-2 text-sm">Verify &amp; Switch</button>
    </form>
  `);
}

function showAnnouncementEditorModal(annId) {
  const a = annId ? (state.announcements || []).find(x => x.id === annId) : null;
  const isEdit = !!a;
  const rep = (isEdit && a.repeat_rule) ? a.repeat_rule : 'none';
  const repDays = isEdit && Array.isArray(a.repeat_days) ? a.repeat_days.map(Number) : [];
  const dayOpts = [[0,'Sun'],[1,'Mon'],[2,'Tue'],[3,'Wed'],[4,'Thu'],[5,'Fri'],[6,'Sat']];
  openModal(isEdit ? 'Edit Announcement / Reminder' : 'Post Kitchen Announcement or Reminder', `
    <form id="form-save-announcement" class="space-y-3">
      <input type="hidden" name="annId" value="${isEdit ? esc(a.id) : ''}" />
      ${!isEdit ? `
        <div class="flex flex-wrap items-center gap-1.5 pb-1">
          <span class="text-[11px] font-semibold opacity-70">Quick Preset:</span>
          <button type="button" id="btn-preset-weekly-order" class="kms-btn-alt px-2.5 py-1 text-[11px]">Weekly Order Reminder (Fridays)</button>
        </div>
      ` : ''}
      <div>
        <label class="block text-xs font-semibold mb-1">Title</label>
        <input name="title" type="text" required value="${isEdit ? esc(a.title) : ''}" placeholder="e.g. Weekly Marberger &amp; Produce Order" class="kms-input w-full text-sm" />
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label class="block text-xs font-semibold mb-1">Color-Coded Urgency</label>
          <select name="priority" class="kms-input w-full text-sm">
            <option value="urgent" ${isEdit && a.priority === 'urgent' ? 'selected' : ''}>Red — Critical / Holiday Alert</option>
            <option value="reminder" ${!isEdit || a.priority === 'reminder' ? 'selected' : ''}>Amber — Important Reminder</option>
            <option value="info" ${isEdit && a.priority === 'info' ? 'selected' : ''}>Blue — General Info</option>
          </select>
        </div>
        <div>
          <label class="block text-xs font-semibold mb-1">Start / Alert Time (Optional)</label>
          <input name="alertAt" type="datetime-local" value="${isEdit && a.alert_at ? esc(a.alert_at) : ''}" class="kms-input w-full text-sm" />
        </div>
      </div>
      <div class="p-3 rounded-lg border border-[var(--line)] space-y-2">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold mb-1">Repeat Schedule</label>
            <select id="ann-repeat-select" name="repeat" class="kms-input w-full text-xs font-medium">
              <option value="none" ${rep === 'none' ? 'selected' : ''}>No Repeat (One-Time)</option>
              <option value="daily" ${rep === 'daily' ? 'selected' : ''}>Daily (Every Day)</option>
              <option value="weekly" ${rep === 'weekly' ? 'selected' : ''}>Weekly (Pick Day(s))</option>
              <option value="biweekly" ${rep === 'biweekly' ? 'selected' : ''}>Every 2 Weeks (Pick Day(s))</option>
              <option value="monthly" ${rep === 'monthly' ? 'selected' : ''}>Monthly (Same Day of Month)</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-semibold mb-1">Auto-Delete After Date (Optional)</label>
            <input name="expiresAt" type="date" value="${isEdit && a.expires_at ? esc(a.expires_at) : ''}" class="kms-input w-full text-xs" />
          </div>
        </div>
        <div id="ann-repeat-days-wrap" class="${rep === 'weekly' || rep === 'biweekly' ? '' : 'hidden'} pt-1">
          <label class="block text-[11px] font-semibold opacity-75 mb-1">Repeat on Day(s) of Week</label>
          <div class="flex flex-wrap gap-1.5">
            ${dayOpts.map(([dVal, dLbl]) => `
              <label class="inline-flex items-center gap-1 px-2 py-1 rounded border border-[var(--line)] text-xs cursor-pointer">
                <input type="checkbox" name="repeatDays" value="${dVal}" ${repDays.includes(dVal) ? 'checked' : ''} class="accent-[#b3122b]" />
                <span>${dLbl}</span>
              </label>
            `).join('')}
          </div>
        </div>
      </div>
      <div>
        <label class="block text-xs font-semibold mb-1">Message</label>
        <textarea name="body" rows="3" required placeholder="Details for staff and volunteers..." class="kms-input w-full text-sm">${isEdit ? esc(a.body) : ''}</textarea>
      </div>
      <button type="submit" class="kms-btn-primary w-full py-2 text-sm">${isEdit ? 'Save Announcement' : 'Post / Schedule Announcement'}</button>
    </form>
  `);
}

function buildNotifyLinks(recipients, subject, body) {
  const emails = recipients.map(r => r.email).filter(Boolean);
  const mailHref = emails.length
    ? `mailto:${encodeURIComponent(emails.join(','))}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    : `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  return { mailHref, emails, hasContacts: emails.length > 0 };
}

function sendPushAlert(recipients, subject, text) {
  // Phone / tablet push for anyone signed in to the iOS or Android app (see supabase/functions/send-push).
  const userIds = Array.from(new Set((recipients || []).map(r => r && r.id).filter(Boolean).map(String)));
  if (!sbClient || !userIds.length) return;
  edgeFetch('send-push', { body: JSON.stringify({ user_ids: userIds, title: subject, body: text }) }).catch(() => {});
}

async function sendBackgroundAlert(recipients, subject, text) {
  if (!sbClient) return false;
  sendPushAlert(recipients, subject, text);
  const uniqueTo = Array.from(new Set((recipients || []).map(r => r.email).filter(Boolean)));
  if (!uniqueTo.length) return false;
  try {
    const res = await edgeFetch('notify-alert', {
      body: JSON.stringify({ to: uniqueTo, subject, text })
    });
    const data = await res.json().catch(() => ({}));
    return res.ok && data && data.ok !== false;
  } catch (e) {
    return false;
  }
}

function invokeScrapeRecipe(payload) {
  const fallbackClientFetch = async (url) => {
    if (!url) throw new Error('Edge Function unavailable');
    const r = await fetch('https://r.jina.ai/' + url, { headers: { 'Accept': 'text/plain' } });
    if (!r.ok) throw new Error('Could not fetch recipe from URL (HTTP ' + r.status + '). Try copying and pasting the recipe text below.');
    const md = await r.text();
    const lines = md.split(/\r?\n/).map(l => l.trim());
    let name = '', baseServings = 4, mode = 'none';
    const ingredients = [], steps = [];
    for (const raw of lines) {
      if (!raw) continue;
      const tm = raw.match(/^Title:\s*(.+)$/i);
      if (tm && !name) { name = tm[1].replace(/\s*[-|].*(Allrecipes|Food Network|Recipe).*$/i, '').trim(); continue; }
      if (!name && /^#\s+/.test(raw)) { name = raw.replace(/^#+\s*/, '').trim(); continue; }
      const ym = raw.match(/^(?:Yield|Servings|Serves)\s*:?\s*(\d+)/i);
      if (ym) { baseServings = Math.max(1, Number(ym[1])); continue; }
      if (/^#{1,4}\s*Ingredients\b|^Ingredients\s*:?$/i.test(raw)) { mode = 'ing'; continue; }
      if (/^#{1,4}\s*(?:Directions|Instructions|Method|Steps)\b|^(?:Directions|Instructions|Method)\s*:?$/i.test(raw)) { mode = 'step'; continue; }
      if (/^#{1,4}\s*(?:Nutrition|Reviews|Shop|Related|More|Video|Cook's Note|Notes)\b/i.test(raw)) { if (ingredients.length && steps.length) break; mode = 'none'; continue; }
      const clean = raw.replace(/^[-*•\[\]xX\s]+(?=[A-Za-z0-9¼½¾⅓⅔⅛])/, '').replace(/^\*+|\*+$/g, '').trim();
      if (!clean || /^!\[|^\[.*\]\(http/.test(raw)) continue;
      if (mode === 'ing' && clean.length < 180) ingredients.push(clean);
      else if (mode === 'step') { const st = clean.replace(/^\d+[\.\)]\s*/, '').trim(); if (st.length > 8) steps.push(st); }
    }
    if (!ingredients.length) throw new Error('No recipe ingredients found on that page. Copy and paste the recipe text below instead.');
    return { ok: true, recipe: { name: name || 'Imported Recipe', category: 'Main Entree', base_servings: baseServings, prep_min: 20, cook_min: 35, ingredients, steps, source_url: url } };
  };

  return edgeFetch('scrape-recipe', { body: JSON.stringify(payload) })
    .then(async res => {
      const data = await res.json().catch(() => ({}));
      if (!res.ok || (data && data.ok === false)) {
        if (payload && payload.url) return await fallbackClientFetch(payload.url);
        throw new Error((data && data.error) || ('Edge Function HTTP ' + res.status));
      }
      return data;
    })
    .catch(async err => {
      if (payload && payload.url) return await fallbackClientFetch(payload.url);
      throw err;
    });
}

function showChatModal() {
  const u = getActiveUser();
  if (!state.chatLastRead) state.chatLastRead = {};
  state.chatLastRead[u.id] = Date.now();
  updateChatBadge();
  const target = state._chatTarget || 'ALL';
  const editingId = state._editingMsgId || null;
  const others = (state.users || []).filter(x => x.active !== false && x.id !== u.id);
  const visibleMsgs = (state.messages || []).filter(m => {
    if (target === 'ALL') return m.recipient_id === 'ALL' || !m.recipient_id;
    return (m.sender_id === u.id && m.recipient_id === target) || (m.sender_id === target && m.recipient_id === u.id);
  }).slice(-40);
  const targetUser = target === 'ALL' ? null : others.find(x => x.id === target);
  const notifyRecips = target === 'ALL' ? others : (targetUser ? [targetUser] : []);
  const lastMsg = visibleMsgs[visibleMsgs.length - 1];
  const links = buildNotifyLinks(
    notifyRecips,
    `Salvation Army KMS ${target === 'ALL' ? 'Alert' : 'DM from ' + u.name}`,
    lastMsg ? `${lastMsg.sender_name}: ${lastMsg.body}` : ''
  );

  openModal('Kitchen Alerts & Private DMs', `
    <div class="space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-1.5 text-xs">
        <div class="flex flex-wrap items-center gap-1.5">
          <button type="button" data-chat-target="ALL" class="px-2.5 py-1 rounded-lg font-bold border ${target === 'ALL' ? 'bg-[#b3122b] text-white border-[#b3122b]' : 'border-[var(--line)] hover:bg-black/5'}">Alert All (Broadcast)</button>
          ${others.map(o => `
            <button type="button" data-chat-target="${o.id}" class="px-2.5 py-1 rounded-lg font-semibold border ${target === o.id ? 'bg-[#1b365d] text-white border-[#1b365d]' : 'border-[var(--line)] hover:bg-black/5'}">DM: ${esc(o.name)} (${esc(o.role)})</button>
          `).join('')}
        </div>
        ${visibleMsgs.length && isMgmtOrHigher(u) ? `<button type="button" id="btn-clear-chat-thread" class="text-[11px] font-semibold text-red-500 hover:underline px-1.5 py-1">Clear Thread</button>` : ''}
      </div>
      <div class="max-h-60 overflow-y-auto space-y-2 p-2 rounded-lg bg-black/5">
        ${!visibleMsgs.length ? `<p class="text-xs opacity-60 text-center py-6">${target === 'ALL' ? 'No broadcast alerts yet.' : 'No private messages with ' + esc(targetUser ? targetUser.name : 'user') + ' yet.'}</p>` : visibleMsgs.map(m => {
          const canEditMsg = (m.sender_id === u.id) || isMgmtOrHigher(u);
          const isEditing = editingId === m.id;
          return `
          <div class="p-2.5 rounded-lg kms-card text-xs ${m.sender_id === u.id ? 'border-l-4 border-l-[#1b365d]' : ''}">
            <div class="flex items-start justify-between gap-2">
              <div class="font-bold">
                ${esc(m.sender_name)}
                ${m.recipient_id && m.recipient_id !== 'ALL' ? `<span class="opacity-65 font-normal">&rarr; ${esc(m.recipient_name)} (Private)</span>` : ''}
                <span class="opacity-60 font-normal">(${esc(m.timestamp_label)})</span>
                ${m.priority === 'urgent' ? '<span class="tag tag-OUT ml-1">URGENT</span>' : ''}
                ${m.edited ? '<span class="opacity-55 font-normal italic ml-1">(edited)</span>' : ''}
              </div>
              ${canEditMsg && !isEditing ? `
                <div class="flex items-center gap-2 shrink-0 text-[11px]">
                  <button type="button" data-edit-msg="${esc(m.id)}" class="font-semibold text-[var(--navy)] hover:underline">Edit</button>
                  <button type="button" data-del-msg="${esc(m.id)}" class="font-semibold text-red-500 hover:underline">Delete</button>
                </div>
              ` : ''}
            </div>
            ${isEditing ? `
              <form class="form-edit-msg mt-2 space-y-2" data-msg-id="${esc(m.id)}">
                <textarea name="body" rows="2" required class="kms-input w-full text-xs leading-relaxed">${esc(m.body)}</textarea>
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <label class="flex items-center gap-1.5 text-xs font-bold cursor-pointer"><input type="checkbox" name="urgent" ${m.priority === 'urgent' ? 'checked' : ''} /> Urgent</label>
                  <div class="flex gap-1.5">
                    <button type="button" id="btn-cancel-edit-msg" class="kms-btn-alt px-2.5 py-1 text-xs">Cancel</button>
                    <button type="submit" class="kms-btn-ok px-3 py-1 text-xs">Update</button>
                  </div>
                </div>
              </form>
            ` : `<div class="mt-1 whitespace-pre-line">${esc(m.body)}</div>`}
          </div>
        `; }).join('')}
      </div>
      <form id="form-chat" class="space-y-2">
        <input type="hidden" name="recipientId" value="${esc(target)}" />
        <div class="flex flex-wrap gap-2">
          <input name="body" required placeholder="${target === 'ALL' ? 'Alert everyone in the kitchen...' : 'Private message to ' + esc(targetUser ? targetUser.name : '') + '...'}" class="kms-input flex-1 min-w-[180px] text-sm" />
          <label class="flex items-center gap-1 text-xs font-bold"><input type="checkbox" name="urgent" /> Urgent</label>
        </div>
        <div class="flex flex-wrap gap-2">
          <button type="submit" class="kms-btn-primary flex-1 py-2 text-sm">${target === 'ALL' ? 'Send Alert to All' : 'Send Private DM'}</button>
          <a href="${links.mailHref}" class="kms-btn-alt px-3 py-2 text-xs font-semibold text-center">Email Alert</a>
        </div>
      </form>
    </div>
  `);
}

function showQrLabelsModal() {
  const cards = state.items.filter(i => !i.discontinued).slice(0, 30).map(item => {
    let svg = '';
    try {
      if (window.qrcode) {
        const qr = window.qrcode(0, 'M');
        qr.addData(item.sku);
        qr.make();
        svg = qr.createSvgTag({ cellSize: 2, margin: 1 });
      }
    } catch (e) {}
    return `
      <div class="p-2 border border-dashed border-gray-400 rounded flex items-center gap-2 text-xs qr-label-card">
        <div class="shrink-0">${svg || esc(item.sku)}</div>
        <div><div class="font-bold">${esc(item.name)}</div><div class="font-mono text-[#b3122b]">${esc(item.sku)}</div><div class="opacity-70">${esc(item.location)}</div></div>
      </div>
    `;
  }).join('');
  document.body.classList.add('printing-modal');
  openModal('Printable Shelf QR Labels', `
    <div class="space-y-3">
      <button type="button" onclick="window.print()" class="kms-btn-navy px-4 py-1.5 text-xs no-print">Print Labels (Letter)</button>
      <div class="qr-print-grid grid grid-cols-1 sm:grid-cols-2 gap-2">${cards}</div>
    </div>
  `);
}

function showBackupRestoreModal() {
  openModal('Backup & Restore Full System', `
    <div class="space-y-4 text-xs">
      <div class="p-3 rounded-lg border border-[var(--line)] space-y-2">
        <div class="font-bold">1. Download Full JSON Backup</div>
        <p class="opacity-75">Saves all Butler PA inventory, recipes, photos, menu plans, POs, donations, users, and safety logs to a file.</p>
        <button type="button" id="btn-dl-json" class="kms-btn-navy px-3.5 py-2 font-semibold">Download JSON Backup</button>
      </div>
      <div class="p-3 rounded-lg border border-[var(--line)] space-y-2">
        <div class="font-bold">2. Restore from JSON Backup File</div>
        <p class="opacity-75">Upload a previously saved <code>.json</code> backup file to restore locally and sync to Supabase.</p>
        <input type="file" id="inp-restore-json" accept=".json,application/json" class="kms-input w-full text-xs" />
      </div>
      <div class="pt-2 border-t border-[var(--line)] flex justify-between items-center">
        <button type="button" id="btn-reset-seed" class="kms-btn-alt px-3 py-1.5 text-xs">Reset Stock to Starting Seed</button>
        <button type="button" data-close-modal="1" class="kms-btn-alt px-3 py-1.5 text-xs">Close</button>
      </div>
    </div>
  `);
}

function upsertPoDeliveryReminder(po, deliveryDate) {
  if (!po || !deliveryDate) return;
  if (!Array.isArray(state.announcements)) state.announcements = [];
  const annId = 'ann-po-' + po.id;
  const title = `Delivery Expected: ${po.po_number} (${po.vendor})`;
  const body = `Expected delivery for ${po.po_number} (${(po.lines || []).length} item(s)). Reconcile & check in under PO Check-In & Donations when it arrives.`;
  const idx = state.announcements.findIndex(a => a.id === annId);
  const rec = {
    id: annId, priority: 'reminder', title, body,
    alert_at: deliveryDate + 'T08:00', repeat_rule: 'none', repeat_days: [],
    expires_at: deliveryDate, author: getActiveUser().name,
    created_at: localDateStr(), dismissed_by: {}
  };
  if (idx >= 0) state.announcements[idx] = { ...state.announcements[idx], ...rec };
  else state.announcements.unshift(rec);
}

function importRecipeFromUrl(targetUrl, btn) {
  const origTxt = btn ? btn.textContent : 'Import';
  if (btn) { btn.disabled = true; btn.textContent = 'Importing...'; }
  invokeScrapeRecipe({ url: targetUrl }).then(data => {
    if (!data || !data.ok || !data.recipe) {
      throw new Error((data && data.error) || 'Import failed');
    }
    const rawRec = data.recipe;
    const baseServ = Math.max(1, Number(rawRec.base_servings) || 8);
    const allText = (rawRec.name || '') + ' ' + (rawRec.ingredients || []).join(' ');
    const allergenKeywords = {
      milk: /milk|cheese|butter|cream|yogurt|dairy/i,
      eggs: /egg/i,
      wheat: /flour|pasta|spaghetti|penne|noodles|macaroni|bread|biscuit|cracker|wheat/i,
      soy: /\bsoy\b|tofu/i,
      peanuts: /peanut/i,
      'tree nuts': /almond|walnut|pecan|cashew/i,
      fish: /tuna|salmon|fish|cod/i,
      shellfish: /shrimp|crab|lobster/i,
      sesame: /sesame|tahini/i
    };
    const allergens = Object.keys(allergenKeywords).filter(a => allergenKeywords[a].test(allText));
    const r = {
      id: uid('rec'),
      name: rawRec.name || 'Imported Recipe',
      category: rawRec.category || 'Main Entree',
      base_servings: baseServ,
      prep_min: Number(rawRec.prep_min) || 20,
      cook_min: Number(rawRec.cook_min) || 35,
      allergens,
      photo_url: rawRec.image || '',
      steps: Array.isArray(rawRec.steps) ? rawRec.steps : [],
      ingredients: (rawRec.ingredients || []).map(ln => parseIngredientLine(ln, baseServ))
    };
    state.recipes.unshift(r);
    state.selectedRecipeId = r.id;
    state._recSearch = '';
    state._webRecQuery = '';
    state._webRecResults = [];
    state.recipeScale = Math.min(80, Math.max(40, predictedPortions(localDateStr())));
    logActivity('RECIPE IMPORTED', `${r.name} (from URL)`);
    saveState();
    render();
    showToast(`Imported "${r.name}" (base ${baseServ}, scaled to ${state.recipeScale})`);
  }).catch(err => {
    showToast(String(err.message || err), 'warn');
  }).finally(() => {
    if (btn) { btn.disabled = false; btn.textContent = origTxt; }
  });
}

// Global Click Listener
document.addEventListener('click', (e) => {
  if (state.isLocked) return;
  const toolsBtn = e.target.closest('#btn-tools');
  if (toolsBtn) { document.getElementById('tools-menu').classList.toggle('hidden'); return; }
  const tm = document.getElementById('tools-menu');
  if (tm && !tm.classList.contains('hidden')) tm.classList.add('hidden');

  const grpBtn = e.target.closest('[data-grp]');
  if (grpBtn) {
    const g = NAV_GROUPS.find(x => x.id === grpBtn.dataset.grp);
    const allowed = getAllowedTabs();
    const first = g && g.tabs.find(t => allowed.includes(t.id));
    if (first) { state.activeTab = first.id; state.selectedSheetDate = null; saveState(); render(); }
    return;
  }
  const tabBtn = e.target.closest('[data-tab]');
  if (tabBtn) { state.activeTab = tabBtn.dataset.tab; state.selectedSheetDate = null; saveState(); render(); return; }

  // Page Quick Guide & Task Finder Controls
  
  const hideGuideBtn = e.target.closest('[data-hide-guide]');
  if (hideGuideBtn) {
    if (!state.dismissedGuides) state.dismissedGuides = {};
    state.dismissedGuides[hideGuideBtn.dataset.hideGuide] = true;
    saveState();
    render();
    return;
  }
  if (e.target.id === 'btn-show-all-guides') {
    state.dismissedGuides = {};
    saveState();
    render();
    showToast('All page quick guides restored');
    return;
  }
  const goGuideBtn = e.target.closest('[data-go-guide-tab]');
  if (goGuideBtn) {
    const targetTab = goGuideBtn.dataset.goGuideTab;
    if (!state.dismissedGuides) state.dismissedGuides = {};
    delete state.dismissedGuides[targetTab];
    state.activeTab = targetTab;
    state.selectedSheetDate = null;
    saveState();
    render();
    return;
  }

  // System Self-Test & Certification Report
  if (e.target.id === 'btn-run-selftest' || e.target.id === 'btn-run-selftest-2') {
    runSystemDiagnostics();
    return;
  }
  if (e.target.id === 'btn-view-last-diag') {
    showDiagnosticModal();
    return;
  }
  if (e.target.id === 'btn-copy-diag-report' && lastDiagnosticReport) {
    const rep = lastDiagnosticReport;
    const txt = [
      `THE SALVATION ARMY COMMUNITY MEALS KMS (BUTLER, PA) — SYSTEM VERIFICATION REPORT`,
      `Status: ${rep.allPassed ? 'ALL SYSTEMS VERIFIED & PASSED' : 'WARNINGS'} (${rep.passedCount}/${rep.totalCount})`,
      `Verified By: ${rep.tester} | Timestamp: ${rep.timestamp}`,
      ...rep.results.map(r => `[${r.passed ? 'PASS' : 'FAIL'}] ${r.id} ${r.area}: ${r.check} -> ${r.actual}`)
    ].join('\n');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).catch(() => {});
    }
    showToast('Copied Verification Report to clipboard');
    return;
  }

  // Donations & Tax Receipt Actions
  if (e.target.id === 'btn-add-don-row') {
    const tbody = document.getElementById('don-rows-body');
    if (tbody) {
      const invOpts = state.items.filter(i => !i.discontinued).map(i => `<option value="${i.id}">${esc(i.name)} (${esc(i.unit)})</option>`).join('');
      tbody.insertAdjacentHTML('beforeend', `
        <tr class="don-row">
          <td class="p-1.5">
            <select name="donItemId" class="kms-input w-full text-xs">
              <option value="">-- Custom / Non-Catalog Item --</option>
              ${invOpts}
            </select>
          </td>
          <td class="p-1.5"><input name="donCustomName" type="text" placeholder="e.g. Fresh produce box / Pies" class="kms-input w-full text-xs" /></td>
          <td class="p-1.5"><input name="donQty" type="number" step="0.5" min="0" placeholder="0" class="kms-input w-full text-xs text-center font-bold" /></td>
          <td class="p-1.5"><input name="donUnit" type="text" value="cases" placeholder="cases, lbs..." class="kms-input w-full text-xs" /></td>
          <td class="p-1.5 text-center"><button type="button" class="btn-rm-don-row text-rose-600 font-bold text-sm">&times;</button></td>
        </tr>
      `);
    }
    return;
  }
  if (e.target.classList && e.target.classList.contains('btn-rm-don-row')) {
    const row = e.target.closest('tr');
    if (row) row.remove();
    return;
  }
  const viewDonBtn = e.target.closest('[data-view-don-receipt]');
  if (viewDonBtn) {
    showDonationTaxReceiptModal(viewDonBtn.dataset.viewDonReceipt);
    return;
  }
  const delDonBtn = e.target.closest('[data-del-don]');
  if (delDonBtn) {
    if (!isMgmtOrHigher()) { showToast('Only ADMIN or MANAGER can delete donation records', 'warn'); return; }
    const donId = delDonBtn.dataset.delDon;
    const dObj = (state.donations || []).find(d => d.id === donId);
    if (dObj) {
      askConfirm('Delete Donation Record', `Delete donation receipt ${dObj.receipt_number} from ${dObj.donor_name}?`, () => {
        state.donations = (state.donations || []).filter(d => d.id !== donId);
        logActivity('DONATION DELETED', `Deleted ${dObj.receipt_number} (${dObj.donor_name})`);
        saveState();
        render();
        showToast('Donation record deleted');
      });
    }
    return;
  }

  if (e.target.id === 'modal-close' || e.target.id === 'modal-backdrop') { closeModal(); return; }
  if (e.target.closest('[data-close-modal]')) { closeModal(); if (!e.target.closest('[data-tab]')) return; }
  if (e.target.closest('#btn-switch-user')) { showSwitchUserModal(); return; }
  if (e.target.closest('#btn-open-chat')) { state._editingMsgId = null; showChatModal(); return; }
  const chatTgtBtn = e.target.closest('[data-chat-target]');
  if (chatTgtBtn) { state._chatTarget = chatTgtBtn.dataset.chatTarget; state._editingMsgId = null; showChatModal(); return; }
  const editMsgBtn = e.target.closest('[data-edit-msg]');
  if (editMsgBtn) { state._editingMsgId = editMsgBtn.dataset.editMsg; showChatModal(); return; }
  if (e.target.id === 'btn-cancel-edit-msg') { state._editingMsgId = null; showChatModal(); return; }
  const delMsgBtn = e.target.closest('[data-del-msg]');
  if (delMsgBtn) {
    const msgId = delMsgBtn.dataset.delMsg;
    const u = getActiveUser();
    const targetMsg = (state.messages || []).find(m => m.id === msgId);
    if (targetMsg && (targetMsg.sender_id === u.id || isMgmtOrHigher(u))) {
      state.messages = (state.messages || []).filter(m => m.id !== msgId);
      if (state._editingMsgId === msgId) state._editingMsgId = null;
      if (sbClient) sbClient.from('kms_messages').delete().eq('id', msgId).then(() => {});
      logActivity('CHAT DELETED', `Deleted message from ${targetMsg.sender_name}`);
      saveState();
      updateChatBadge();
      showChatModal();
      showToast('Message deleted');
    }
    return;
  }
  if (e.target.id === 'btn-clear-chat-thread') {
    if (!isMgmtOrHigher()) { showToast('Only Management can clear a chat thread', 'warn'); return; }
    const u = getActiveUser();
    const target = state._chatTarget || 'ALL';
    const toDelete = (state.messages || []).filter(m => {
      if (target === 'ALL') return m.recipient_id === 'ALL' || !m.recipient_id;
      return (m.sender_id === u.id && m.recipient_id === target) || (m.sender_id === target && m.recipient_id === u.id);
    }).map(m => m.id);
    if (!toDelete.length) return;
    state.messages = (state.messages || []).filter(m => !toDelete.includes(m.id));
    state._editingMsgId = null;
    if (sbClient) sbClient.from('kms_messages').delete().in('id', toDelete).then(() => {});
    logActivity('CHAT CLEARED', `Cleared ${toDelete.length} message(s) in ${target === 'ALL' ? 'Broadcast' : 'DM'}`);
    saveState();
    updateChatBadge();
    showChatModal();
    showToast(`Cleared ${toDelete.length} message(s)`);
    return;
  }
  if (e.target.closest('#btn-lock-app')) {
    const curU = getActiveUser();
    logActivity('LOGOUT', `${curU.name} locked / signed out`);
    state.isLocked = true;
    setSessionUnlocked(false);
    setSessionPin('');
    saveState();
    render();
    return;
  }
  if (e.target.closest('#btn-sync-pill')) {
    openModal('Supabase Cloud Sync & Connection', `
      <div class="space-y-3 text-xs">
        <div class="p-3 rounded-lg border border-[var(--line)] flex items-center justify-between">
          <div>
            <div class="font-bold">Status: ${syncStatus === 'live' ? 'Connected (Live Sync)' : syncStatus === 'connecting' ? 'Connecting...' : 'Local / Offline Mode'}</div>
            <div class="opacity-70 font-mono text-[11px] mt-0.5">${esc(SUPABASE_URL)}</div>
          </div>
          <span class="tag ${syncStatus === 'live' ? 'tag-OK' : 'tag-LOW'}">${syncStatus.toUpperCase()}</span>
        </div>
        <p class="opacity-80">Use <strong>Reconnect &amp; Pull from Cloud</strong> to refresh all devices from Supabase, or <strong>Push Local Data to Cloud</strong> if you made offline changes.</p>
        <div class="flex flex-wrap gap-2">
          <button type="button" id="btn-sb-reconnect" class="kms-btn-navy flex-1 py-2 text-xs font-semibold">Reconnect &amp; Pull from Cloud</button>
          <button type="button" id="btn-sb-push" class="kms-btn-ok flex-1 py-2 text-xs font-semibold">Push Local Data to Cloud</button>
        </div>
      </div>
    `);
    return;
  }
  if (e.target.id === 'btn-sb-reconnect') {
    closeModal();
    showToast('Reconnecting to Supabase...');
    initSupabase();
    return;
  }
  if (e.target.id === 'btn-sb-push') {
    closeModal();
    if (!sbClient) { showToast('Supabase client unavailable', 'warn'); return; }
    forceLiveStatus();
    syncToSupabase().then(() => showToast('Pushed local data to Supabase cloud!'));
    return;
  }
  const closeToolsMenu = () => { const tm = document.getElementById('tools-menu'); if (tm) tm.classList.add('hidden'); };
  if (e.target.closest('#btn-undo') || e.target.closest('#btn-stock-undo')) { closeToolsMenu(); doUndo(); return; }
  if (e.target.closest('#btn-print-qr')) { closeToolsMenu(); showQrLabelsModal(); return; }
  if (e.target.closest('#btn-print-page')) { closeToolsMenu(); setTimeout(() => window.print(), 60); return; }
  if (e.target.closest('#btn-text-size')) {
    closeToolsMenu();
    state.textZoom = ((state.textZoom || 0) + 1) % 3;
    const labels = ['Normal Text (100%)', 'Large Text (112.5%)', 'Extra Large Text (125%)'];
    document.documentElement.style.fontSize = ['100%', '112.5%', '125%'][state.textZoom];
    saveState();
    showToast('Text size: ' + labels[state.textZoom]);
    return;
  }
  if (e.target.closest('#btn-theme-toggle')) {
    closeToolsMenu();
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', state.theme);
    saveState();
    showToast(state.theme === 'dark' ? 'Dark Mode enabled' : 'Light Mode enabled');
    return;
  }
  if (e.target.closest('#btn-backup') || e.target.closest('#btn-open-restore')) { closeToolsMenu(); showBackupRestoreModal(); return; }
  if (e.target.id === 'btn-dl-json') {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `sa-butler-kms-${localDateStr()}.json`;
    a.click();
    return;
  }
  if (e.target.id === 'btn-reset-seed') {
    askConfirm('Reset Stock', 'Reset all inventory items back to the starting Butler PA seed list?', () => {
      state.items = buildSeedInventory();
      saveState();
      render();
      showToast('Inventory reset to starting seed');
    });
    return;
  }

  // Stock +/- & Individual/Bulk Edit & Delete
  const adjBtn = e.target.closest('[data-adj]');
  if (adjBtn) {
    const [id, d] = adjBtn.dataset.adj.split(':');
    const delta = Number(d);
    const x = state.items.find(i => i.id === id);
    if (x) {
      snapUndo();
      if (delta < 0) recordUsage(x, Math.min(-delta, x.on_hand));
      x.on_hand = Math.max(0, Math.round((x.on_hand + delta) * 100) / 100);
      logActivity('STOCK', `${delta > 0 ? '+' : ''}${delta} ${x.unit} ${x.name}`);
      saveState();
      render();
    }
    return;
  }

  const editItemBtn = e.target.closest('[data-edit-item]');
  if (editItemBtn) {
    if (!isMgmtOrHigher()) { showToast('Only ADMIN or MANAGER can edit item details', 'warn'); return; }
    const x = state.items.find(i => i.id === editItemBtn.dataset.editItem);
    if (x) {
      const curU = normStockUnit(x.unit);
      const uOpts = Array.from(new Set([...STOCK_UNITS, curU]));
      openModal(`Edit Inventory Item — ${x.name}`, `
        <form id="form-edit-item" class="space-y-3 text-xs">
          <input type="hidden" name="itemId" value="${esc(x.id)}" />
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div class="sm:col-span-2"><label class="block font-semibold mb-1">Item Name</label><input name="name" type="text" required value="${esc(x.name)}" class="kms-input w-full text-sm" /></div>
            <div><label class="block font-semibold mb-1">SKU</label><input name="sku" type="text" required value="${esc(x.sku)}" class="kms-input w-full text-sm font-mono" /></div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div><label class="block font-semibold mb-1">Storage Location</label><select name="location" class="kms-input w-full text-xs">${LOCATIONS.map(l => `<option value="${esc(l)}" ${x.location === l ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></div>
            <div><label class="block font-semibold mb-1">Standardized Unit</label><select name="unit" class="kms-input w-full text-xs">${uOpts.map(u => `<option value="${esc(u)}" ${curU === u ? 'selected' : ''}>${esc(u)}</option>`).join('')}</select></div>
            <div><label class="block font-semibold mb-1">Order Schedule</label><select name="cadence" class="kms-input w-full text-xs"><option value="W" ${x.cadence === 'W' ? 'selected' : ''}>Weekly (Marberger)</option><option value="M" ${x.cadence === 'M' ? 'selected' : ''}>Monthly (Jordan Banana)</option></select></div>
          </div>
          <div class="grid grid-cols-3 gap-2">
            <div><label class="block font-semibold mb-1">On Hand</label><input name="onHand" type="number" step="0.5" min="0" value="${x.on_hand}" class="kms-input w-full text-xs font-bold" /></div>
            <div><label class="block font-semibold mb-1">Par Level</label><input name="par" type="number" step="0.5" min="0" value="${x.par}" class="kms-input w-full text-xs font-bold" /></div>
            ${isMgmtOrHigher(getActiveUser()) ? `<div><label class="block font-semibold mb-1">Unit Price ($) <span class="text-[10px] font-normal opacity-70">(PO &amp; Waste reports only · blank = ${getEffectiveUnitPrice(x).price.toFixed(2)} wholesale est.)</span></label><input name="unitPrice" type="number" step="0.01" min="0" value="${x.unit_price || ''}" placeholder="${getEffectiveUnitPrice(x).price.toFixed(2)}" class="kms-input w-full text-xs" /></div>` : ''}
          </div>
          <button type="submit" class="kms-btn-primary w-full py-2 text-xs font-semibold">Save Item Changes</button>
        </form>
      `);
    }
    return;
  }

  const delItemBtn = e.target.closest('[data-del-item]');
  if (delItemBtn) {
    if (!isMgmtOrHigher()) { showToast('Only ADMIN or MANAGER can delete inventory items', 'warn'); return; }
    const itemId = delItemBtn.dataset.delItem;
    const targetItem = state.items.find(i => i.id === itemId);
    if (targetItem) {
      askConfirm('Delete Inventory Item', `Permanently delete "${targetItem.name}" (${targetItem.sku}) from Living Stock?`, () => {
        snapUndo();
        state.items = state.items.filter(i => i.id !== itemId);
        if (sbClient) sbClient.from('kms_inventory_items').delete().eq('id', itemId).then(() => {});
        logActivity('DELETE ITEM', `Deleted ${targetItem.name} (${targetItem.sku})`);
        saveState();
        render();
        showToast(`Deleted ${targetItem.name}`);
      });
    }
    return;
  }

  if (e.target.id === 'btn-bulk-stock') {
    if (!isMgmtOrHigher()) { showToast('Only ADMIN or MANAGER can bulk-edit stock', 'warn'); return; }
    openModal('Bulk Add, Edit & Delete Stock Items', `
      <div class="space-y-4 text-xs">
        <form id="form-bulk-add-stock" class="p-3 rounded-lg border border-[var(--line)] bg-black/5 space-y-2">
          <div class="font-bold text-sm">1. Bulk Add New Items (1 per line: <code>Name, Location, Unit, OnHand, Par, W/M</code>)</div>
          <textarea name="bulkItemsRaw" rows="3" required placeholder="Apple juice, Walk-in cooler, crates, 2, 3, W&#10;Oatmeal packets, Stockroom, boxes, 4, 4, M" class="kms-input w-full text-xs font-mono"></textarea>
          <button type="submit" class="kms-btn-ok w-full py-1.5 text-xs font-semibold">Add Pasted Stock Items</button>
        </form>

        <form id="form-bulk-edit-stock" class="space-y-2.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="font-bold text-sm">2. Bulk Edit or Delete Existing Items (${state.items.length})</div>
            <button type="submit" class="kms-btn-primary px-3.5 py-1.5 text-xs font-semibold">Save All &amp; Delete Checked</button>
          </div>
          <div class="max-h-72 overflow-y-auto border border-[var(--line)] rounded-lg">
            <table class="w-full text-left text-xs border-collapse">
              <thead>
                <tr class="border-b border-[var(--line)] bg-black/5 uppercase">
                  <th class="p-1.5 text-center text-red-600">Del</th>
                  <th class="p-1.5">Name</th>
                  <th class="p-1.5">Zone</th>
                  <th class="p-1.5">Unit</th>
                  <th class="p-1.5 w-16">Have</th>
                  <th class="p-1.5 w-16">Par</th>
                  <th class="p-1.5">W/M</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[var(--line)]">
                ${state.items.map(x => {
                  const curU = normStockUnit(x.unit);
                  const uOpts = Array.from(new Set([...STOCK_UNITS, curU]));
                  return `
                  <tr>
                    <td class="p-1.5 text-center"><input type="checkbox" name="del_${esc(x.id)}" class="accent-red-600" title="Check to delete" /></td>
                    <td class="p-1"><input name="name_${esc(x.id)}" type="text" value="${esc(x.name)}" class="kms-input w-full text-xs font-semibold" /></td>
                    <td class="p-1"><select name="loc_${esc(x.id)}" class="kms-input text-xs">${LOCATIONS.map(l => `<option value="${esc(l)}" ${x.location === l ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></td>
                    <td class="p-1"><select name="unit_${esc(x.id)}" class="kms-input text-xs">${uOpts.map(u => `<option value="${esc(u)}" ${curU === u ? 'selected' : ''}>${esc(u)}</option>`).join('')}</select></td>
                    <td class="p-1"><input name="hand_${esc(x.id)}" type="number" step="0.5" min="0" value="${x.on_hand}" class="kms-input w-16 text-xs text-center font-bold" /></td>
                    <td class="p-1"><input name="par_${esc(x.id)}" type="number" step="0.5" min="0" value="${x.par}" class="kms-input w-16 text-xs text-center" /></td>
                    <td class="p-1"><select name="cad_${esc(x.id)}" class="kms-input text-xs"><option value="W" ${x.cadence === 'W' ? 'selected' : ''}>W</option><option value="M" ${x.cadence === 'M' ? 'selected' : ''}>M</option></select></td>
                  </tr>
                `; }).join('')}
              </tbody>
            </table>
          </div>
          <button type="submit" class="kms-btn-primary w-full py-2 text-xs font-semibold">Apply All Stock Updates &amp; Deletions</button>
        </form>
      </div>
    `);
    return;
  }

  if (e.target.id === 'btn-add-item-modal') {
    if (!isStaffOrHigher()) { showToast('Only Staff or Management can add new items', 'warn'); return; }
    openModal('Add Inventory Item', `
      <form id="form-add-item" class="space-y-3">
        <input name="name" required placeholder="Item name (spelling auto-standardized)" class="kms-input w-full text-sm" />
        <div class="grid grid-cols-2 gap-2">
          <select name="location" class="kms-input text-sm">${LOCATIONS.map(l => `<option>${esc(l)}</option>`).join('')}</select>
          <select name="unit" class="kms-input text-sm">${STOCK_UNITS.map(u => `<option value="${esc(u)}" ${u === 'cases' ? 'selected' : ''}>${esc(u)}</option>`).join('')}</select>
        </div>
        <div class="grid grid-cols-3 gap-2">
          <input name="onHand" type="number" step="0.5" value="0" placeholder="On hand" class="kms-input text-sm" />
          <input name="par" type="number" step="0.5" value="1" placeholder="Par" class="kms-input text-sm" />
          <select name="cadence" class="kms-input text-sm"><option value="W">Weekly</option><option value="M">Monthly</option></select>
        </div>
        <button type="submit" class="kms-btn-primary w-full py-2 text-sm">Add Item</button>
      </form>
    `);
    return;
  }

  // PO Actions
  const poSelAll = e.target.closest('[data-po-sel-all]');
  if (poSelAll) {
    const cad = poSelAll.dataset.poSelAll;
    const chks = Array.from(document.querySelectorAll('.po-chk-' + cad));
    const allOn = chks.length && chks.every(c => c.checked);
    chks.forEach(c => { c.checked = !allOn; });
    return;
  }
  const poAddExtra = e.target.closest('[data-po-add-extra]');
  if (poAddExtra) {
    const cad = poAddExtra.dataset.poAddExtra;
    const sel = document.getElementById('po-add-sel-' + cad);
    const qInp = document.getElementById('po-add-qty-' + cad);
    if (sel && sel.value) {
      if (!state.manualPoExtra) state.manualPoExtra = {};
      if (!state.manualPoExtra[cad]) state.manualPoExtra[cad] = {};
      state.manualPoExtra[cad][sel.value] = Math.max(1, Math.ceil(parseFloat(qInp ? qInp.value : 1) || 1));
      render();
      showToast('Added item to PO suggestions');
    }
    return;
  }
  const poEditBtn = e.target.closest('[data-po-edit]');
  if (poEditBtn) {
    const po = (state.purchaseOrders || []).find(p => p.id === poEditBtn.dataset.poEdit);
    if (po) {
      if (!isStaffOrHigher()) {
        showToast('Staff or Management access required to edit PO requests', 'warn');
        return;
      }
      if (!isMgmtOrHigher() && po.status !== 'requested') {
        showToast('Only Management can edit approved or ordered POs', 'warn');
        return;
      }
      const isMgrModal = isMgmtOrHigher();
      const allItems = state.items.filter(i => !i.discontinued).map(i => `<option value="${i.id}">${esc(i.name)} (${esc(i.unit)})</option>`).join('');
      openModal(`${isMgrModal ? 'Edit Purchase Order' : 'Edit Purchase Request'} — ${po.po_number}`, `
        <form id="form-edit-po" class="space-y-3 text-xs">
          <input type="hidden" name="poId" value="${esc(po.id)}" />
          ${isMgrModal ? `<div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div><label class="block font-semibold mb-1">PO #</label><input name="poNumber" type="text" required value="${esc(po.po_number)}" class="kms-input w-full text-xs font-mono" /></div>
            <div><label class="block font-semibold mb-1">Vendor Invoice / Conf #</label><input name="vendorConf" type="text" value="${esc(po.vendor_conf || '')}" placeholder="e.g. INV-4821" class="kms-input w-full text-xs font-mono" /></div>
            <div><label class="block font-semibold mb-1">Expected Delivery</label><input name="expectedArrival" type="date" value="${esc(po.expected_arrival || '')}" class="kms-input w-full text-xs" /></div>
          </div>` : ''}
          <p class="opacity-75">Update requested whole-case quantities below (set to 0 to remove an item).</p>
          <div class="max-h-60 overflow-y-auto divide-y divide-[var(--line)] border border-[var(--line)] rounded-lg">
            ${(po.lines || []).map((l, lIdx) => l.isFee ? '' : `
              <div class="p-2 flex items-center justify-between gap-2">
                <span class="font-semibold">${esc(l.name)}</span>
                <div class="flex items-center gap-1">
                  <input type="number" step="0.5" min="0" name="line_idx_${lIdx}" value="${Number(l.qty || 0)}" class="kms-input w-20 text-xs text-center font-bold" />
                  <span class="opacity-70">${esc(l.unit)}</span>
                </div>
              </div>
            `).join('')}
          </div>
          <div class="flex items-center gap-1.5 pt-1">
            <select name="extraItemId" id="po-edit-extra-sel" class="kms-input flex-1 text-xs"><option value="">+ Add another item (optional)...</option><option value="__NEW__">+ Add NEW item (not in inventory yet)...</option>${allItems}</select>
            <input name="extraQty" type="number" step="1" min="1" placeholder="Cases" class="kms-input w-20 text-xs text-center" />
          </div>
          <div id="po-edit-new-wrap" class="hidden p-2.5 rounded-lg border border-[var(--line)] bg-black/5 space-y-2">
            <div class="font-semibold">New Item Details</div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input name="newItemName" type="text" placeholder="Item name (e.g. Applesauce cups)" class="kms-input text-xs" />
              <select name="newItemUnit" class="kms-input text-xs">${STOCK_UNITS.map(u => `<option value="${esc(u)}" ${u === 'cases' ? 'selected' : ''}>${esc(u)}</option>`).join('')}</select>
            </div>
            <div class="grid grid-cols-2 gap-2">
              <select name="newItemLoc" class="kms-input text-xs">${LOCATIONS.map(l => `<option value="${esc(l)}">${esc(l)}</option>`).join('')}</select>
              <input name="newItemPar" type="number" step="0.01" min="0" value="1" placeholder="Par level" class="kms-input text-xs" title="Par level" />
            </div>
            <label class="flex items-center gap-2 cursor-pointer"><input type="checkbox" name="addToCatalog" checked class="accent-[#b3122b]" /><span>Also add to Inventory Catalog (so receiving updates stock)</span></label>
          </div>
          <button type="submit" class="kms-btn-primary w-full py-2 text-xs font-semibold">Save PO Updates</button>
        </form>
      `);
    }
    return;
  }

  const decBtn = e.target.closest('[data-po-decide]');
  if (decBtn) {
    if (!isMgmtOrHigher()) { showToast('Only Management can approve or reject POs', 'warn'); return; }
    const [id, st] = decBtn.dataset.poDecide.split(':');
    const po = state.purchaseOrders.find(p => p.id === id);
    if (po) {
      po.status = st;
      po.approved_by = getActiveUser().name;
      po.approved_date = localDateStr();
      logActivity('PO ' + st.toUpperCase(), po.po_number);
      saveState();
      render();
    }
    return;
  }
  const ordBtn = e.target.closest('[data-po-order]');
  if (ordBtn) {
    if (!isMgmtOrHigher()) { showToast('Only Management can place or mark orders as ordered', 'warn'); return; }
    const po = state.purchaseOrders.find(p => p.id === ordBtn.dataset.poOrder);
    if (po) {
      po.status = 'ordered';
      po.vendor_conf = document.getElementById('conf-' + po.id)?.value || po.vendor_conf || '';
      const etaVal = document.getElementById('eta-' + po.id)?.value || '';
      if (etaVal) po.expected_arrival = etaVal;
      const makeRem = document.getElementById('rem-' + po.id)?.checked;
      if (makeRem && po.expected_arrival) upsertPoDeliveryReminder(po, po.expected_arrival);
      logActivity('PO ORDERED', po.po_number + (po.expected_arrival ? ' (ETA ' + po.expected_arrival + ')' : ''));
      saveState();
      render();
      showToast(makeRem && po.expected_arrival ? `Marked ${po.po_number} ordered & set delivery reminder` : `Marked ${po.po_number} ordered`);
    }
    return;
  }
  const recPoBtn = e.target.closest('[data-po-reconcile]');
  if (recPoBtn) {
    const po = state.purchaseOrders.find(p => p.id === recPoBtn.dataset.poReconcile);
    if (po) {
      if (po.status === 'requested') {
        showToast('This PO must be approved and placed by Management before it can be reconciled.', 'warn');
        return;
      }
      for (let idx = 0; idx < (po.lines || []).length; idx++) {
        const inp = document.getElementById(`rc-${po.id}-${idx}`);
        if (inp && (inp.value === '' || isNaN(parseFloat(inp.value)) || parseFloat(inp.value) < 0)) {
          showToast(`Enter the actual received quantity for ${po.lines[idx].name} (enter 0 if none received)`, 'warn');
          inp.focus();
          return;
        }
      }
      po.lines.forEach((ln, idx) => {
        const v = parseFloat(document.getElementById(`rc-${po.id}-${idx}`)?.value || 0);
        if (v <= 0) return;
        const x = state.items.find(i => i.id === ln.item_id);
        if (x) x.on_hand = Math.round((x.on_hand + v) * 100) / 100;
        ln.received = (ln.received || 0) + v;
        state.transactions.unshift({
          id: uid('tx'), tx_date: localDateStr(), tx_type: 'RECEIVE', item_id: ln.item_id, item_name: ln.name,
          unit: ln.unit, qty: v, source: po.vendor, cost: v * (ln.price || 0), po_number: po.po_number, staff_name: getActiveUser().name
        });
      });
      po.status = 'closed';
      logActivity('PO RECEIVED', po.po_number);
      saveState();
      render();
      showToast(`Reconciled ${po.po_number} into Living Stock`);
    }
    return;
  }
  const delPoBtn = e.target.closest('[data-po-del]');
  if (delPoBtn) {
    const poId = delPoBtn.dataset.poDel;
    const targetPo = (state.purchaseOrders || []).find(p => p.id === poId);
    if (targetPo && !isMgmtOrHigher() && targetPo.status !== 'requested') {
      showToast('Only Management can delete approved or ordered POs', 'warn');
      return;
    }
    askConfirm('Delete PO', 'Permanently delete this purchase order?', () => {
      state.purchaseOrders = state.purchaseOrders.filter(p => p.id !== poId);
      if (sbClient) sbClient.from('kms_purchase_orders').delete().eq('id', poId).then(() => {});
      logActivity('PO DELETED', `Deleted PO ${poId}`);
      saveState();
      render();
      showToast('Purchase order deleted');
    });
    return;
  }

  // Menu Sheet, Bulk Past/Future Menu Entry, Print Suite & Served
  if (e.target.id === 'btn-open-menu-print-suite') {
    showMenuPrintSuiteModal('weekly', localDateStr());
    return;
  }
  const printWeekBtn = e.target.closest('[data-print-week-of]');
  if (printWeekBtn) {
    showMenuPrintSuiteModal('weekly', printWeekBtn.dataset.printWeekOf);
    return;
  }
  const printPeriodBtn = e.target.closest('[data-menu-print-period]');
  if (printPeriodBtn) {
    const curRef = document.getElementById('menu-print-ref-date')?.value || state._menuPrintDate || localDateStr();
    showMenuPrintSuiteModal(printPeriodBtn.dataset.menuPrintPeriod, curRef);
    return;
  }
  if (e.target.id === 'btn-open-bulk-menu') {
    if (!isMgmtOrHigher()) { showToast('Only ADMIN or MANAGER can bulk-edit menus', 'warn'); return; }
    showBulkMenuModal(addDays(localDateStr(), -30), addDays(localDateStr(), 45));
    return;
  }
  if (e.target.id === 'btn-bmenu-reload') {
    const s = document.getElementById('bmenu-start')?.value || addDays(localDateStr(), -30);
    const en = document.getElementById('bmenu-end')?.value || addDays(localDateStr(), 45);
    showBulkMenuModal(s, en);
    return;
  }
  const bmenuPresetBtn = e.target.closest('[data-bmenu-preset]');
  if (bmenuPresetBtn) {
    const today = localDateStr();
    if (bmenuPresetBtn.dataset.bmenuPreset === 'past60') showBulkMenuModal(addDays(today, -60), today);
    else showBulkMenuModal(today, addDays(today, 60));
    return;
  }
  const menuRangeBtn = e.target.closest('[data-menu-range]');
  if (menuRangeBtn) {
    state._menuViewRange = menuRangeBtn.dataset.menuRange;
    render();
    return;
  }
  const shBtn = e.target.closest('[data-open-sheet]');
  if (shBtn) { state.selectedSheetDate = shBtn.dataset.openSheet; render(); return; }
  if (e.target.id === 'btn-back-menu') { state.selectedSheetDate = null; render(); return; }
  const clrMenuBtn = e.target.closest('[data-clear-menu]');
  if (clrMenuBtn) {
    if (!isMgmtOrHigher()) { showToast('Only ADMIN or MANAGER can clear menu dates', 'warn'); return; }
    const ds = clrMenuBtn.dataset.clearMenu;
    const mp = state.menuPlan.find(m => m.service_date === ds);
    if (mp) {
      mp.recipe_id = '';
      mp.custom_title = '';
      mp.status = 'PLANNED';
      mp.served_portions = null;
      logActivity('MENU CLEARED', `Cleared meal on ${ds}`);
      saveState();
      render();
      showToast(`Cleared menu for ${dLabel(ds)}`);
    }
    return;
  }
  const srvBtn = e.target.closest('[data-mark-served]');
  if (srvBtn) {
    if (!isStaffOrHigher()) { showToast('Only Staff or Management can mark meals served', 'warn'); return; }
    const ds = srvBtn.dataset.markServed;
    const mp = state.menuPlan.find(m => m.service_date === ds);
    const sv = parseFloat(document.getElementById('sv-qty-' + ds)?.value || 0);
    if (!mp || !mp.recipe_id || sv <= 0) { showToast('Choose a recipe and enter how many were served', 'warn'); return; }
    const rec = state.recipes.find(r => r.id === mp.recipe_id);
    if (rec) {
      (rec.ingredients || []).forEach(g => {
        const x = g.inv_id ? state.items.find(i => i.id === g.inv_id) : null;
        if (x && g.per100) {
          const used = (g.per100 * sv) / 100;
          recordUsage(x, Math.min(used, x.on_hand));
          x.on_hand = Math.round(Math.max(0, x.on_hand - used) * 100) / 100;
        }
      });
    }
    mp.served_portions = sv;
    mp.status = 'SERVED';
    mp.note = document.getElementById('sv-note-' + ds)?.value || '';
    mp.logged_by = getActiveUser().name;
    const left = (mp.planned_portions || 0) - sv;
    if (left > 0 && rec) {
      state.storageTags.unshift({
        id: uid('tag'), item_name: rec.name, tag_category: 'LEFTOVER', zone: 'Walk-in cooler',
        qty_label: left + ' portions', prep_date: ds, prep_time: '12:30', use_by_date: addDays(ds, 6),
        tagged_by: getActiveUser().name, status: 'STORED'
      });
    }
    logActivity('SERVED', `${ds}: ${sv} served (${rec ? rec.name : 'Meal'})`);
    saveState();
    render();
    showToast(`Logged ${sv} served & updated stock`);
    return;
  }

  // Recipe Selection, Bulk Edit/Delete & Delete
  if (e.target.id === 'btn-bulk-recipes') {
    if (!isMgmtOrHigher()) { showToast('Only ADMIN or MANAGER can bulk-edit recipes', 'warn'); return; }
    openModal('Bulk Add, Update & Delete Recipes', `
      <div class="space-y-4 text-xs">
        <form id="form-bulk-paste-recipes" class="p-3 rounded-lg border border-[var(--line)] bg-black/5 space-y-2">
          <div class="font-bold text-sm">1. Bulk Paste New or Updated Recipes (Separate with <code>---</code>)</div>
          <p class="opacity-75">If a pasted recipe's title matches an existing recipe, it will <strong>update</strong> that recipe; otherwise it adds a new one.</p>
          <textarea name="bulkRaw" rows="5" required placeholder="Baked Ziti&#10;Servings: 65&#10;8 lbs Penne pasta&#10;24 cups Spaghetti sauce&#10;Directions:&#10;1. Boil pasta and drain.&#10;2. Mix with sauce and bake at 350°F.&#10;---&#10;Chicken Noodle Soup&#10;Servings: 65&#10;3 cases Chicken soup&#10;Directions:&#10;1. Heat to >=165°F." class="kms-input w-full text-xs font-mono"></textarea>
          <button type="submit" class="kms-btn-ok w-full py-2 text-xs font-semibold">Import / Update Pasted Recipes</button>
        </form>

        <form id="form-bulk-edit-recipes" class="space-y-2.5">
          <div class="flex items-center justify-between">
            <div class="font-bold text-sm">2. Bulk Edit or Delete Saved Recipes (${state.recipes.length})</div>
            <button type="submit" class="kms-btn-primary px-3.5 py-1.5 text-xs font-semibold">Save All &amp; Delete Checked</button>
          </div>
          <div class="max-h-80 overflow-y-auto space-y-2.5 pr-1">
            ${state.recipes.map(r => {
              const rn = normalizeRecipe(r);
              const ingTxt = (rn.ingredients || []).map(g => `${g.unit === 'to taste' ? '' : formatKitchenFraction(g.qty) + ' ' + g.unit + ' '}${g.name}`.trim()).join('\n');
              const stepTxt = (rn.steps || []).join('\n');
              return `
                <div class="p-3 rounded-lg border border-[var(--line)] space-y-2">
                  <div class="flex items-center justify-between gap-2 pb-1 border-b border-[var(--line)]/60">
                    <label class="inline-flex items-center gap-1.5 text-red-600 font-bold cursor-pointer">
                      <input type="checkbox" name="delrec_${esc(rn.id)}" class="accent-red-600" />
                      <span>Delete this recipe</span>
                    </label>
                    <span class="font-mono opacity-60">${esc(rn.id)}</span>
                  </div>
                  <div class="grid grid-cols-1 sm:grid-cols-4 gap-1.5">
                    <input name="name_${esc(rn.id)}" type="text" required value="${esc(rn.name)}" class="kms-input sm:col-span-2 text-xs font-bold" placeholder="Recipe title" />
                    <input name="cat_${esc(rn.id)}" type="text" value="${esc(rn.category)}" class="kms-input text-xs" placeholder="Category" />
                    <input name="base_${esc(rn.id)}" type="number" min="1" value="${rn.base_servings}" class="kms-input text-xs text-center font-bold" title="Base servings" />
                  </div>
                  <div class="grid grid-cols-3 gap-1.5">
                    <input name="prep_${esc(rn.id)}" type="number" min="0" value="${rn.prep_min}" class="kms-input text-xs text-center" title="Prep minutes" />
                    <input name="cook_${esc(rn.id)}" type="number" min="0" value="${rn.cook_min}" class="kms-input text-xs text-center" title="Cook minutes" />
                    <input name="allg_${esc(rn.id)}" type="text" value="${esc((rn.allergens || []).join(', '))}" placeholder="Allergens (milk, wheat...)" class="kms-input text-xs" />
                  </div>
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    <div>
                      <label class="block text-[10px] font-bold uppercase opacity-65 mb-0.5">Ingredients (1 per line)</label>
                      <textarea name="ing_${esc(rn.id)}" rows="3" class="kms-input w-full text-xs leading-snug">${esc(ingTxt)}</textarea>
                    </div>
                    <div>
                      <label class="block text-[10px] font-bold uppercase opacity-65 mb-0.5">Directions (1 step per line)</label>
                      <textarea name="step_${esc(rn.id)}" rows="3" class="kms-input w-full text-xs leading-snug">${esc(stepTxt)}</textarea>
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
          <button type="submit" class="kms-btn-primary w-full py-2 text-xs font-semibold">Save All Recipe Changes</button>
        </form>
      </div>
    `);
    return;
  }
  const recPresetBtn = e.target.closest('[data-rec-preset]');
  if (recPresetBtn) {
    state.recipeScale = Number(recPresetBtn.dataset.recPreset) || 65;
    render();
    return;
  }
  if (e.target.id === 'btn-toggle-rec-matrix') {
    state._showRecMatrix = !state._showRecMatrix;
    render();
    return;
  }
  if (e.target.closest('#btn-print-recipe-sheet')) {
    const rec = state.recipes.find(r => r.id === state.selectedRecipeId) || state.recipes[0];
    if (!rec) return;
    const scale = Number(state.recipeScale || rec.base_servings || 65);
    const factor = scale / (rec.base_servings || 65);
    let qrSvg = '';
    try {
      if (window.qrcode) {
        const qr = window.qrcode(0, 'M');
        qr.addData(rec.id);
        qr.make();
        qrSvg = qr.createSvgTag({ cellSize: 3, margin: 1 });
      }
    } catch (err) {}
    document.body.classList.add('printing-modal');
    const rNorm = typeof normalizeRecipe === 'function' ? normalizeRecipe(rec) : rec;
    const cols = Array.from(new Set([40, 50, scale, 70, 80])).sort((a, b) => a - b);

    openModal(`Printable Standardized Recipe Card — ${rNorm.name}`, `
      <div class="space-y-3 text-xs">
        <div class="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-lg bg-black/5 border border-[var(--line)] no-print">
          <div class="opacity-80">Formatted as a <strong>1-Page Letter Standardized Recipe Card</strong> with scannable QR code &amp; 40–80 scaling matrix.</div>
          <button type="button" id="btn-print-rec-modal-now" class="kms-btn-navy px-4 py-1.5 text-xs font-semibold">Print Recipe Sheet (Letter)</button>
        </div>

        <div class="sa-print-shell rounded-xl border-2 border-[#1b365d] overflow-hidden shadow-sm">
          <!-- SA Navy/Red Header -->
          <div class="sa-hero-banner sa-print-banner px-4 py-2.5 flex items-center justify-between gap-3 border-b-4 border-[#b3122b] print-keep">
            <div class="flex items-center gap-3 min-w-0">
              <div class="w-10 h-10 rounded-lg bg-[#b3122b] text-white flex items-center justify-center font-black text-base shadow shrink-0">SA</div>
              <div class="min-w-0">
                <div class="text-[10px] font-bold uppercase tracking-widest text-amber-300">The Salvation Army &bull; Butler, PA &bull; Standardized Recipe Card</div>
                <h2 class="text-base sm:text-lg font-black tracking-tight leading-tight">${esc(rNorm.name)}</h2>
                <div class="text-[11px] text-white/90 mt-0.5">
                  Category: <strong>${esc(rNorm.category || 'Main')}</strong> &bull;
                  Prep: <strong>${rNorm.prep_min || 20}m</strong> &bull;
                  Cook: <strong>${rNorm.cook_min || 35}m</strong> &bull;
                  Active Target: <strong>${scale} Portions</strong>
                </div>
              </div>
            </div>
            ${qrSvg ? `
              <div class="bg-white text-slate-900 p-1.5 rounded-lg text-center shrink-0 shadow">
                <div class="w-14 h-14 flex items-center justify-center [&>svg]:w-full [&>svg]:h-full">${qrSvg}</div>
                <div class="text-[9px] font-mono font-bold mt-0.5">${esc(rNorm.id)}</div>
              </div>
            ` : ''}
          </div>

          <div class="p-3 bg-white text-slate-900 space-y-2.5">
            <!-- Allergen & Notes Strip -->
            ${((rNorm.allergens || []).length || rNorm.notes || rNorm.photo_url) ? `
              <div class="flex flex-wrap items-center justify-between gap-3 p-2.5 rounded-lg bg-slate-50 border border-slate-200 print-keep">
                <div class="space-y-1 flex-1 min-w-[200px]">
                  ${(rNorm.allergens || []).length
                    ? `<div class="text-xs font-extrabold text-[#b3122b]">&#9888; FDA BIG 9 ALLERGENS: ${esc(rNorm.allergens.join(', ').toUpperCase())}</div>`
                    : `<div class="text-xs font-bold text-emerald-700">&#10003; No Major FDA Big 9 Allergens Listed</div>`}
                  ${rNorm.notes ? `<div class="text-xs text-slate-700"><strong>Chef / Service Notes:</strong> ${esc(rNorm.notes)}</div>` : ''}
                </div>
                ${rNorm.photo_url ? `<img src="${esc(rNorm.photo_url)}" alt="${esc(rNorm.name)}" class="w-16 h-16 rounded-lg object-cover border border-slate-300 shrink-0" />` : ''}
              </div>
            ` : ''}

            <!-- Scaled Ingredients Table -->
            <div>
              <div class="flex items-center justify-between mb-1">
                <span class="font-extrabold uppercase tracking-wider text-[11px] text-[#1b365d]">Scaled Ingredients Matrix (Active: ${scale} Portions Highlighted)</span>
                <span class="text-[10px] font-semibold text-slate-500">Base Yield: ${rNorm.base_servings || 65} servings</span>
              </div>
              <table class="w-full text-left border-collapse border border-slate-300 text-xs">
                <thead>
                  <tr class="bg-[#1b365d] text-white uppercase text-[10px]">
                    <th class="border border-black py-1.5 px-2">Ingredient</th>
                    ${cols.map(p => `<th class="border border-black py-1.5 px-2 text-center ${p === scale ? 'bg-[#b3122b] font-black' : ''}">${p} Port.${p === scale ? ' ★' : ''}</th>`).join('')}
                  </tr>
                </thead>
                <tbody>
                  ${(rNorm.ingredients || []).map((g, idx) => `
                    <tr class="${idx % 2 === 1 ? 'bg-slate-50' : 'bg-white'}">
                      <td class="border border-slate-300 py-1.5 px-2 font-bold">&#9744; ${esc(g.name)}</td>
                      ${cols.map(p => {
                        const f = p / (rNorm.base_servings || 65);
                        const isTarget = p === scale;
                        return `<td class="border border-slate-300 py-1.5 px-2 text-center ${isTarget ? 'bg-red-50 font-black text-[#b3122b]' : 'font-semibold'}">${esc(formatKitchenAmt((g.qty || 0) * f, g.unit))}</td>`;
                      }).join('')}
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>

            <!-- Preparation & HACCP Directions -->
            ${(rNorm.steps || []).length ? `
              <div class="p-3 rounded-xl bg-slate-50 border border-slate-300 space-y-1.5 print-keep">
                <div class="flex items-center justify-between border-b border-slate-200 pb-1">
                  <span class="font-extrabold uppercase tracking-wider text-[11px] text-[#1b365d]">Preparation &amp; Service Directions</span>
                  <span class="text-[10px] font-bold text-[#b3122b]">Cook &ge;165&deg;F &bull; Hot Hold &ge;135&deg;F &bull; Cold &le;41&deg;F</span>
                </div>
                <ol class="list-decimal list-inside space-y-1 text-xs leading-relaxed text-black">
                  ${rNorm.steps.map(s => `<li>${esc(s)}</li>`).join('')}
                </ol>
              </div>
            ` : ''}

            <!-- Kitchen Execution Sign-Off -->
            <div class="grid grid-cols-3 gap-3 pt-1 text-[11px] font-semibold text-slate-700 print-keep">
              <div class="border-b border-black pb-0.5">Prepared By:</div>
              <div class="border-b border-black pb-0.5">Final Cook Temp (&ge;165&deg;F):</div>
              <div class="border-b border-black pb-0.5">Date / Portions Made:</div>
            </div>
          </div>
        </div>
      </div>
    `);
    return;
  }
  if (e.target.closest('#btn-print-rec-modal-now')) {
    window.print();
    return;
  }
  if (e.target.id === 'btn-scan-recipe-qr') {
    const wrap = document.getElementById('rec-qr-wrap');
    if (isNativeApp()) {
      scanBarcodeNative().then(txt => {
        if (txt === null) { showToast('Camera scanner unavailable — type recipe name or ID in search box', 'warn'); return; }
        if (!txt) return;
        const clean = String(txt).trim().toLowerCase();
        const match = state.recipes.find(r => r.id.toLowerCase() === clean || r.name.toLowerCase().includes(clean));
        if (match) { state.selectedRecipeId = match.id; state._recSearch = ''; render(); showToast('Loaded recipe: ' + match.name); }
        else showToast('No recipe matched QR: ' + txt, 'warn');
      }).catch(err => showToast((err && err.message) || 'Camera unavailable — use Search box', 'warn'));
      return;
    }
    if (!window.Html5Qrcode) { showToast('Camera scanner unavailable — type recipe name or ID in search box', 'warn'); return; }
    if (wrap) wrap.classList.remove('hidden');
    try {
      window._recQrInst = new window.Html5Qrcode('rec-qr-reader');
      window._recQrInst.start({ facingMode: 'environment' }, { fps: 10, qrbox: 200 }, (txt) => {
        const clean = String(txt || '').trim().toLowerCase();
        const match = state.recipes.find(r => r.id.toLowerCase() === clean || r.name.toLowerCase().includes(clean));
        if (window._recQrInst) { window._recQrInst.stop().catch(() => {}); window._recQrInst = null; }
        if (wrap) wrap.classList.add('hidden');
        if (match) { state.selectedRecipeId = match.id; state._recSearch = ''; render(); showToast('Loaded recipe: ' + match.name); }
        else showToast('No recipe matched QR: ' + txt, 'warn');
      }, () => {}).catch(() => { if (wrap) wrap.classList.add('hidden'); showToast('Camera unavailable in this window — use Search box', 'warn'); });
    } catch (err) { if (wrap) wrap.classList.add('hidden'); }
    return;
  }
  if (e.target.id === 'btn-stop-recipe-qr') {
    const wrap = document.getElementById('rec-qr-wrap');
    if (window._recQrInst) { window._recQrInst.stop().catch(() => {}); window._recQrInst = null; }
    if (wrap) wrap.classList.add('hidden');
    return;
  }
  if (e.target.id === 'btn-clear-web-search') {
    state._webRecQuery = '';
    state._webRecResults = [];
    render();
    return;
  }
  const selRec = e.target.closest('[data-sel-rec]');
  if (selRec) {
    state.selectedRecipeId = selRec.dataset.selRec;
    state._recSearch = '';
    state._webRecQuery = '';
    state._webRecResults = [];
    render();
    return;
  }
  const importMealBtn = e.target.closest('[data-import-mealdb]');
  if (importMealBtn) {
    if (!isMgmtOrHigher()) { showToast('Only Management can import recipes', 'warn'); return; }
    const meal = (state._webRecResults || []).find(m => String(m.uid) === String(importMealBtn.dataset.importMealdb));
    if (meal) {
      if (meal.type === 'url' && meal.url) {
        importRecipeFromUrl(meal.url, importMealBtn);
        return;
      }
      const baseServ = meal.base_servings || 4;
      const rawLines = meal.rawLines || [];
      const steps = meal.steps || [];
      const allText = (meal.title || '') + ' ' + rawLines.join(' ');
      const allergenKeywords = {
        milk: /milk|cheese|butter|cream|yogurt|dairy/i,
        eggs: /egg/i,
        wheat: /flour|pasta|spaghetti|penne|noodles|macaroni|bread|biscuit|cracker|wheat/i,
        soy: /\bsoy\b|tofu/i,
        peanuts: /peanut/i,
        'tree nuts': /almond|walnut|pecan|cashew/i,
        fish: /tuna|salmon|fish|cod/i,
        shellfish: /shrimp|crab|lobster/i,
        sesame: /sesame|tahini/i
      };
      const allergens = Object.keys(allergenKeywords).filter(a => allergenKeywords[a].test(allText));
      const r = {
        id: uid('rec'),
        name: meal.title || 'Imported Recipe',
        category: meal.category || 'Main Entree',
        base_servings: baseServ,
        prep_min: meal.prep_min || 20,
        cook_min: meal.cook_min || 35,
        allergens,
        photo_url: meal.photo_url || '',
        steps,
        ingredients: rawLines.map(ln => parseIngredientLine(ln, baseServ))
      };
      state.recipes.unshift(r);
      state.selectedRecipeId = r.id;
      state._recSearch = '';
      state._webRecQuery = '';
      state._webRecResults = [];
      state.recipeScale = Math.min(80, Math.max(40, predictedPortions(localDateStr())));
      logActivity('RECIPE IMPORTED', `${r.name} (web search)`);
      saveState();
      render();
      showToast(`Imported "${r.name}" (scaled to ${state.recipeScale} portions)`);
    }
    return;
  }

  const editRecBtn = e.target.closest('[data-edit-rec]');
  if (editRecBtn) {
    if (!isMgmtOrHigher()) { showToast('Only Management can edit recipes', 'warn'); return; }
    const r = state.recipes.find(x => x.id === editRecBtn.dataset.editRec);
    if (r) {
      const stepsTxt = (r.steps && r.steps.length) ? r.steps.join('\n') : String(r.directions || '');
      openModal(`Edit Recipe — ${r.name}`, `
        <form id="form-edit-recipe" class="space-y-3 text-xs">
          <input type="hidden" name="recId" value="${esc(r.id)}" />
          <div><label class="block font-semibold mb-1">Recipe Title</label><input name="name" type="text" required value="${esc(r.name)}" class="kms-input w-full text-sm" /></div>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div><label class="block font-semibold mb-1">Category</label><input name="category" type="text" value="${esc(r.category || 'Main Entree')}" class="kms-input w-full text-xs" /></div>
            <div><label class="block font-semibold mb-1">Base Servings</label><input name="baseServings" type="number" min="1" value="${r.base_servings || 65}" class="kms-input w-full text-xs" /></div>
            <div><label class="block font-semibold mb-1">Prep (min)</label><input name="prepMin" type="number" min="0" value="${r.prep_min || 20}" class="kms-input w-full text-xs" /></div>
            <div><label class="block font-semibold mb-1">Cook (min)</label><input name="cookMin" type="number" min="0" value="${r.cook_min || 35}" class="kms-input w-full text-xs" /></div>
          </div>
          <div><label class="block font-semibold mb-1">Allergens (comma-separated)</label><input name="allergens" type="text" value="${esc((r.allergens || []).join(', '))}" placeholder="milk, wheat, soy..." class="kms-input w-full text-xs" /></div>
          <div class="p-2.5 rounded-lg border border-[var(--line)] bg-black/5 space-y-2">
            <div class="flex items-center justify-between gap-2">
              <label class="font-semibold">Recipe Photo (Upload or URL)</label>
              ${r.photo_url ? `<button type="button" id="btn-clear-rec-photo" class="text-[11px] text-red-600 underline font-semibold">Remove Photo</button>` : ''}
            </div>
            <div class="flex items-center gap-2">
              <img id="rec-photo-preview" src="${esc(r.photo_url || '')}" alt="Preview" class="${r.photo_url ? '' : 'hidden '}w-14 h-14 rounded-lg object-cover border border-[var(--line)] shrink-0" />
              <div class="flex-1 space-y-1.5">
                <input id="rec-photo-file" type="file" accept="image/*" class="kms-input w-full text-[11px]" />
                <input id="rec-photo-url-inp" name="photoUrl" type="text" value="${esc(r.photo_url || '')}" placeholder="Or paste image URL (https://...)" class="kms-input w-full text-xs" />
              </div>
            </div>
          </div>
          <div><label class="block font-semibold mb-1">Prep / Serving Notes (optional)</label><textarea name="notes" rows="2" placeholder="e.g. Hold >=135°F on steam table; serve with salad bar..." class="kms-input w-full text-xs">${esc(r.notes || '')}</textarea></div>
          <div>
            <label class="block font-semibold mb-1">Directions / Steps (one step per line)</label>
            <textarea name="stepsText" rows="7" placeholder="1. Preheat oven to 350°F..." class="kms-input w-full text-xs leading-relaxed">${esc(stepsTxt)}</textarea>
          </div>
          <button type="submit" class="kms-btn-primary w-full py-2 text-xs font-semibold">Save Recipe &amp; Directions</button>
        </form>
      `);
    }
    return;
  }

  if (e.target.id === 'btn-clear-rec-photo') {
    const urlInp = document.getElementById('rec-photo-url-inp');
    const prev = document.getElementById('rec-photo-preview');
    if (urlInp) urlInp.value = '';
    if (prev) { prev.src = ''; prev.classList.add('hidden'); }
    return;
  }

  const delRecIng = e.target.closest('[data-del-rec-ing]');
  if (delRecIng) {
    if (!isMgmtOrHigher()) { showToast('Only Management can edit recipes', 'warn'); return; }
    const [rid, idxStr] = delRecIng.dataset.delRecIng.split(':');
    const r = state.recipes.find(x => x.id === rid);
    const idx = parseInt(idxStr, 10);
    if (r && Array.isArray(r.ingredients) && r.ingredients[idx]) {
      const removed = r.ingredients.splice(idx, 1)[0];
      saveState();
      render();
      showToast(`Removed ${removed.name}`);
    }
    return;
  }

  if (e.target.id === 'btn-sug-fetch-url') {
    const urlInp = document.getElementById('sug-url-inp');
    const targetUrl = String(urlInp ? urlInp.value : '').trim();
    if (!targetUrl) { showToast('Paste a recipe URL first', 'warn'); return; }
    const btn = e.target;
    btn.disabled = true; btn.textContent = 'Fetching...';
    invokeScrapeRecipe({ url: targetUrl }).then(data => {
      if (!data || !data.ok || !data.recipe) throw new Error((data && data.error) || 'Could not fetch recipe from URL');
      const rec = data.recipe;
      const tInp = document.getElementById('sug-title-inp');
      const sInp = document.getElementById('sug-serv-inp');
      const rInp = document.getElementById('sug-raw-inp');
      const pInp = document.getElementById('sug-photo-inp');
      if (tInp) tInp.value = rec.name || '';
      if (sInp) sInp.value = rec.base_servings || 8;
      if (pInp) pInp.value = rec.image || '';
      if (rInp) {
        const lines = ['Ingredients:', ...(rec.ingredients || [])];
        if (rec.steps && rec.steps.length) lines.push('', 'Directions:', ...rec.steps.map((st, idx) => `${idx + 1}. ${st}`));
        rInp.value = lines.join('\n');
      }
      showToast(`Fetched "${rec.name}" — review & submit for approval!`);
    }).catch(err => {
      showToast(String(err.message || err), 'warn');
    }).finally(() => {
      btn.disabled = false; btn.textContent = 'Fetch URL';
    });
    return;
  }

  const delRec = e.target.closest('[data-del-rec]');
  if (delRec) {
    if (!isMgmtOrHigher()) { showToast('Only Management can delete recipes', 'warn'); return; }
    const recId = delRec.dataset.delRec;
    const targetRec = (state.recipes || []).find(r => r.id === recId);
    askConfirm('Delete Recipe', `Permanently delete "${targetRec ? targetRec.name : 'this recipe'}"?`, () => {
      state.recipes = (state.recipes || []).filter(r => r.id !== recId);
      state.selectedRecipeId = state.recipes[0]?.id || '';
      if (sbClient) sbClient.from('kms_recipes').delete().eq('id', recId).then(() => {});
      if (targetRec) logActivity('RECIPE DELETED', `Deleted "${targetRec.name}"`);
      saveState();
      render();
      showToast('Recipe deleted');
    });
    return;
  }

  // Storage Presets & Actions
  const tpBtn = e.target.closest('[data-tag-preset]');
  if (tpBtn) {
    const p = SHELF_PRESETS[Number(tpBtn.dataset.tagPreset)];
    const f = document.getElementById('form-add-tag');
    if (f && p) {
      f.querySelector('[name="itemName"]').value = p.label.split(' (')[0];
      f.querySelector('[name="tagCategory"]').value = p.cat;
      f.querySelector('[name="days"]').value = String(p.days);
      f.querySelector('[name="zone"]').value = p.zone;
    }
    return;
  }
  const taBtn = e.target.closest('[data-tag-act]');
  if (taBtn) {
    const [id, act] = taBtn.dataset.tagAct.split(':');
    const t = state.storageTags.find(x => x.id === id);
    if (t) {
      t.status = act;
      t.closed_by = getActiveUser().name;
      t.closed_at = nowStamp();
      logActivity('DATE TAG ' + act, t.item_name);
      saveState();
      render();
    }
    return;
  }
  const delTagBtn = e.target.closest('[data-del-tag]');
  if (delTagBtn) {
    if (!isMgmtOrHigher()) { showToast('Only Management can delete date labels', 'warn'); return; }
    const id = delTagBtn.dataset.delTag;
    const t = state.storageTags.find(x => x.id === id);
    if (t) {
      state.storageTags = state.storageTags.filter(x => x.id !== id);
      if (sbClient) sbClient.from('kms_storage_tags').delete().eq('id', id).then(() => {});
      logActivity('DATE TAG DELETED', t.item_name);
      saveState();
      render();
      showToast(`Deleted date label for ${t.item_name}`);
    }
    return;
  }

  // Checklists Edit/Delete, Forecast Horizon, Blind Count, Exports, Training, Users
  const editChkBtn = e.target.closest('[data-edit-chk]');
  if (editChkBtn) {
    if (!isMgmtOrHigher()) { showToast('Only Management can edit checklist tasks', 'warn'); return; }
    const c = state.checklists.find(x => x.id === editChkBtn.dataset.editChk);
    if (c) {
      openModal('Edit Checklist Task', `
        <form id="form-edit-checklist" class="space-y-3 text-xs">
          <input type="hidden" name="chkId" value="${esc(c.id)}" />
          <div><label class="block font-semibold mb-1">Task Description</label><input name="title" type="text" required value="${esc(c.title)}" class="kms-input w-full text-sm" /></div>
          <div class="grid grid-cols-2 gap-2">
            <div><label class="block font-semibold mb-1">Frequency</label><select name="freq" class="kms-input w-full text-xs"><option value="daily" ${c.freq === 'daily' ? 'selected' : ''}>Daily</option><option value="weekly" ${c.freq === 'weekly' ? 'selected' : ''}>Weekly</option><option value="monthly" ${c.freq === 'monthly' ? 'selected' : ''}>Monthly</option></select></div>
            <div><label class="block font-semibold mb-1">Category</label><input name="category" type="text" value="${esc(c.category || 'Food Safety / Cleaning')}" class="kms-input w-full text-xs" /></div>
          </div>
          <button type="submit" class="kms-btn-primary w-full py-2 text-xs font-semibold">Save Checklist Task</button>
        </form>
      `);
    }
    return;
  }
  const delChkBtn = e.target.closest('[data-del-chk]');
  if (delChkBtn) {
    if (!isMgmtOrHigher()) { showToast('Only Management can delete checklist tasks', 'warn'); return; }
    const cid = delChkBtn.dataset.delChk;
    const c = state.checklists.find(x => x.id === cid);
    if (c) {
      askConfirm('Delete Checklist Task', `Remove "${c.title}" from the ${c.freq} checklist?`, () => {
        state.checklists = state.checklists.filter(x => x.id !== cid);
        if (sbClient) sbClient.from('kms_checklists').delete().eq('id', cid).then(() => {});
        logActivity('CHECKLIST DELETED', c.title);
        saveState();
        render();
        showToast('Checklist task removed');
      });
    }
    return;
  }
  const cfBtn = e.target.closest('[data-chk-freq]');
  if (cfBtn) { state.checklistFreq = cfBtn.dataset.chkFreq; render(); return; }
  const hzBtn = e.target.closest('[data-hz]');
  if (hzBtn) { state.horizon = hzBtn.dataset.hz; render(); return; }

  // Section Blind Physical Count Controls
  const blindZoneBtn = e.target.closest('[data-blind-zone]');
  if (blindZoneBtn) {
    if (!state.blindDraft) state.blindDraft = { zone: LOCATIONS[0], mode: 'live', search: '', revealed: false, counts: {} };
    state.blindDraft.zone = blindZoneBtn.dataset.blindZone;
    saveState();
    render();
    return;
  }
  const blindModeBtn = e.target.closest('[data-blind-mode]');
  if (blindModeBtn) {
    if (!state.blindDraft) state.blindDraft = { zone: LOCATIONS[0], mode: 'live', search: '', revealed: false, counts: {} };
    state.blindDraft.mode = blindModeBtn.dataset.blindMode;
    saveState();
    render();
    return;
  }
  const blindStepBtn = e.target.closest('[data-blind-step]');
  if (blindStepBtn) {
    const [id, d] = blindStepBtn.dataset.blindStep.split(':');
    const delta = Number(d);
    if (!state.blindDraft) state.blindDraft = { zone: LOCATIONS[0], mode: 'live', search: '', revealed: false, counts: {} };
    const curRaw = state.blindDraft.counts[id];
    const curVal = curRaw === undefined || curRaw === '' ? 0 : (parseFloat(curRaw) || 0);
    const nextVal = Math.max(0, Math.round((curVal + delta) * 100) / 100);
    state.blindDraft.counts[id] = String(nextVal);
    saveState();
    render();
    return;
  }
  if (e.target.id === 'btn-clear-blind-draft') {
    askConfirm('Clear Blind Count Draft', 'Clear all unsubmitted physical count entries?', () => {
      state.blindDraft = { zone: (state.blindDraft && state.blindDraft.zone) || LOCATIONS[0], mode: (state.blindDraft && state.blindDraft.mode) || 'blank30', search: '', revealed: false, counts: {}, blankRowsByZone: {} };
      saveState();
      render();
      showToast('Blind count draft cleared');
    });
    return;
  }
  if (e.target.id === 'btn-print-blind-sheet' || e.target.id === 'btn-print-blind-all') {
    const isAll = e.target.id === 'btn-print-blind-all';
    const zone = (state.blindDraft && state.blindDraft.zone) || LOCATIONS[0];
    const zonesToPrint = (isAll || zone === 'ALL') ? LOCATIONS : [zone];
    const blankLines = Array.from({ length: 25 }, (_, idx) => idx + 1);
    document.body.classList.add('printing-modal');
    openModal(`Printable Blank 25-Line Blind Count Sheet — ${zonesToPrint.length > 1 ? 'All 6 Sections (1 Page per Zone)' : zone}`, `
      <div class="text-xs text-slate-900">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-2 mb-3 no-print">
          <div class="opacity-85">Formatted to fit <strong>exactly 1 US Letter page per section</strong> (${zonesToPrint.length} page${zonesToPrint.length > 1 ? 's' : ''} total, 25 large write-in lines each).</div>
          <div class="flex items-center gap-2">
            <button type="button" onclick="window.print()" class="kms-btn-primary px-4 py-2 text-xs font-extrabold shadow-md">Print Blank 25-Line Sheet (Letter)</button>
            <button type="button" onclick="document.getElementById('modal-close').click()" class="kms-btn-alt px-3 py-2 text-xs">Close</button>
          </div>
        </div>
        ${zonesToPrint.map((z, zIdx) => `
          <div class="sa-print-shell w-full bg-white text-slate-900 border-2 border-[#1b365d] rounded-md overflow-hidden" style="${zIdx > 0 ? 'page-break-before: always; break-before: page;' : ''}">
            <div style="background-color:#0a1628;color:#ffffff;border-bottom:3px solid #b3122b;" class="sa-sheet-banner px-3 py-1.5 flex items-center justify-between gap-3">
              <div class="flex items-center gap-2.5">
                <div style="background-color:#b3122b;color:#ffffff;" class="w-7 h-7 rounded flex items-center justify-center font-black text-xs shrink-0">SA</div>
                <div>
                  <div style="color:#fde68a;" class="sa-sub text-[9.5px] font-extrabold uppercase tracking-wider">The Salvation Army &bull; Butler, PA &bull; Community Meals KMS</div>
                  <div style="color:#ffffff;" class="text-sm font-black tracking-tight">BLIND PHYSICAL INVENTORY SHEET — <span style="text-decoration:underline;">${esc(z.toUpperCase())}</span></div>
                </div>
              </div>
              <div style="color:#ffffff;" class="text-right text-[10px] font-bold">
                <div>Page ${zIdx + 1} of ${zonesToPrint.length} &bull; 25 Lines</div>
                <div style="color:#e2e8f0;" class="font-normal">313 W. Cunningham St.</div>
              </div>
            </div>
            <div class="px-2 py-1.5 bg-white text-slate-900">
              <div class="grid grid-cols-3 gap-3 text-[11px] font-extrabold text-black mb-1">
                <div class="border-b border-black pb-0.5">Date: _______________________</div>
                <div class="border-b border-black pb-0.5">Counted By: _________________</div>
                <div class="border-b border-black pb-0.5">Verified By: _________________</div>
              </div>
              <table class="w-full text-[11.5px] border-collapse" style="border:1.5px solid #1e293b;">
                <thead>
                  <tr style="background-color:#0a1628;color:#ffffff;">
                    <th style="width:30px;border:1px solid #1e293b;padding:3px 4px;text-align:center;color:#ffffff;">#</th>
                    <th style="border:1px solid #1e293b;padding:3px 6px;text-align:left;color:#ffffff;">ITEM NAME / DESCRIPTION</th>
                    <th style="width:74px;border:1px solid #1e293b;padding:3px 4px;text-align:center;color:#ffffff;">UNIT</th>
                    <th style="width:84px;border:1px solid #1e293b;padding:3px 4px;text-align:center;color:#ffffff;">COUNTED QTY</th>
                    <th style="width:125px;border:1px solid #1e293b;padding:3px 6px;text-align:left;color:#ffffff;">NOTES / EXP.</th>
                  </tr>
                </thead>
                <tbody>
                  ${blankLines.map(n => `
                    <tr style="height:21px;background-color:${n % 2 === 0 ? '#f8fafc' : '#ffffff'};">
                      <td style="height:30.5px;border:1.5px solid #000000;padding:1px 4px;text-align:center;font-weight:700;color:#0f172a;">${n}</td>
                      <td style="height:30.5px;border:1.5px solid #000000;padding:1px 6px;"></td>
                      <td style="height:30.5px;border:1.5px solid #000000;padding:1px 4px;"></td>
                      <td style="height:30.5px;border:1.5px solid #000000;padding:1px 4px;"></td>
                      <td style="height:30.5px;border:1.5px solid #000000;padding:1px 6px;"></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
              <div class="flex justify-between items-center text-[9px] font-bold text-black mt-1 pt-0.5 border-t border-black">
                <span>Instructions: Write item name, unit (cs, lb, gal, ea), and physical count. Enter totals into Records &rarr; Blind Audit.</span>
                <span>Form KMS-INV-25</span>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    `);
    return;
  }

  if (e.target.id === 'btn-print-exec-report') { window.print(); return; }
  if (e.target.id === 'btn-copy-funding-brief' || e.target.id === 'btn-copy-funding-brief-2') {
    const ta = document.getElementById('exec-funding-brief');
    if (ta && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(ta.value).catch(() => {});
    }
    showToast('Copied Funding & Operations Brief to clipboard');
    return;
  }
  if (e.target.id === 'btn-export-exec-csv') {
    const activeItems = state.items.filter(x => !x.discontinued && itemNeed(x) > 0);
    const canPrice = isMgmtOrHigher(getActiveUser());
    const rows = [canPrice ? ['Item', 'Vendor', 'On Hand', 'Par', 'Unit', 'Whole Cases Needed', 'Est. PO Unit Price'] : ['Item', 'Vendor', 'On Hand', 'Par', 'Unit', 'Whole Cases Needed']];
    activeItems.forEach(x => rows.push(canPrice ? [x.name, x.vendor || '', x.on_hand, x.par, x.unit, Math.max(1, Math.ceil(itemNeed(x))), getEffectiveUnitPrice(x).price] : [x.name, x.vendor || '', x.on_hand, x.par, x.unit, Math.max(1, Math.ceil(itemNeed(x)))]));
    const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = `executive_restock_needs-${localDateStr()}.csv`;
    a.click();
    return;
  }
  if (e.target.id === 'btn-suggest-menu') {
    openModal('Suggest Recipe / Menu Change', `
      <form id="form-suggest-recipe" class="space-y-3 text-xs">
        <p class="opacity-75">Submit a new recipe or menu change suggestion for ADMIN / MANAGER approval.</p>
        <input name="title" type="text" required placeholder="Suggested dish or recipe name" class="kms-input w-full text-xs" />
        <div class="grid grid-cols-2 gap-2">
          <div><label class="block font-semibold mb-1">Servings</label><input name="servings" type="number" min="40" max="80" value="65" class="kms-input w-full text-xs" /></div>
          <div><label class="block font-semibold mb-1">Suggested Date</label><input name="targetDate" type="date" value="${localDateStr()}" class="kms-input w-full text-xs" /></div>
        </div>
        <textarea name="raw" rows="4" required placeholder="Ingredients, quantities &amp; notes..." class="kms-input w-full text-xs"></textarea>
        <button type="submit" class="kms-btn-primary w-full py-2 text-xs font-semibold">Submit Suggestion for Approval</button>
      </form>
    `);
    return;
  }
  const appSug = e.target.closest('[data-approve-recsug]');
  if (appSug) {
    if (!isMgmtOrHigher()) { showToast('Only ADMIN or MANAGER can approve recipe suggestions', 'warn'); return; }
    const s = (state.recipeSuggestions || []).find(x => x.id === appSug.dataset.approveRecsug);
    if (s) {
      const parsed = s.parsed_recipe
        ? normalizeRecipe({ ...s.parsed_recipe, id: uid('rec'), name: s.title, base_servings: Number(s.servings) || s.parsed_recipe.base_servings || 65 })
        : parsePastedRecipe(s.title + '\nServings: ' + (s.servings || 65) + '\n' + s.raw);
      parsed.name = s.title;
      parsed.base_servings = Number(s.servings) || parsed.base_servings || 65;
      state.recipes.unshift(parsed);
      state.selectedRecipeId = parsed.id;
      state._recSearch = '';
      if (s.target_date) {
        const ex = state.menuPlan.find(m => m.service_date === s.target_date);
        if (ex) { ex.recipe_id = parsed.id; ex.custom_title = parsed.name; }
        else state.menuPlan.push({ id: uid('mp'), service_date: s.target_date, recipe_id: parsed.id, custom_title: parsed.name, planned_portions: forecastWeekday(s.target_date, parsed.id), status: 'PLANNED' });
      }
      s.status = 'APPROVED';
      logActivity('RECIPE APPROVED', `Approved "${parsed.name}" (suggested by ${s.suggested_by})`);
      saveState();
      render();
      showToast(`Approved & added "${parsed.name}" to Recipe Book!`);
    }
    return;
  }
  const revSug = e.target.closest('[data-review-recsug]');
  if (revSug) {
    if (!isMgmtOrHigher()) { showToast('Only ADMIN or MANAGER can review recipe suggestions', 'warn'); return; }
    const s = (state.recipeSuggestions || []).find(x => x.id === revSug.dataset.reviewRecsug);
    if (s) {
      const pr = s.parsed_recipe
        ? normalizeRecipe(s.parsed_recipe)
        : parsePastedRecipe(s.title + '\nServings: ' + (s.servings || 65) + '\n' + s.raw);
      const ingLines = (pr.ingredients || []).map(g => `${g.unit === 'to taste' ? '' : formatKitchenFraction(g.qty) + ' ' + g.unit + ' '}${g.name}`.trim()).join('\n');
      const stepLines = (pr.steps || []).join('\n');
      openModal(`Review & Edit Suggestion — ${s.title}`, `
        <form id="form-review-recsug" class="space-y-3 text-xs">
          <input type="hidden" name="sugId" value="${esc(s.id)}" />
          <div><label class="block font-semibold mb-1">Recipe Title</label><input name="title" type="text" required value="${esc(s.title)}" class="kms-input w-full text-sm" /></div>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div><label class="block font-semibold mb-1">Category</label><input name="category" type="text" value="${esc(pr.category || 'Main Entree')}" class="kms-input w-full text-xs" /></div>
            <div><label class="block font-semibold mb-1">Base Servings</label><input name="servings" type="number" min="1" value="${Number(s.servings) || pr.base_servings || 65}" class="kms-input w-full text-xs" /></div>
            <div><label class="block font-semibold mb-1">Prep (min)</label><input name="prepMin" type="number" min="0" value="${pr.prep_min || 20}" class="kms-input w-full text-xs" /></div>
            <div><label class="block font-semibold mb-1">Cook (min)</label><input name="cookMin" type="number" min="0" value="${pr.cook_min || 35}" class="kms-input w-full text-xs" /></div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div><label class="block font-semibold mb-1">Target Menu Date (Optional)</label><input name="targetDate" type="date" value="${esc(s.target_date || '')}" class="kms-input w-full text-xs" /></div>
            <div><label class="block font-semibold mb-1">Allergens (comma-separated)</label><input name="allergens" type="text" value="${esc((pr.allergens || []).join(', '))}" placeholder="milk, wheat, soy..." class="kms-input w-full text-xs" /></div>
          </div>
          <div><label class="block font-semibold mb-1">Photo URL (Optional)</label><input name="photoUrl" type="text" value="${esc(pr.photo_url || '')}" placeholder="https://..." class="kms-input w-full text-xs" /></div>
          <div><label class="block font-semibold mb-1">Notes (Optional)</label><input name="notes" type="text" value="${esc(pr.notes || '')}" placeholder="Prep or serving notes..." class="kms-input w-full text-xs" /></div>
          <div>
            <label class="block font-semibold mb-1">Ingredients (one per line, e.g. 4 lbs Ground beef)</label>
            <textarea name="ingText" rows="5" required class="kms-input w-full text-xs leading-relaxed">${esc(ingLines)}</textarea>
          </div>
          <div>
            <label class="block font-semibold mb-1">Directions (one step per line)</label>
            <textarea name="stepsText" rows="5" class="kms-input w-full text-xs leading-relaxed">${esc(stepLines)}</textarea>
          </div>
          <div class="flex flex-wrap gap-2 pt-1">
            <button type="submit" name="action" value="save" class="kms-btn-alt flex-1 py-2 text-xs font-semibold">Save Draft Changes</button>
            <button type="submit" name="action" value="approve" class="kms-btn-ok flex-1 py-2 text-xs font-semibold">Approve &amp; Add to Recipes</button>
          </div>
        </form>
      `);
    }
    return;
  }
  const rejSug = e.target.closest('[data-reject-recsug]');
  if (rejSug) {
    if (!isMgmtOrHigher()) { showToast('Only ADMIN or MANAGER can reject suggestions', 'warn'); return; }
    const s = (state.recipeSuggestions || []).find(x => x.id === rejSug.dataset.rejectRecsug);
    if (s) { s.status = 'REJECTED'; saveState(); render(); showToast('Suggestion dismissed'); }
    return;
  }
  if (e.target.id === 'btn-start-tour') {
    restoreTourDemoSandbox();
    tourState.demoActive = false;
    tourState.demoNote = '';
    const steps = getRoleTourSteps();
    if (steps.length) {
      tourState.active = true;
      tourState.stepIndex = 0;
      state.activeTab = steps[0].tab;
      render();
    }
    return;
  }
  if (e.target.id === 'btn-tour-demo') {
    const steps = getRoleTourSteps();
    const step = steps[tourState.stepIndex];
    if (step) {
      if (tourState.demoActive) {
        restoreTourDemoSandbox();
        tourState.demoActive = false;
        tourState.demoNote = '';
        showToast('Sandbox reset to your real kitchen data.');
      } else {
        tourState.demoNote = runTourStepDemo(step.tab);
        tourState.demoActive = true;
      }
      render();
    }
    return;
  }
  const launchStepBtn = e.target.closest('[data-launch-tour-step]');
  if (launchStepBtn) {
    restoreTourDemoSandbox();
    tourState.demoActive = false;
    tourState.demoNote = '';
    const steps = getRoleTourSteps();
    const idx = Number(launchStepBtn.dataset.launchTourStep);
    if (steps[idx]) {
      tourState.active = true;
      tourState.stepIndex = idx;
      state.activeTab = steps[idx].tab;
      render();
    }
    return;
  }
  if (e.target.id === 'btn-tour-next') {
    restoreTourDemoSandbox();
    tourState.demoActive = false;
    tourState.demoNote = '';
    const steps = getRoleTourSteps();
    if (tourState.stepIndex < steps.length - 1) {
      tourState.stepIndex++;
      state.activeTab = steps[tourState.stepIndex].tab;
      render();
    }
    return;
  }
  if (e.target.id === 'btn-tour-prev') {
    restoreTourDemoSandbox();
    tourState.demoActive = false;
    tourState.demoNote = '';
    const steps = getRoleTourSteps();
    if (tourState.stepIndex > 0) {
      tourState.stepIndex--;
      state.activeTab = steps[tourState.stepIndex].tab;
      render();
    }
    return;
  }
  if (e.target.id === 'btn-tour-finish' || e.target.id === 'btn-tour-exit') {
    const skipped = e.target.id === 'btn-tour-exit';
    restoreTourDemoSandbox();
    tourState.demoActive = false;
    tourState.demoNote = '';
    tourState.active = false;
    try {
      localStorage.setItem('kms_tour_completed', '1');
      localStorage.setItem('kms_tour_autostart', '0');
    } catch (err) {}
    const u = getActiveUser();
    if (u) {
      u.tour_completed = true;
      saveState();
    }
    if (skipped) state.activeTab = 'dashboard';
    render();
    showToast(skipped ? 'Tour skipped — replay anytime in Help & Training.' : 'Interactive tutorial complete! It will not auto-show again.');
    return;
  }
  if (e.target.id === 'btn-retrain-self') {
    try { localStorage.removeItem('kms_tour_completed'); localStorage.setItem('kms_tour_autostart', '1'); } catch (err) {}
    const u = getActiveUser();
    if (u) u.tour_completed = false;
    u.completed_training_ids = [];
    u.onboarding_completed = false;
    trainingStep = 0;
    saveState();
    render();
    return;
  }
  if (e.target.id === 'btn-new-announcement') {
    showAnnouncementEditorModal(null);
    return;
  }
  if (e.target.id === 'btn-manage-announcements') {
    state.activeTab = 'users';
    render();
    const el = document.getElementById('announcements-admin-section');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
    return;
  }
  if (e.target.id === 'btn-preset-weekly-order') {
    const f = document.getElementById('form-save-announcement');
    if (f) {
      f.querySelector('[name="title"]').value = 'Weekly Order Reminder (Marberger & Produce)';
      f.querySelector('[name="priority"]').value = 'reminder';
      f.querySelector('[name="repeat"]').value = 'weekly';
      f.querySelector('[name="body"]').value = 'Review Order Suggestions and submit weekly Draft POs for Marberger (Dairy) and Produce today.';
      const wrap = document.getElementById('ann-repeat-days-wrap');
      if (wrap) wrap.classList.remove('hidden');
      f.querySelectorAll('input[name="repeatDays"]').forEach(cb => { cb.checked = (cb.value === '5'); });
    }
    return;
  }
  const editAnnBtn = e.target.closest('[data-edit-announcement]');
  if (editAnnBtn) {
    showAnnouncementEditorModal(editAnnBtn.dataset.editAnnouncement);
    return;
  }
  const delAnnBtn = e.target.closest('[data-del-announcement]');
  if (delAnnBtn) {
    const targetId = delAnnBtn.dataset.delAnnouncement;
    const targetAnn = (state.announcements || []).find(a => a.id === targetId);
    askConfirm('Delete Announcement', `Globally delete "${targetAnn ? targetAnn.title : 'this announcement'}"?`, () => {
      state.announcements = (state.announcements || []).filter(a => a.id !== targetId);
      if (targetAnn) logActivity('ANNOUNCEMENT DELETED', `Deleted "${targetAnn.title}"`);
      if (sbClient) sbClient.from('kms_announcements').delete().eq('id', targetId).then(() => {});
      saveState();
      render();
      showToast('Announcement deleted globally');
    });
    return;
  }
  const daBtn = e.target.closest('[data-dismiss-ann]');
  if (daBtn) {
    const id = daBtn.dataset.dismissAnn;
    const uid2 = getActiveUser().id;
    const todayStr = localDateStr();
    if (id.startsWith('auto-')) {
      if (!state.dismissedAutoAnns) state.dismissedAutoAnns = {};
      if (!state.dismissedAutoAnns[uid2]) state.dismissedAutoAnns[uid2] = {};
      state.dismissedAutoAnns[uid2][id] = todayStr;
      saveState();
      render();
      showToast('Dismissed for today (will reappear tomorrow while active)');
      return;
    }
    const a = (state.announcements || []).find(x => x.id === id);
    if (a) {
      a.dismissed_by = a.dismissed_by || {};
      a.dismissed_by[uid2] = todayStr;
      logActivity('ANNOUNCEMENT DISMISSED', `Dismissed "${a.title}" for today`);
      saveState();
      render();
      showToast('Dismissed for today (will reappear tomorrow until expired)');
    }
    return;
  }

  if (e.target.id === 'btn-trn-prev' && trainingStep > 0) { trainingStep--; checkMandatoryModals(); return; }
  if (e.target.id === 'btn-trn-next') {
    const u = getActiveUser();
    const pending = state.trainingModules.filter(m => (m.role === 'ALL' || normalizeRole(m.role) === normalizeRole(u.role)) && !(u.completed_training_ids || []).includes(m.id));
    if (trainingStep < pending.length - 1) { trainingStep++; checkMandatoryModals(); }
    else {
      u.completed_training_ids = u.completed_training_ids || [];
      pending.forEach(m => { if (!u.completed_training_ids.includes(m.id)) u.completed_training_ids.push(m.id); });
      u.onboarding_completed = true;
      trainingStep = 0;
      logActivity('TRAINING', 'Completed mandatory onboarding');
      saveState();
      checkMandatoryModals();
      showToast('Training complete!');
    }
    return;
  }

  const editUsrBtn = e.target.closest('[data-edit-usr]');
  if (editUsrBtn) {
    const u = state.users.find(x => x.id === editUsrBtn.dataset.editUsr);
    const me = getActiveUser();
    const isSelfOwner = !!(u && u.id === 'usr-1' && me.id === 'usr-1');
    if (!u || (!canManageUserAccount(me, u) && !isSelfOwner)) { showToast('You can only edit accounts you manage', 'warn'); return; }
    const myRank = ROLE_RANK[normalizeRole(me.role)] || 0;
    const roleOpts = ['VOLUNTEER', 'STAFF', 'MANAGER', 'ADMIN'].filter(r => isAdminRole(me) ? ROLE_RANK[r] <= myRank : ROLE_RANK[r] < myRank);
    openModal(`Edit Account — ${u.name}`, `
      <form id="form-edit-usr" class="space-y-3 text-xs">
        <input type="hidden" name="userId" value="${esc(u.id)}" />
        <div><label class="block font-semibold mb-1">Full Name</label><input name="name" type="text" required value="${esc(u.name)}" class="kms-input w-full text-sm" /></div>
        <div class="grid grid-cols-2 gap-2">
          <div><label class="block font-semibold mb-1">Initials</label><input name="initials" type="text" maxlength="4" required value="${esc(u.initials)}" class="kms-input w-full text-sm uppercase" /></div>
          <div><label class="block font-semibold mb-1">Role</label>${isSelfOwner ? `<input type="hidden" name="role" value="ADMIN" /><input type="text" value="ADMIN" disabled class="kms-input w-full text-sm opacity-60" />` : `<select name="role" class="kms-input w-full text-sm">${roleOpts.map(r => `<option value="${r}" ${normalizeRole(u.role) === r ? 'selected' : ''}>${r}</option>`).join('')}</select>`}</div>
        </div>
        <div><label class="block font-semibold mb-1">Email (for Alerts &amp; PO Notifications)</label><input name="email" type="email" value="${esc(u.email || '')}" class="kms-input w-full text-xs" /></div>
        <button type="submit" class="kms-btn-primary w-full py-2 text-xs font-semibold">Save Account Changes</button>
      </form>
    `);
    return;
  }
  const delUsrBtn = e.target.closest('[data-del-usr]');
  if (delUsrBtn) {
    const u = state.users.find(x => x.id === delUsrBtn.dataset.delUsr);
    const me = getActiveUser();
    if (!u || !canManageUserAccount(me, u) || u.id === me.id) { showToast('You can only delete accounts lower than your role', 'warn'); return; }
    askConfirm('Delete User Permanently', `Permanently delete ${u.name} (${u.role})? This removes their login completely.`, () => {
      state.users = state.users.filter(x => x.id !== u.id);
    const _delUid = String(delUsrBtn.dataset.delUsr || '');
    if (_delUid && _delUid !== 'usr-1') {
      state._deletedUserIds = [...new Set([...(state._deletedUserIds || []), _delUid])];
      if (typeof sbClient !== 'undefined' && sbClient) {
        try { sbClient.from('kms_users').delete().eq('id', _delUid).then(() => {}, () => {}); } catch (_) {}
      }
    }
      if (sbClient) sbClient.from('kms_users').delete().eq('id', u.id).then(() => {});
      logActivity('USER DELETED', `Permanently deleted ${u.name} (${u.role})`);
      saveState();
      render();
      showToast(`Deleted user ${u.name}`);
    });
    return;
  }
  const rpBtn = e.target.closest('[data-reset-pin]');
  if (rpBtn) {
    const u = state.users.find(x => x.id === rpBtn.dataset.resetPin);
    const me = getActiveUser();
    if (u && !canManageUserAccount(me, u) && !(u.id === 'usr-1' && me.id === 'usr-1')) {
      showToast('You can only reset PINs for accounts lower than your role', 'warn');
      return;
    }
    if (u) {
      const tmp = randomTempPin();
      if (cloudManaged() && sbClient) {
        if (!sessionPin) { requireRelogin(); return; }
        rpcSetPin(me.id, sessionPin, u.id, tmp, true).then(res => {
          if (!res || !res.ok) { showToast(pinErrorText(res), 'warn'); return; }
          u.must_change_pin = true;
          logActivity('PIN RESET', `${me.name} reset the PIN for ${u.name}`);
          saveState();
          alert(`Temporary PIN for ${u.name}:\n\n${tmp}\n\nWrite it down and give it to them now. It will not be shown again, and they must choose a new PIN at sign-in.`);
        });
        return;
      }
      u.pin_salt = newSalt();
      u.pin_hash = hashPin(tmp, u.pin_salt);
      u.must_change_pin = true;
      saveState();
      alert(`Temporary PIN for ${u.name}:\n\n${tmp}\n\nThey must choose a new PIN at sign-in.`);
    }
    return;
  }
  const tuBtn = e.target.closest('[data-toggle-usr]');
  if (tuBtn) {
    const u = state.users.find(x => x.id === tuBtn.dataset.toggleUsr);
    if (u) {
      if (!canManageUserAccount(getActiveUser(), u)) { showToast('You can only deactivate accounts lower than your role', 'warn'); return; }
      u.active = u.active === false ? true : false;
      saveState();
      render();
    }
    return;
  }

  if (e.target.id === 'btn-bulk-served' || e.target.id === 'btn-bulk-reload') {
    const end = document.getElementById('bulk-end')?.value || localDateStr();
    const presetDays = e.target.id === 'btn-bulk-reload' ? null : -365;
    const start = document.getElementById('bulk-start')?.value || addDays(end, presetDays || -365);
    const dates = serviceDaysBetween(start, end).reverse();
    openModal('Bulk Enter Past Patrons Served (Up to 1 Year)', `
      <div class="space-y-3">
        <div class="flex flex-wrap items-end gap-2 p-2.5 rounded-lg bg-black/5 text-xs">
          <label class="font-bold">From<input id="bulk-start" type="date" value="${esc(start)}" class="kms-input block mt-1 text-xs" /></label>
          <label class="font-bold">To<input id="bulk-end" type="date" value="${esc(end)}" class="kms-input block mt-1 text-xs" /></label>
          <button type="button" id="btn-bulk-reload" class="kms-btn-navy px-3 py-1.5 text-xs">Load Dates (${dates.length})</button>
        </div>
        <details class="p-2.5 rounded-lg border border-[var(--line)] text-xs">
          <summary class="font-bold cursor-pointer">Or Paste CSV / Spreadsheet Rows (Date, Served, Note)</summary>
          <form id="form-bulk-paste" class="space-y-2 mt-2">
            <textarea name="csv" rows="4" required placeholder="2026-11-18, 64, Cold snap&#10;2026-11-16, 58&#10;11/13/2026, 71, Coat drive" class="kms-input w-full text-xs font-mono"></textarea>
            <button type="submit" class="kms-btn-ok px-3 py-1.5 text-xs">Import Pasted Rows</button>
          </form>
        </details>
        <form id="form-bulk-served" class="space-y-3">
          <div class="max-h-64 overflow-y-auto space-y-1.5">
            ${dates.map(ds => {
              const mp = state.menuPlan.find(m => m.service_date === ds);
              return `<div class="flex items-center gap-2 text-xs p-1.5 border-b border-[var(--line)]">
                <span class="w-36 font-mono">${esc(ds)} (${dLabel(ds).split(',')[0]})</span>
                <input type="number" min="0" name="sv_${ds}" value="${mp && mp.served_portions != null ? mp.served_portions : ''}" placeholder="Served" class="kms-input w-20 text-center font-bold" />
                <input type="text" name="nt_${ds}" value="${mp ? esc(mp.note || '') : ''}" placeholder="Note (optional)" class="kms-input flex-1" />
              </div>`;
            }).join('')}
          </div>
          <button type="submit" class="kms-btn-primary w-full py-2 text-sm">Save All Entered Counts</button>
        </form>
      </div>
    `);
    return;
  }
  const editSrvBtn = e.target.closest('[data-edit-srv]');
  if (editSrvBtn) {
    const mp = state.menuPlan.find(m => m.id === editSrvBtn.dataset.editSrv);
    if (mp) {
      openModal('Edit Past Patrons Served — ' + mp.service_date, `
        <form id="form-edit-srv" class="space-y-3">
          <input type="hidden" name="id" value="${esc(mp.id)}" />
          <div class="grid grid-cols-3 gap-2">
            <label class="text-xs font-bold">Date<input name="date" type="date" value="${esc(mp.service_date)}" required class="kms-input w-full mt-1" /></label>
            <label class="text-xs font-bold">Planned<input name="planned" type="number" min="0" value="${mp.planned_portions || 0}" required class="kms-input w-full mt-1" /></label>
            <label class="text-xs font-bold">Served<input name="served" type="number" min="0" value="${mp.served_portions ?? 0}" required class="kms-input w-full mt-1" /></label>
          </div>
          <select name="circumstance" class="kms-input w-full text-sm">
            ${['Normal Day','Closed / Federal Holiday','Snow / Cold Snap','Heavy Rain / Storm','Local Event / Drive','Holiday Week'].map(c => `<option ${(mp.circumstance || 'Normal Day') === c ? 'selected' : ''}>${c}</option>`).join('')}
          </select>
          <input name="note" value="${esc(mp.note || '')}" placeholder="Notes" class="kms-input w-full text-sm" />
          <button type="submit" class="kms-btn-primary w-full py-2 text-sm">Save Changes</button>
        </form>
      `);
    }
    return;
  }
  const delSrvBtn = e.target.closest('[data-del-srv]');
  if (delSrvBtn) {
    askConfirm('Delete Service Record', 'Remove this past attendance record?', () => {
      state.menuPlan = state.menuPlan.filter(m => m.id !== delSrvBtn.dataset.delSrv);
      saveState();
      render();
      showToast('Deleted attendance record');
    });
    return;
  }
});

// Global Input Listener
document.addEventListener('input', (e) => {
  if (e.target.id === 'help-task-search') { state._helpSearch = e.target.value; render(); const el = document.getElementById('help-task-search'); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } return; }
  if (e.target.id === 'stock-search') { state._stockSearch = e.target.value; render(); const el = document.getElementById('stock-search'); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } return; }
  if (e.target.id === 'blind-search-inp') {
    if (!state.blindDraft) state.blindDraft = { zone: LOCATIONS[0], mode: 'live', search: '', revealed: false, counts: {} };
    state.blindDraft.search = e.target.value;
    render();
    const el = document.getElementById('blind-search-inp');
    if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
    return;
  }
  if (e.target.id === 'rec-scale-inp' || e.target.id === 'rec-scale-slider') { state.recipeScale = Math.max(1, parseFloat(e.target.value) || 1); render(); return; }
  if (e.target.id === 'act-search-inp') { state._actSearch = e.target.value; render(); const el = document.getElementById('act-search-inp'); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } return; }
  if (e.target.id === 'rec-search-inp') {
    state._recSearch = e.target.value;
    const q = state._recSearch.trim().toLowerCase();
    const exact = state.recipes.find(r => r.id.toLowerCase() === q);
    if (exact) { state.selectedRecipeId = exact.id; state._recSearch = ''; }
    render();
    const el = document.getElementById('rec-search-inp');
    if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
    return;
  }
  if (e.target.matches('[data-blind-id]')) {
    if (!state.blindDraft) state.blindDraft = { zone: LOCATIONS[0], mode: 'live', search: '', revealed: false, counts: {} };
    state.blindDraft.counts[e.target.dataset.blindId] = e.target.value;
    saveState();
    return;
  }
  if (e.target.matches('[data-blank-row]')) {
    const [zName, idxStr, field] = e.target.dataset.blankRow.split(':');
    const idx = Number(idxStr);
    if (!state.blindDraft) state.blindDraft = { zone: zName, mode: 'blank30', search: '', revealed: false, counts: {}, blankRowsByZone: {} };
    if (!state.blindDraft.blankRowsByZone) state.blindDraft.blankRowsByZone = {};
    if (!Array.isArray(state.blindDraft.blankRowsByZone[zName])) {
      state.blindDraft.blankRowsByZone[zName] = Array.from({ length: 30 }, () => ({ name: '', unit: '', qty: '' }));
    }
    state.blindDraft.blankRowsByZone[zName][idx][field] = e.target.value;
    if (field === 'name') {
      const m = state.items.find(i => !i.discontinued && i.name.trim().toLowerCase() === e.target.value.trim().toLowerCase());
      if (m && !state.blindDraft.blankRowsByZone[zName][idx].unit) {
        state.blindDraft.blankRowsByZone[zName][idx].unit = normStockUnit(m.unit);
      }
    }
    saveState();
    return;
  }
});

// Global Change Listener
document.addEventListener('change', (e) => {
  if (e.target.id === 'menu-print-ref-date') {
    showMenuPrintSuiteModal(state._menuPrintPeriod || 'weekly', e.target.value || localDateStr());
    return;
  }
  if (e.target.id === 'act-cat-filter') { state._actCat = e.target.value; render(); return; }
  if (e.target.id === 'rec-photo-file') {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 720;
        const ratio = img.width > maxW ? (maxW / img.width) : 1;
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * ratio);
        c.height = Math.round(img.height * ratio);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        const dataUrl = c.toDataURL('image/jpeg', 0.78);
        const urlInp = document.getElementById('rec-photo-url-inp');
        const prev = document.getElementById('rec-photo-preview');
        if (urlInp) urlInp.value = dataUrl;
        if (prev) { prev.src = dataUrl; prev.classList.remove('hidden'); }
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
    return;
  }
  if (e.target.id === 'po-edit-extra-sel') {
    const wrap = document.getElementById('po-edit-new-wrap');
    if (wrap) wrap.classList.toggle('hidden', e.target.value !== '__NEW__');
    return;
  }
  if (e.target.id === 'inp-restore-json') {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        if (!parsed || !Array.isArray(parsed.items)) {
          showToast('Invalid backup JSON file', 'error');
          return;
        }
        const next = Object.assign(getDefaultState(), parsed);
        next.items = next.items.map(normalizeInventoryItem);
        if (Array.isArray(next.recipes)) next.recipes = next.recipes.map(normalizeRecipe);
        next.cloudManaged = true;
        replaceState(next);
        stripLocalPins();
        ensureOwnerIntegrity();
        state.isLocked = false;
        setSessionUnlocked(true);
        logActivity('BACKUP RESTORED', `Restored backup (${state.items.length} items, ${state.recipes.length} recipes)`);
        closeModal();
        saveState();
        render();
        showToast('Backup restored & synced to Supabase!');
      } catch (err) {
        showToast('Could not read JSON backup file', 'error');
      }
    };
    reader.readAsText(file);
    return;
  }
  if (e.target && e.target.id === 'ann-repeat-select') {
    const wrap = document.getElementById('ann-repeat-days-wrap');
    if (wrap) wrap.classList.toggle('hidden', !['weekly', 'biweekly'].includes(e.target.value));
    return;
  }
  if (e.target.id === 'stock-loc') { state._stockLoc = e.target.value; render(); return; }
  if (e.target.id === 'order-hz') { state._orderHorizon = e.target.value; render(); return; }
  if (e.target.id === 'fc-whatif-meal') { state._fcMealFilter = e.target.value; render(); return; }
  if (e.target.id === 'fc-whatif-circ') { state._fcCircFilter = e.target.value; render(); return; }
  if (e.target.id === 'safety-ref-date') { state._safetyRefDate = e.target.value || localDateStr(); render(); return; }
  if (e.target.id === 'rep-month') { state.reportMonth = e.target.value; render(); return; }

  if (e.target.name === 'donItemId') {
    const row = e.target.closest('tr');
    const x = state.items.find(i => i.id === e.target.value);
    if (row && x) {
      const uInp = row.querySelector('[name="donUnit"]');
      if (uInp) uInp.value = normStockUnit(x.unit || 'cases');
    }
    return;
  }

  const itemField = e.target.dataset.itemField;
  if (itemField) {
    const [id, f] = itemField.split(':');
    const x = state.items.find(i => i.id === id);
    if (x) {
      if (f !== 'on_hand' && !isMgmtOrHigher()) { showToast('Only ADMIN or MANAGER can edit par, unit, price, or zone', 'warn'); render(); return; }
      snapUndo();
      if (f === 'cadence') { x.cadence = e.target.value; x.vendor = x.cadence === 'W' ? 'Marberger / Produce' : 'Jordan Banana'; }
      else if (f === 'location') { x.location = e.target.value; }
      else if (f === 'unit') {
        const nu = normStockUnit(e.target.value);
        x.unit = nu;
        x.pack_label = nu;
        (state.recipes || []).forEach(r => (r.ingredients || []).forEach(ing => { if (ing.inv_id === x.id) recomputeIngredientPer100(ing, r.base_servings); }));
      }
      else {
        const v = Math.max(0, parseFloat(e.target.value) || 0);
        if (f === 'on_hand' && v < x.on_hand) recordUsage(x, x.on_hand - v);
        if (f === 'par') { x.par_manual = true; x.par_learned = false; }
        x[f] = v;
      }
      saveState();
      render();
    }
    return;
  }

  if (e.target.dataset.menuRec) {
    if (!isMgmtOrHigher()) { showToast('Only ADMIN or MANAGER can change the menu schedule', 'warn'); render(); return; }
    const ds = e.target.dataset.menuRec;
    let mp = state.menuPlan.find(m => m.service_date === ds);
    const rec = state.recipes.find(r => r.id === e.target.value);
    if (!mp) { mp = { id: uid('mp'), service_date: ds, planned_portions: forecastWeekday(ds), status: 'PLANNED' }; state.menuPlan.push(mp); }
    mp.recipe_id = e.target.value;
    mp.custom_title = rec ? rec.name : '';
    saveState();
    render();
    return;
  }
  if (e.target.dataset.menuPlan) {
    if (!isMgmtOrHigher()) { showToast('Only ADMIN or MANAGER can change planned portions', 'warn'); render(); return; }
    const ds = e.target.dataset.menuPlan;
    let mp = state.menuPlan.find(m => m.service_date === ds);
    if (!mp) { mp = { id: uid('mp'), service_date: ds, recipe_id: '', status: 'PLANNED' }; state.menuPlan.push(mp); }
    mp.planned_portions = Math.max(0, parseInt(e.target.value, 10) || 0);
    saveState();
    return;
  }
  if (e.target.dataset.prepChk) {
    const [mpId, itemId] = e.target.dataset.prepChk.split(':');
    const mp = state.menuPlan.find(m => m.id === mpId);
    if (mp) { mp.prep_checked_items = mp.prep_checked_items || {}; mp.prep_checked_items[itemId] = e.target.checked; saveState(); }
    return;
  }
  if (e.target.dataset.recBase) {
    if (!isMgmtOrHigher()) { showToast('Only ADMIN or MANAGER can change recipe base servings', 'warn'); render(); return; }
    const r = state.recipes.find(x => x.id === e.target.dataset.recBase);
    if (r) {
      r.base_servings = Math.max(1, parseFloat(e.target.value) || 1);
      (r.ingredients || []).forEach(ing => recomputeIngredientPer100(ing, r.base_servings));
      saveState();
      render();
    }
    return;
  }
  if (e.target.dataset.recIng) {
    if (!isMgmtOrHigher()) { showToast('Only ADMIN or MANAGER can edit recipe ingredients', 'warn'); render(); return; }
    const [rid, idx, f] = e.target.dataset.recIng.split(':');
    const r = state.recipes.find(x => x.id === rid);
    if (r && r.ingredients[idx]) {
      const ing = r.ingredients[idx];
      if (f === 'qty' || f === 'stock_per_unit' || f === 'per100') ing[f] = parseFloat(e.target.value) || 0;
      else ing[f] = e.target.value;
      if (f !== 'per100') recomputeIngredientPer100(ing, r.base_servings);
      logActivity('RECIPE EDITED', `${r.name}: updated ${ing.name} (${f})`);
      saveState();
      render();
    }
    return;
  }

  // Safety Log Period, Blank Clipboard Print & Manual Past Entry
  const safPerBtn = e.target.closest('[data-safety-period]');
  if (safPerBtn) {
    state._safetyPeriod = safPerBtn.dataset.safetyPeriod;
    render();
    return;
  }
  if (e.target.closest('#btn-print-blank-safety')) {
    showBlankSafetySheetModal();
    return;
  }
  if (e.target.closest('#btn-enter-manual-safety')) {
    showManualSafetyEntryModal(state._safetyRefDate || localDateStr());
    return;
  }

  if (e.target.dataset.tempIdx !== undefined) {
    const today = localDateStr();
    const log = state.safetyLogs[today] = state.safetyLogs[today] || { temps: {}, cleaning: {} };
    log.temps[e.target.dataset.tempIdx] = e.target.value === '' ? null : parseFloat(e.target.value);
    log.logged_by = getActiveUser().name;
    logActivity('SAFETY TEMP', `${TEMP_CHECKS[e.target.dataset.tempIdx]?.[0] || 'Temp'}: ${e.target.value || 'cleared'}°F`);
    saveState();
    render();
    return;
  }
  if (e.target.dataset.cleanIdx !== undefined) {
    const today = localDateStr();
    const log = state.safetyLogs[today] = state.safetyLogs[today] || { temps: {}, cleaning: {} };
    log.cleaning[e.target.dataset.cleanIdx] = e.target.checked;
    logActivity('CLEANING LOG', `${CLEANING_TASKS[e.target.dataset.cleanIdx] || 'Task'}: ${e.target.checked ? 'Done' : 'Unchecked'}`);
    saveState();
    render();
    return;
  }
  if (e.target.dataset.chkId) {
    const c = state.checklists.find(x => x.id === e.target.dataset.chkId);
    if (c) {
      c.done = e.target.checked;
      c.done_by = c.done ? getActiveUser().name : '';
      c.done_at = c.done ? nowStamp() : '';
      if (c.done) c.priority_carryover = false;
      logActivity('CHECKLIST', c.title);
      saveState();
      render();
    }
    return;
  }
});

// Global Form Submit Listener
document.addEventListener('submit', (e) => {
  e.preventDefault();
  if (state.isLocked && e.target.id !== 'form-unlock') return;
  const fd = new FormData(e.target);

  if (e.target.id === 'form-unlock' || e.target.id === 'form-switch-user') {
    const u = state.users.find(x => x.id === fd.get('userId') && x.active !== false);
    const pin = String(fd.get('pin') || '');
    const errEl = document.getElementById(e.target.id === 'form-unlock' ? 'unlock-err' : 'sw-err');
    const showErr = (msg) => { if (errEl) { errEl.textContent = msg; errEl.classList.remove('hidden'); } };
    const finishLogin = () => {
      state.activeUserId = u.id;
      state.isLocked = false;
      setSessionUnlocked(true);
      trainingStep = 0;
      logActivity('LOGIN', `${u.name} signed in`);
      saveState();
      closeModal();
      render();
      onUserSignedIn();
    };
    if (!u) return;
    if (sbClient) {
      rpcLogin(u.id, pin).then(async res => {
        if (!res || !res.ok) {
          if (res && (res.error === 'bad_pin' || res.error === 'locked')) { logActivity('LOGIN FAILED', `${res.error === 'locked' ? 'Locked-out' : 'Incorrect'} PIN attempt for ${u.name}`); saveState(); forgetOfflinePin(u.id); }
          if ((!res || res.error === 'network') && offlineSignInAvailable()) {
            // No connection: the app can sign in someone who signed in online on this device in the last 30 days.
            const off = await verifyOfflinePin(u.id, pin);
            if (off.ok) {
              if (off.role) u.role = normalizeRole(off.role);
              logActivity('LOGIN', `${u.name} signed in offline on this device`);
              finishLogin();
              showToast('Signed in offline. Changes will sync when the connection is back.', 'warn');
              return;
            }
            const offMsg = {
              none: 'No connection. Offline sign-in works only after you have signed in online on this device.',
              expired: 'No connection, and your offline sign-in has expired (30 days). Connect to the internet to sign in.',
              bad_pin: 'Incorrect PIN.',
              too_many: 'Too many incorrect PINs. Connect to the internet to sign in.'
            }[off.error];
            if (off.error === 'bad_pin' || off.error === 'too_many') { logActivity('LOGIN FAILED', `Incorrect offline PIN attempt for ${u.name}`); saveState(); }
            showErr(offMsg || pinErrorText(res));
            return;
          }
          showErr(pinErrorText(res));
          return;
        }
        setSessionPin(pin); if (typeof initSupabase === "function") initSupabase();
        u.must_change_pin = !!res.must_change_pin;
        if (res.role) u.role = normalizeRole(res.role);
        if (!u.must_change_pin) rememberOfflinePin(u.id, pin, u.role); else forgetOfflinePin(u.id);
        finishLogin();
      });
      return;
    }
    if (!verifyPin(u, pin)) {
      logActivity('LOGIN FAILED', `Incorrect PIN attempt for ${u.name}`); saveState();
      showErr('Incorrect PIN.');
      return;
    }
    finishLogin();
    return;
  }

  if (e.target.id === 'form-force-pin') {
    const p1 = String(fd.get('newPin') || '').trim();
    const p2 = String(fd.get('confirmPin') || '').trim();
    const err = document.getElementById('force-pin-err');
    if (p1.length < 6 || WEAK_PINS.includes(p1)) { err.textContent = 'Choose a stronger 6+ character PIN.'; err.classList.remove('hidden'); return; }
    if (p1 !== p2) { err.textContent = 'PINs do not match.'; err.classList.remove('hidden'); return; }
    const u = getActiveUser();
    if (sbClient) {
      if (!sessionPin) { requireRelogin(); return; }
      rpcSetPin(u.id, sessionPin, u.id, p1, false).then(res => {
        if (!res || !res.ok) { err.textContent = pinErrorText(res); err.classList.remove('hidden'); return; }
        rememberOfflinePin(u.id, p1, u.role);
        setSessionPin(p1);
        u.must_change_pin = false;
        saveState();
        checkMandatoryModals();
        showToast('Personal PIN saved');
      });
      return;
    }
    u.pin_salt = newSalt();
    u.pin_hash = hashPin(p1, u.pin_salt);
    u.must_change_pin = false;
    saveState();
    checkMandatoryModals();
    showToast('Personal PIN saved');
    return;
  }

  if (e.target.classList && e.target.classList.contains('form-reconcile-po')) {
    const po = (state.purchaseOrders || []).find(p => p.id === e.target.dataset.poId);
    if (po && po.status === 'requested') {
      showToast('This PO must be approved and placed by Management before it can be reconciled.', 'warn');
      return;
    }
    if (po && ['ordered', 'approved', 'APPROVED_ORDERED'].includes(po.status)) {
      const lines = po.lines || [];
      for (let idx = 0; idx < lines.length; idx++) {
        const ln = lines[idx];
        if (Number(ln.qty || 0) <= 0) continue;
        const rawVal = String(fd.get('rec_idx_' + idx) ?? '').trim();
        const numVal = parseFloat(rawVal);
        if (rawVal === '' || isNaN(numVal) || numVal < 0) {
          showToast(`Enter the actual received quantity for ${ln.name} (enter 0 if shorted)`, 'warn');
          const badInp = e.target.querySelector(`[name="rec_idx_${idx}"]`);
          if (badInp) badInp.focus();
          return;
        }
      }
      const uName = getActiveUser().name;
      const todayStr = localDateStr();
      const poNum = String(fd.get('recPoNum') || '').trim();
      if (poNum) po.po_number = poNum;
      const invNum = String(fd.get('recInvNum') || '').trim();
      if (invNum) po.vendor_conf = invNum;
      let added = 0;
      let invTotal = 0;
      lines.forEach((ln, idx) => {
        if (Number(ln.qty || 0) <= 0) return;
        const actualOrderUnits = Math.max(0, Math.round((parseFloat(fd.get('rec_idx_' + idx)) || 0) * 100) / 100);
        ln.received = actualOrderUnits;
        const editedRateEl = e.target.querySelector(`[name="rec_price_${idx}"]`);
        if (editedRateEl && isMgmtOrHigher(getActiveUser())) {
          const newRate = Number(editedRateEl.value || 0);
          if (!isNaN(newRate) && newRate >= 0) ln.unit_price = newRate;
        }
        invTotal += actualOrderUnits * Number(ln.unit_price || 0);
        if (ln.isFee || actualOrderUnits <= 0) return;
        const packMult = Number(ln.packQty || 1);
        const stockGain = Math.round((actualOrderUnits * packMult) * 100) / 100;
        const x = (ln.item_id && state.items.find(i => i.id === ln.item_id))
          || state.items.find(i => !i.discontinued && (i.name.toLowerCase() === String(ln.name || '').toLowerCase() || (ln.sku && i.sku === ln.sku)));
        if (!x) return;
        x.on_hand = Math.round((Number(x.on_hand || 0) + stockGain) * 100) / 100;
        if (ln.sku && ln.sku !== 'STK') x.sku = ln.sku;
        if (Number(ln.unit_price || 0) > 0) {
          x.unit_price = Math.round((Number(ln.unit_price) / packMult) * 10000) / 10000;
        }
        state.transactions.unshift({
          id: uid('tx'), tx_date: todayStr, tx_type: 'RECEIVE', item_id: x.id, item_name: x.name,
          unit: x.unit, qty: stockGain,
          source: `PO ${po.po_number}${po.vendor_conf ? ' / Inv ' + po.vendor_conf : ''} (${po.vendor} · ${actualOrderUnits} ${ln.unit})`,
          exp_date: '', cleared: false, staff_name: uName
        });
        added++;
      });
      po.status = 'closed';
      po.received_by = uName;
      po.verified_total = Math.round(invTotal * 100) / 100;
      logActivity('PO RECEIVED', `${po.po_number}${po.vendor_conf ? ' / Inv ' + po.vendor_conf : ''} ($${po.verified_total.toFixed(2)} · ${added} items checked in)`);
      saveState();
      render();
      showToast(isMgmtOrHigher(getActiveUser()) ? `Reconciled ${po.po_number} (${po.verified_total.toFixed(2)}): added ${added} item(s) to Living Stock!` : `Reconciled ${po.po_number}: added ${added} item(s) to Living Stock!`);
    }
    return;
  }

  if (e.target.id === 'form-log-donation') {
    if (!isStaffOrHigher()) { showToast('Only Staff or Management can log donations', 'warn'); return; }
    const donorName = String(fd.get('donorName') || '').trim();
    const donorOrg = String(fd.get('donorOrg') || '').trim();
    const donationDate = String(fd.get('donationDate') || localDateStr());
    const donorContact = String(fd.get('donorContact') || '').trim();
    const donorAddress = String(fd.get('donorAddress') || '').trim();
    const notes = String(fd.get('notes') || '').trim();
    const ids = fd.getAll('donItemId');
    const customNames = fd.getAll('donCustomName');
    const qtys = fd.getAll('donQty');
    const units = fd.getAll('donUnit');
    const donItems = [];
    const uName = getActiveUser().name;

    ids.forEach((itemId, idx) => {
      const q = parseFloat(qtys[idx]) || 0;
      if (q <= 0) return;
      const inv = itemId ? state.items.find(i => i.id === itemId) : null;
      const cName = cleanItemName(customNames[idx] || '');
      const name = inv ? inv.name : cName;
      if (!name) return;
      const unit = inv ? normStockUnit(inv.unit) : normStockUnit(units[idx] || 'cases');
      if (inv) {
        inv.on_hand = Math.round((inv.on_hand + q) * 100) / 100;
        state.transactions.unshift({
          id: uid('tx'), tx_date: donationDate, tx_type: 'RECEIVE', item_id: inv.id, item_name: inv.name,
          unit: inv.unit, qty: q, source: `Donation — ${donorName}${donorOrg ? ' (' + donorOrg + ')' : ''}`,
          exp_date: '', cleared: false, staff_name: uName
        });
      }
      donItems.push({ item_id: inv ? inv.id : '', name, qty: q, unit, condition: 'Good / Unopened' });
    });

    if (!donorName || !donItems.length) {
      showToast('Enter donor name and at least one donated item with qty > 0', 'warn');
      return;
    }

    state.donations = state.donations || [];
    const recNum = 'DON-' + donationDate.replace(/-/g, '') + '-' + String(state.donations.length + 101);
    const donRecord = {
      id: uid('don'),
      receipt_number: recNum,
      donor_name: donorName,
      donor_org: donorOrg,
      donor_contact: donorContact,
      donor_address: donorAddress,
      donation_date: donationDate,
      notes,
      received_by: uName,
      items: donItems
    };
    state.donations.unshift(donRecord);
    logActivity('DONATION', `${recNum} from ${donorName} (${donItems.length} item(s))`);
    saveState();
    render();
    showToast(`Logged donation ${recNum} & updated Living Stock!`);
    showDonationTaxReceiptModal(donRecord.id);
    return;
  }

  if (e.target.id === 'form-add-item') {
    if (!isStaffOrHigher()) { showToast('Only Staff or Management can add items', 'warn'); return; }
    const loc = String(fd.get('location') || LOCATIONS[0]);
    const prefix = /freezer/i.test(loc) ? 'FRZ' : /cooler/i.test(loc) ? 'CLR' : /kitchen dry/i.test(loc) ? 'KDG' : 'STK';
    const uClean = normStockUnit(fd.get('unit') || 'cases');
    const item = normalizeInventoryItem({
      id: uid('item'), sku: prefix + '-' + String(state.items.length + 101), name: cleanItemName(fd.get('name')),
      location: loc, category: 'General', unit: uClean,
      pack_label: uClean, units_per_pack: 1,
      on_hand: parseFloat(fd.get('onHand')) || 0, par: parseFloat(fd.get('par')) || 1,
      par_manual: false, par_learned: false, cadence: fd.get('cadence'),
      vendor: fd.get('cadence') === 'W' ? 'Marberger / Produce' : 'Jordan Banana',
      unit_price: null, usage_log: [], discontinued: false
    });
    state.items.push(item);
    logActivity('ADD ITEM', `${item.name} (${loc}, ${item.unit})`);
    saveState();
    closeModal();
    render();
    showToast(`Added ${item.name}`);
    return;
  }

  if (e.target.id === 'form-edit-item') {
    if (!isMgmtOrHigher()) { showToast('Only ADMIN or MANAGER can edit item details', 'warn'); return; }
    const x = state.items.find(i => i.id === fd.get('itemId'));
    if (x) {
      snapUndo();
      x.name = cleanItemName(fd.get('name')) || x.name;
      x.sku = String(fd.get('sku') || '').trim().toUpperCase() || x.sku;
      x.location = String(fd.get('location') || x.location);
      x.unit = normStockUnit(fd.get('unit') || x.unit);
      x.pack_label = x.unit;
      x.cadence = fd.get('cadence') === 'W' ? 'W' : 'M';
      x.vendor = x.cadence === 'W' ? 'Marberger / Produce' : 'Jordan Banana';
      x.on_hand = Math.max(0, parseFloat(fd.get('onHand')) || 0);
      x.par = Math.max(0, parseFloat(fd.get('par')) || 0);
      x.par_manual = true;
      x.par_learned = false;
      const up = parseFloat(fd.get('unitPrice'));
      x.unit_price = isNaN(up) || up <= 0 ? null : up;
      (state.recipes || []).forEach(r => (r.ingredients || []).forEach(ing => { if (ing.inv_id === x.id) recomputeIngredientPer100(ing, r.base_servings); }));
      logActivity('EDIT ITEM', `Updated ${x.name} (${x.sku})`);
      closeModal();
      saveState();
      render();
      showToast(`Updated ${x.name}`);
    }
    return;
  }

  if (e.target.id === 'form-bulk-add-stock') {
    if (!isMgmtOrHigher()) { showToast('Only ADMIN or MANAGER can bulk-add stock', 'warn'); return; }
    const lines = String(fd.get('bulkItemsRaw') || '').split(/\r?\n+/).map(s => s.trim()).filter(Boolean);
    let added = 0;
    lines.forEach(ln => {
      const parts = ln.split(',').map(s => s.trim());
      if (!parts[0]) return;
      const loc = LOCATIONS.find(l => l.toLowerCase() === (parts[1] || '').toLowerCase()) || 'Stockroom';
      const unit = normStockUnit(parts[2] || 'cases');
      const onHand = Math.max(0, parseFloat(parts[3]) || 0);
      const par = Math.max(0, parseFloat(parts[4]) || 1);
      const cad = /^w/i.test(parts[5] || '') ? 'W' : 'M';
      const prefix = /freezer/i.test(loc) ? 'FRZ' : /cooler/i.test(loc) ? 'CLR' : /kitchen dry/i.test(loc) ? 'KDG' : 'STK';
      state.items.push(normalizeInventoryItem({
        id: uid('item'), sku: prefix + '-' + String(state.items.length + 101), name: cleanItemName(parts[0]),
        location: loc, category: cad === 'W' ? 'Dairy / Refrigerated' : 'General',
        unit, pack_label: unit, units_per_pack: 1, on_hand: onHand, par,
        par_manual: false, par_learned: false, cadence: cad,
        vendor: cad === 'W' ? 'Marberger / Produce' : 'Jordan Banana',
        unit_price: null, usage_log: [], discontinued: false
      }));
      added++;
    });
    logActivity('BULK ADD STOCK', `Added ${added} inventory item(s)`);
    closeModal();
    saveState();
    render();
    showToast(`Added ${added} new stock item(s)!`);
    return;
  }

  if (e.target.id === 'form-bulk-edit-stock') {
    if (!isMgmtOrHigher()) { showToast('Only ADMIN or MANAGER can bulk-edit stock', 'warn'); return; }
    snapUndo();
    const delIds = [];
    let updated = 0;
    state.items.forEach(x => {
      if (fd.get('del_' + x.id)) {
        delIds.push(x.id);
        return;
      }
      const nName = cleanItemName(fd.get('name_' + x.id) || '');
      if (nName) x.name = nName;
      const nLoc = String(fd.get('loc_' + x.id) || '').trim();
      if (nLoc) x.location = nLoc;
      const nUnit = normStockUnit(fd.get('unit_' + x.id) || x.unit);
      if (nUnit) { x.unit = nUnit; x.pack_label = nUnit; }
      const nHand = parseFloat(fd.get('hand_' + x.id));
      if (!isNaN(nHand) && nHand >= 0) x.on_hand = nHand;
      const nPar = parseFloat(fd.get('par_' + x.id));
      if (!isNaN(nPar) && nPar >= 0 && nPar !== x.par) { x.par = nPar; x.par_manual = true; x.par_learned = false; }
      const nCad = fd.get('cad_' + x.id) === 'W' ? 'W' : 'M';
      x.cadence = nCad;
      x.vendor = nCad === 'W' ? 'Marberger / Produce' : 'Jordan Banana';
      updated++;
    });
    if (delIds.length) {
      state.items = state.items.filter(x => !delIds.includes(x.id));
      if (sbClient) sbClient.from('kms_inventory_items').delete().in('id', delIds).then(() => {});
    }
    (state.recipes || []).forEach(r => (r.ingredients || []).forEach(ing => recomputeIngredientPer100(ing, r.base_servings)));
    logActivity('BULK EDIT STOCK', `Updated ${updated}, deleted ${delIds.length} stock item(s)`);
    closeModal();
    saveState();
    render();
    showToast(`Saved ${updated} item(s)${delIds.length ? `, deleted ${delIds.length}` : ''}!`);
    return;
  }

  if (e.target.id === 'form-add-checklist') {
    if (!isMgmtOrHigher()) { showToast('Only ADMIN or MANAGER can add checklist tasks', 'warn'); return; }
    const title = String(fd.get('title') || '').trim();
    if (!title) return;
    state.checklists.push({
      id: uid('chk'),
      freq: state.checklistFreq || 'daily',
      category: String(fd.get('category') || 'Food Safety / Cleaning'),
      title,
      done: false,
      done_by: '',
      done_at: '',
      priority_carryover: false
    });
    logActivity('CHECKLIST ADDED', `Added "${title}" (${state.checklistFreq || 'daily'})`);
    saveState();
    render();
    showToast('Added checklist task');
    return;
  }

  if (e.target.id === 'form-edit-checklist') {
    if (!isMgmtOrHigher()) { showToast('Only ADMIN or MANAGER can edit checklist tasks', 'warn'); return; }
    const c = state.checklists.find(x => x.id === fd.get('chkId'));
    if (c) {
      c.title = String(fd.get('title') || '').trim() || c.title;
      c.freq = String(fd.get('freq') || c.freq);
      c.category = String(fd.get('category') || '').trim() || c.category;
      logActivity('CHECKLIST EDITED', c.title);
      closeModal();
      saveState();
      render();
      showToast('Updated checklist task');
    }
    return;
  }

  if (e.target.classList && e.target.classList.contains('form-create-po')) {
    const cad = e.target.dataset.cad;
    const lines = [];
    state.items.filter(x => !x.discontinued && x.cadence === cad).forEach(x => {
      if (!fd.get('inc_' + x.id)) return;
      const q = Math.ceil(parseFloat(fd.get('qty_' + x.id)) || 0);
      if (q <= 0) return;
      lines.push({ item_id: x.id, name: x.name, unit: x.unit, qty: q, received: 0, price: x.unit_price || 0 });
    });
    if (!lines.length) { showToast('Check at least one item with qty > 0 to request a PO', 'warn'); return; }
    const po = {
      id: uid('po'),
      po_number: String(fd.get('customPoNum') || '').trim() || ((cad === 'W' ? 'MAR-' : 'JB-') + localDateStr().replace(/-/g, '') + '-' + ((state.purchaseOrders || []).length + 1)),
      vendor_conf: String(fd.get('customInvNum') || '').trim(),
      vendor: cad === 'W' ? 'Marberger / Produce' : 'Jordan Banana',
      cadence: cad,
      status: 'requested',
      requested_by: getActiveUser().name,
      requested_date: localDateStr(),
      lines
    };
    state.purchaseOrders.unshift(po);
    if (state.manualPoExtra) delete state.manualPoExtra[cad];
    logActivity('PO REQUESTED', `${po.po_number} (${lines.length} items)`);
    saveState();
    render();
    const poSummary = `${po.po_number} (${po.vendor}): ` + lines.map(l => `${l.qty} ${l.unit} ${l.name}`).join(', ');
    const u = getActiveUser();
    const mgrs = (state.users || []).filter(x => x.active !== false && isMgmtOrHigher(x));
    state.messages.push({
      id: uid('msg'), sender_id: u.id, sender_name: u.name, sender_role: u.role,
      recipient_id: 'ALL', recipient_name: 'Everyone', priority: 'urgent',
      body: `PO Submitted for Approval — ${poSummary}`,
      created_at_ms: Date.now(), timestamp_label: nowStamp()
    });
    saveState();
    render();
    sendBackgroundAlert(mgrs, `PO Approval Needed: ${po.po_number}`, `Please review and approve ${poSummary}`).then(sent => {
      if (sent) showToast('Auto-sent background Email alert to Management!');
    });
    const poLinks = buildNotifyLinks(mgrs, `PO Approval Needed: ${po.po_number}`, `Please review and approve ${poSummary}`);
    openModal(`PO Submitted — Notify Management`, `
      <div class="space-y-3 text-xs">
        <p><strong>${esc(po.po_number)}</strong> has been submitted for approval and posted to Kitchen Alerts.</p>
        <div class="p-2.5 rounded bg-black/5">${esc(poSummary)}</div>
        <div class="flex flex-wrap gap-2">
          <a href="${poLinks.mailHref}" class="kms-btn-navy flex-1 py-2 text-center font-semibold">Email Management</a>
          <button type="button" data-close-modal="1" class="kms-btn-alt px-4 py-2 font-semibold">Done</button>
        </div>
      </div>
    `);
    return;
  }

  if (e.target.id === 'form-edit-po') {
    const po = (state.purchaseOrders || []).find(p => p.id === fd.get('poId'));
    if (po) {
      if (!isStaffOrHigher()) {
        showToast('Staff or Management access required to edit PO requests', 'warn');
        return;
      }
      if (!isMgmtOrHigher() && po.status !== 'requested') {
        showToast('Only Management can modify approved or ordered POs', 'warn');
        return;
      }
      const nextLines = [];
      (po.lines || []).forEach((l, lIdx) => {
        if (l.isFee) { nextLines.push({ ...l }); return; }
        const q = Math.round((parseFloat(fd.get('line_idx_' + lIdx)) || 0) * 100) / 100;
        if (!isNaN(q) && q > 0) nextLines.push({ ...l, qty: q });
      });
      const exId = fd.get('extraItemId');
      const exQ = Math.ceil(parseFloat(fd.get('extraQty')) || 0);
      if (exId === '__NEW__') {
        const newName = cleanItemName(fd.get('newItemName') || '');
        const newUnit = normStockUnit(fd.get('newItemUnit') || 'cases');
        const newLoc = String(fd.get('newItemLoc') || LOCATIONS[0]);
        const newPar = Math.round((parseFloat(fd.get('newItemPar')) || 1) * 100) / 100;
        if (!newName) { showToast('Enter a name for the new item', 'warn'); return; }
        if (exQ <= 0) { showToast('Enter at least 1 case for the new item', 'warn'); return; }
        if (fd.get('addToCatalog')) {
          const prefix = /freezer/i.test(newLoc) ? 'FRZ' : /cooler/i.test(newLoc) ? 'CLR' : /kitchen dry/i.test(newLoc) ? 'KDG' : 'STK';
          const sku = prefix + '-' + (100 + state.items.length + 1);
          const newItem = normalizeInventoryItem({
            id: uid('itm'), sku, name: newName, location: newLoc, category: 'General',
            unit: newUnit, pack_label: newUnit, units_per_pack: 1,
            on_hand: 0, par: newPar, par_manual: true, par_learned: false,
            cadence: po.cadence || 'M', vendor: po.vendor || '', unit_price: null,
            usage_log: [], discontinued: false
          });
          state.items.push(newItem);
          logActivity('ADD ITEM', `Added ${newItem.name} (${newItem.sku}) via PO ${po.po_number}`);
          nextLines.push({ item_id: newItem.id, name: newItem.name, unit: newItem.unit, qty: exQ, received: 0, price: 0 });
        } else {
          nextLines.push({ item_id: uid('custom'), name: newName, unit: newUnit, qty: exQ, received: 0, price: 0 });
        }
      } else if (exId && exQ > 0) {
        const item = state.items.find(i => i.id === exId);
        if (item) {
          const exist = nextLines.find(l => l.item_id === exId);
          if (exist) exist.qty += exQ;
          else {
            const meta = getCatalogMetaForItem(item);
            nextLines.push({
              item_id: item.id, sku: meta.sku, category: meta.cat, name: item.name,
              unit: meta.orderUnit, qty: exQ, received: 0,
              unit_price: meta.casePrice || meta.unitPrice,
              isWholesaleEst: !!meta.isWholesaleEst,
              packQty: meta.packQty, baseUnit: meta.baseUnit
            });
          }
        }
      }
      if (!nextLines.length) { showToast('PO must have at least 1 item', 'warn'); return; }
      const newPoNum = String(fd.get('poNumber') || '').trim();
      const newConf = String(fd.get('vendorConf') || '').trim();
      const newEta = String(fd.get('expectedArrival') || '').trim();
      if (newPoNum) po.po_number = newPoNum;
      po.vendor_conf = newConf;
      po.expected_arrival = newEta;
      po.lines = nextLines;
      logActivity('PO UPDATED', `${po.po_number}${po.vendor_conf ? ' / Inv ' + po.vendor_conf : ''} (${nextLines.length} items)`);
      saveState();
      closeModal();
      render();
      showToast(`Updated ${po.po_number}`);
    }
    return;
  }

  if (e.target.id === 'form-bulk-menu-paste') {
    if (!isMgmtOrHigher()) { showToast('Only ADMIN or MANAGER can bulk-import menus', 'warn'); return; }
    const lines = String(fd.get('bulkMenuRaw') || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    let count = 0;
    lines.forEach(ln => {
      const parts = ln.split(/,|\t/).map(s => s.trim());
      if (parts.length < 2) return;
      const ds = parseFlexibleDate(parts[0]);
      if (!ds) return;
      const title = cleanItemName(parts[1]);
      if (!title) return;
      const isClosed = /closed|holiday/i.test(title) && (parts[2] === '0' || !parts[2]);
      const matchRec = state.recipes.find(r => r.name.toLowerCase() === title.toLowerCase() || r.name.toLowerCase().includes(title.toLowerCase()));
      const plan = parts[2] !== undefined && parts[2] !== '' ? Math.max(0, parseInt(parts[2], 10) || 0) : (isClosed ? 0 : forecastWeekday(ds));
      const hasSrv = parts[3] !== undefined && parts[3] !== '' && !isNaN(parseInt(parts[3], 10));
      const srv = hasSrv ? Math.max(0, parseInt(parts[3], 10)) : null;
      const note = parts.slice(4).join(', ');

      let mp = state.menuPlan.find(m => m.service_date === ds);
      if (!mp) {
        mp = { id: uid('mp'), service_date: ds, status: 'PLANNED', circumstance: 'Normal Day', note: '', logged_by: '' };
        state.menuPlan.push(mp);
      }
      mp.recipe_id = matchRec ? matchRec.id : '';
      mp.custom_title = matchRec ? matchRec.name : title;
      mp.planned_portions = plan;
      if (isClosed) {
        mp.status = 'CLOSED';
        mp.circumstance = 'Closed / Federal Holiday';
        mp.served_portions = 0;
      } else if (hasSrv) {
        mp.served_portions = srv;
        mp.status = 'SERVED';
      } else {
        mp.status = 'PLANNED';
      }
      if (note) mp.note = note;
      count++;
    });
    logActivity('BULK MENU PASTE', `Imported ${count} past/future menu day(s)`);
    saveState();
    closeModal();
    render();
    showToast(`Imported ${count} past/future menu day(s)!`);
    return;
  }

  if (e.target.id === 'form-bulk-menu-grid') {
    if (!isMgmtOrHigher()) { showToast('Only ADMIN or MANAGER can bulk-edit menus', 'warn'); return; }
    const start = String(fd.get('rangeStart') || '');
    const end = String(fd.get('rangeEnd') || '');
    const dates = allMonTueWedFriBetween(start, end);
    let updated = 0;
    dates.forEach(ds => {
      const recId = String(fd.get('rec_' + ds) || '').trim();
      const titleRaw = cleanItemName(fd.get('title_' + ds) || '');
      const plan = Math.max(0, parseInt(fd.get('plan_' + ds), 10) || 0);
      const srvRaw = String(fd.get('srv_' + ds) ?? '').trim();
      const hasSrv = srvRaw !== '' && !isNaN(parseInt(srvRaw, 10));
      const srv = hasSrv ? Math.max(0, parseInt(srvRaw, 10)) : null;
      const rec = recId ? state.recipes.find(r => r.id === recId) : null;
      const finalTitle = titleRaw || (rec ? rec.name : '');
      let mp = state.menuPlan.find(m => m.service_date === ds);
      if (!finalTitle && !recId && !hasSrv) {
        if (mp) { mp.recipe_id = ''; mp.custom_title = ''; mp.status = 'PLANNED'; mp.served_portions = null; }
        return;
      }
      if (!mp) {
        mp = { id: uid('mp'), service_date: ds, status: 'PLANNED', circumstance: 'Normal Day', note: '', logged_by: '' };
        state.menuPlan.push(mp);
      }
      mp.recipe_id = recId;
      mp.custom_title = finalTitle;
      mp.planned_portions = plan;
      if (/closed|holiday/i.test(finalTitle) && plan === 0) {
        mp.status = 'CLOSED';
        mp.circumstance = 'Closed / Federal Holiday';
        mp.served_portions = 0;
      } else if (hasSrv) {
        mp.served_portions = srv;
        mp.status = 'SERVED';
      } else {
        mp.status = 'PLANNED';
        mp.served_portions = null;
      }
      updated++;
    });
    logActivity('BULK MENU SAVE', `Updated ${updated} service day(s) (${start} to ${end})`);
    saveState();
    closeModal();
    render();
    showToast(`Saved ${updated} past & future menu day(s)!`);
    return;
  }

  if (e.target.id === 'form-bulk-menu') {
    if (!isMgmtOrHigher()) { showToast('Only ADMIN or MANAGER can bulk-schedule menus', 'warn'); return; }
    const rid = fd.get('recipeId');
    const rec = state.recipes.find(r => r.id === rid);
    const nDays = parseInt(fd.get('days'), 10) || 7;
    let count = 0;
    serviceDaysBetween(localDateStr(), addDays(localDateStr(), nDays)).forEach(ds => {
      if (state.menuPlan.some(m => m.service_date === ds && m.recipe_id)) return;
      state.menuPlan.push({
        id: uid('mp'), service_date: ds, recipe_id: rid, custom_title: rec ? rec.name : 'Meal',
        menu_type: 'RECIPE', planned_portions: forecastWeekday(ds), status: 'PLANNED'
      });
      count++;
    });
    saveState();
    render();
    showToast(`Scheduled ${count} empty service day(s)`);
    return;
  }

  if (e.target.id === 'form-suggest-recipe') {
    let title = String(fd.get('title') || '').trim();
    let raw = String(fd.get('raw') || '').trim();
    let serv = Number(fd.get('servings')) || 65;
    let photoUrl = String(fd.get('photoUrl') || '').trim();
    const sourceUrl = String(fd.get('url') || '').trim();
    const targetDate = String(fd.get('targetDate') || '').trim();

    const finalizeSuggestion = (finalTitle, finalServ, finalRaw, finalPhoto) => {
      const parsedRec = parsePastedRecipe(finalTitle + '\nServings: ' + finalServ + '\n' + finalRaw);
      parsedRec.name = finalTitle;
      parsedRec.base_servings = finalServ;
      if (finalPhoto) parsedRec.photo_url = finalPhoto;
      state.recipeSuggestions = state.recipeSuggestions || [];
      state.recipeSuggestions.unshift({
        id: uid('rsug'),
        title: finalTitle,
        servings: finalServ,
        target_date: targetDate,
        raw: finalRaw,
        source_url: sourceUrl,
        parsed_recipe: parsedRec,
        suggested_by: getActiveUser().name,
        status: 'PENDING',
        created_at: localDateStr()
      });
      const mgrs = (state.users || []).filter(u => u.active !== false && ['ADMIN', 'MANAGER'].includes(normalizeRole(u.role)));
      const summary = `${finalTitle} (Base ${finalServ}${targetDate ? ', target ' + targetDate : ''}, ${(parsedRec.ingredients || []).length} ingredients) suggested by ${getActiveUser().name}`;
      state.messages = state.messages || [];
      state.messages.push({
        id: uid('msg'), sender_id: getActiveUser().id, sender_name: getActiveUser().name, sender_role: getActiveUser().role,
        recipient_id: 'ALL', recipient_name: 'Everyone', priority: 'urgent',
        body: `Recipe Suggestion for Approval — ${summary}`,
        created_at_ms: Date.now(), timestamp_label: nowStamp()
      });
      logActivity('RECIPE SUGGESTED', `Suggested "${finalTitle}"`);
      saveState();
      render();
      sendBackgroundAlert(mgrs, `Recipe Approval Needed: ${finalTitle}`, `Please review and approve ${summary} in Kitchen & Menu → Recipes.`).then(sent => {
        if (sent) showToast('Auto-sent background Email alert to Management!');
      });
      const links = buildNotifyLinks(mgrs, `Recipe Approval Needed: ${finalTitle}`, `Please review and approve ${summary} in Kitchen & Menu → Recipes.`);
      openModal('Recipe Suggestion Submitted — Notify Management', `
        <div class="space-y-3 text-xs">
          <p><strong>${esc(finalTitle)}</strong> has been formatted and sent to Management for approval.</p>
          <div class="p-2.5 rounded bg-black/5">${esc(summary)}</div>
          <div class="flex flex-wrap gap-2">
            <a href="${links.mailHref}" class="kms-btn-navy flex-1 py-2 text-center font-semibold">Email Management</a>
            <button type="button" data-close-modal="1" class="kms-btn-alt px-4 py-2 font-semibold">Done</button>
          </div>
        </div>
      `);
    };

    if (sourceUrl && !raw) {
      const btn = document.getElementById('btn-submit-sug');
      if (btn) { btn.disabled = true; btn.textContent = 'Fetching & Submitting...'; }
      invokeScrapeRecipe({ url: sourceUrl }).then(data => {
        if (!data || !data.ok || !data.recipe) throw new Error((data && data.error) || 'Could not fetch URL');
        const rec = data.recipe;
        const lines = ['Ingredients:', ...(rec.ingredients || [])];
        if (rec.steps && rec.steps.length) lines.push('', 'Directions:', ...rec.steps.map((st, idx) => `${idx + 1}. ${st}`));
        finalizeSuggestion(title || rec.name || 'Suggested Recipe', Number(rec.base_servings) || serv, lines.join('\n'), photoUrl || rec.image || '');
      }).catch(err => {
        showToast(String(err.message || err), 'warn');
      }).finally(() => {
        if (btn) { btn.disabled = false; btn.textContent = 'Submit & Notify Management'; }
      });
      return;
    }

    if (!title || !raw) { showToast('Enter a recipe URL or title + ingredients/directions', 'warn'); return; }
    finalizeSuggestion(title, serv, raw, photoUrl);
    return;
  }

  if (e.target.id === 'form-search-web-recipes') {
    const q = String(fd.get('q') || '').trim();
    if (!q) return;
    state._webRecQuery = q;
    const btn = document.getElementById('btn-search-web-rec');
    if (btn) { btn.disabled = true; btn.textContent = 'Searching...'; }
    invokeScrapeRecipe({ query: q }).then(data => {
      if (!data || !data.ok || !Array.isArray(data.results)) throw new Error('fallback');
      state._webRecResults = data.results;
      render();
    }).catch(() => {
      Promise.allSettled([
        fetch('https://www.themealdb.com/api/json/v1/1/search.php?s=' + encodeURIComponent(q)).then(r => r.json()),
        fetch('https://dummyjson.com/recipes/search?q=' + encodeURIComponent(q)).then(r => r.json())
      ]).then(([mdbRes, djRes]) => {
        const results = [];
        const seen = new Set();
        if (mdbRes.status === 'fulfilled' && Array.isArray(mdbRes.value.meals)) {
          mdbRes.value.meals.forEach(m => {
            const key = String(m.strMeal || '').toLowerCase();
            if (!key || seen.has(key)) return;
            seen.add(key);
            const rawLines = [];
            for (let k = 1; k <= 20; k++) {
              const ing = String(m['strIngredient' + k] || '').trim();
              const meas = String(m['strMeasure' + k] || '').trim();
              if (ing) rawLines.push((meas ? meas + ' ' : '') + ing);
            }
            results.push({
              uid: 'mdb-' + m.idMeal, type: 'direct', title: m.strMeal,
              category: m.strCategory || 'Main Entree',
              subtitle: 'TheMealDB · ' + (m.strCategory || 'Main') + (m.strArea ? ' · ' + m.strArea : ''),
              base_servings: 4, prep_min: 20, cook_min: 35, rawLines,
              steps: String(m.strInstructions || '').split(/\r?\n+/).map(s => s.trim()).filter(Boolean)
            });
          });
        }
        if (djRes.status === 'fulfilled' && Array.isArray(djRes.value.recipes)) {
          djRes.value.recipes.forEach(d => {
            const key = String(d.name || '').toLowerCase();
            if (!key || seen.has(key)) return;
            seen.add(key);
            results.push({
              uid: 'dj-' + d.id, type: 'direct', title: d.name,
              category: (Array.isArray(d.mealType) && d.mealType[0]) || 'Main Entree',
              subtitle: 'Open Recipe · ' + (d.cuisine || 'Classic') + (d.servings ? ' · Serves ' + d.servings : ''),
              base_servings: Number(d.servings) || 4,
              prep_min: Number(d.prepTimeMinutes) || 20,
              cook_min: Number(d.cookTimeMinutes) || 35,
              photo_url: d.image || '', rawLines: Array.isArray(d.ingredients) ? d.ingredients : [],
              steps: Array.isArray(d.instructions) ? d.instructions : []
            });
          });
        }
        state._webRecResults = results;
        render();
      }).catch(() => {
        state._webRecResults = [];
        render();
        showToast('Web search offline — try Search Recipe Sites ↗ or paste a URL', 'warn');
      });
    });
    return;
  }

  if (e.target.id === 'form-import-recipe-url') {
    if (!isMgmtOrHigher()) { showToast('Only Management can import recipes', 'warn'); return; }
    const targetUrl = String(fd.get('url') || '').trim();
    importRecipeFromUrl(targetUrl, document.getElementById('btn-import-url'));
    return;
  }

  if (e.target.id === 'form-edit-recipe') {
    if (!isMgmtOrHigher()) { showToast('Only Management can edit recipes', 'warn'); return; }
    const r = state.recipes.find(x => x.id === fd.get('recId'));
    if (r) {
      r.name = String(fd.get('name') || '').trim() || r.name;
      r.category = String(fd.get('category') || '').trim() || 'Main Entree';
      r.base_servings = Math.max(1, parseFloat(fd.get('baseServings')) || r.base_servings || 65);
      r.prep_min = Math.max(0, parseInt(fd.get('prepMin'), 10) || 0);
      r.cook_min = Math.max(0, parseInt(fd.get('cookMin'), 10) || 0);
      r.allergens = String(fd.get('allergens') || '').split(',').map(s => s.trim()).filter(Boolean);
      r.photo_url = String(fd.get('photoUrl') || '').trim();
      r.notes = String(fd.get('notes') || '').trim();
      r.steps = String(fd.get('stepsText') || '').split(/\r?\n+/).map(s => s.replace(/^\d+[\.\)]\s*/, '').trim()).filter(Boolean);
      delete r.directions;
      (r.ingredients || []).forEach(ing => recomputeIngredientPer100(ing, r.base_servings));
      logActivity('RECIPE UPDATED', `Updated "${r.name}"`);
      closeModal();
      saveState();
      render();
      showToast(`Saved "${r.name}"`);
    }
    return;
  }

  if (e.target.id === 'form-review-recsug') {
    if (!isMgmtOrHigher()) { showToast('Only Management can edit suggestions', 'warn'); return; }
    const s = (state.recipeSuggestions || []).find(x => x.id === fd.get('sugId'));
    if (s) {
      const action = (e.submitter && e.submitter.value) || 'approve';
      const title = String(fd.get('title') || '').trim() || s.title;
      const serv = Math.max(1, parseFloat(fd.get('servings')) || 65);
      const ingText = String(fd.get('ingText') || '').trim();
      const stepsText = String(fd.get('stepsText') || '').trim();
      const targetDate = String(fd.get('targetDate') || '').trim();
      const rawCombined = `Ingredients:\n${ingText}\n\nDirections:\n${stepsText}`;
      const parsed = parsePastedRecipe(`${title}\nServings: ${serv}\n${rawCombined}`);
      parsed.name = title;
      parsed.category = String(fd.get('category') || '').trim() || 'Main Entree';
      parsed.base_servings = serv;
      parsed.prep_min = Math.max(0, parseInt(fd.get('prepMin'), 10) || 0);
      parsed.cook_min = Math.max(0, parseInt(fd.get('cookMin'), 10) || 0);
      parsed.allergens = String(fd.get('allergens') || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean);
      parsed.photo_url = String(fd.get('photoUrl') || '').trim();
      parsed.notes = String(fd.get('notes') || '').trim();

      s.title = title;
      s.servings = serv;
      s.target_date = targetDate;
      s.raw = rawCombined;
      s.parsed_recipe = parsed;

      if (action === 'approve') {
        parsed.id = uid('rec');
        state.recipes.unshift(parsed);
        state.selectedRecipeId = parsed.id;
        state._recSearch = '';
        if (targetDate) {
          const ex = state.menuPlan.find(m => m.service_date === targetDate);
          if (ex) { ex.recipe_id = parsed.id; ex.custom_title = parsed.name; }
          else state.menuPlan.push({ id: uid('mp'), service_date: targetDate, recipe_id: parsed.id, custom_title: parsed.name, planned_portions: forecastWeekday(targetDate, parsed.id), status: 'PLANNED' });
        }
        s.status = 'APPROVED';
        logActivity('RECIPE APPROVED', `Reviewed & approved "${parsed.name}" (suggested by ${s.suggested_by})`);
        closeModal();
        saveState();
        render();
        showToast(`Approved & added "${parsed.name}" to Recipe Book!`);
      } else {
        logActivity('SUGGESTION EDITED', `Edited pending suggestion "${title}"`);
        closeModal();
        saveState();
        render();
        showToast(`Saved edits to pending suggestion "${title}"`);
      }
    }
    return;
  }

  if (e.target.id === 'form-add-rec-ing') {
    if (!isMgmtOrHigher()) { showToast('Only Management can edit recipes', 'warn'); return; }
    const r = state.recipes.find(x => x.id === e.target.dataset.recId);
    if (r) {
      const ingObj = {
        name: cleanItemName(fd.get('name') || ''),
        qty: parseFloat(fd.get('qty')) || 1,
        unit: normUnit(fd.get('unit') || 'cups'),
        inv_id: String(fd.get('inv_id') || ''),
        stock_per_unit: parseFloat(fd.get('stock_per_unit')) || 0,
        per100: 0
      };
      recomputeIngredientPer100(ingObj, r.base_servings);
      r.ingredients = r.ingredients || [];
      r.ingredients.push(ingObj);
      saveState();
      render();
      showToast(`Added ${ingObj.name}`);
    }
    return;
  }

  if (e.target.id === 'form-paste-recipe') {
    if (!isMgmtOrHigher()) { showToast('Only ADMIN or MANAGER can add recipes directly', 'warn'); return; }
    const rec = parsePastedRecipe(fd.get('raw'));
    state.recipes.push(rec);
    state.selectedRecipeId = rec.id;
    state._recSearch = '';
    logActivity('ADD RECIPE', rec.name);
    saveState();
    render();
    showToast(`Saved recipe: ${rec.name}`);
    return;
  }

  if (e.target.id === 'form-bulk-paste-recipes') {
    if (!isMgmtOrHigher()) { showToast('Only ADMIN or MANAGER can bulk-import recipes', 'warn'); return; }
    const blocks = String(fd.get('bulkRaw') || '')
      .split(/\r?\n\s*---+\s*\r?\n/)
      .map(b => b.trim())
      .filter(Boolean);
    let added = 0, updated = 0;
    blocks.forEach(blk => {
      const parsed = parsePastedRecipe(blk);
      const existing = state.recipes.find(r => r.name.trim().toLowerCase() === parsed.name.trim().toLowerCase());
      if (existing) {
        existing.base_servings = parsed.base_servings;
        existing.allergens = parsed.allergens;
        existing.steps = parsed.steps;
        existing.ingredients = parsed.ingredients;
        delete existing.directions;
        updated++;
      } else {
        state.recipes.unshift(parsed);
        added++;
      }
    });
    if (state.recipes[0]) state.selectedRecipeId = state.recipes[0].id;
    state._recSearch = '';
    logActivity('BULK RECIPES', `Added ${added}, updated ${updated} recipe(s)`);
    closeModal();
    saveState();
    render();
    showToast(`Bulk import complete: ${added} added, ${updated} updated!`);
    return;
  }

  if (e.target.id === 'form-bulk-edit-recipes') {
    if (!isMgmtOrHigher()) { showToast('Only ADMIN or MANAGER can bulk-edit recipes', 'warn'); return; }
    let count = 0;
    const delRecIds = [];
    state.recipes.forEach(r => {
      if (fd.get('delrec_' + r.id)) {
        delRecIds.push(r.id);
        return;
      }
      const newName = String(fd.get('name_' + r.id) || '').trim();
      if (!newName) return;
      const base = Math.max(1, parseFloat(fd.get('base_' + r.id)) || r.base_servings || 65);
      r.name = newName;
      r.category = String(fd.get('cat_' + r.id) || '').trim() || 'Main Entree';
      r.base_servings = base;
      r.prep_min = Math.max(0, parseInt(fd.get('prep_' + r.id), 10) || 0);
      r.cook_min = Math.max(0, parseInt(fd.get('cook_' + r.id), 10) || 0);
      r.allergens = String(fd.get('allg_' + r.id) || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
      const ingLines = String(fd.get('ing_' + r.id) || '').split(/\r?\n+/).map(s => s.trim()).filter(Boolean);
      r.ingredients = ingLines.map(ln => parseIngredientLine(ln, base));
      r.steps = String(fd.get('step_' + r.id) || '').split(/\r?\n+/).map(s => s.replace(/^\d+[\.\)]\s*/, '').trim()).filter(Boolean);
      delete r.directions;
      count++;
    });
    if (delRecIds.length) {
      state.recipes = state.recipes.filter(r => !delRecIds.includes(r.id));
      if (sbClient) sbClient.from('kms_recipes').delete().in('id', delRecIds).then(() => {});
      if (delRecIds.includes(state.selectedRecipeId)) state.selectedRecipeId = state.recipes[0]?.id || '';
    }
    logActivity('BULK EDIT RECIPES', `Updated ${count}, deleted ${delRecIds.length} recipe(s)`);
    closeModal();
    saveState();
    render();
    showToast(`Saved ${count} recipe(s)${delRecIds.length ? `, deleted ${delRecIds.length}` : ''}!`);
    return;
  }

  if (e.target.id === 'form-add-tag') {
    const days = parseInt(fd.get('days'), 10) || 7;
    const today = localDateStr();
    state.storageTags.unshift({
      id: uid('tag'), item_name: fd.get('itemName').trim(), tag_category: fd.get('tagCategory'),
      zone: fd.get('zone'), qty_label: fd.get('qtyLabel').trim(), prep_date: today,
      prep_time: new Date().toTimeString().slice(0, 5), use_by_date: addDays(today, days - 1),
      tagged_by: getActiveUser().name, status: 'STORED'
    });
    logActivity('DATE TAG', fd.get('itemName').trim());
    saveState();
    render();
    showToast('Date label logged');
    return;
  }

  if (e.target.id === 'form-log-served') {
    const ds = fd.get('date');
    const pl = parseInt(fd.get('planned'), 10) || 0;
    const sv = parseInt(fd.get('served'), 10) || 0;
    let mp = state.menuPlan.find(m => m.service_date === ds);
    if (!mp) { mp = { id: uid('mp'), service_date: ds, custom_title: 'Community Meal', status: 'SERVED' }; state.menuPlan.push(mp); }
    mp.planned_portions = pl;
    mp.served_portions = sv;
    mp.circumstance = fd.get('circumstance') || 'Normal Day';
    mp.status = 'SERVED';
    mp.note = fd.get('note') || '';
    logActivity('PATRONS SERVED', `${ds}: ${sv} served`);
    saveState();
    render();
    showToast(`Saved ${sv} patrons served`);
    return;
  }

  if (e.target.id === 'form-edit-srv') {
    const mp = state.menuPlan.find(m => m.id === fd.get('id'));
    if (mp) {
      mp.service_date = fd.get('date');
      mp.planned_portions = parseInt(fd.get('planned'), 10) || 0;
      mp.served_portions = parseInt(fd.get('served'), 10) || 0;
      mp.circumstance = fd.get('circumstance') || 'Normal Day';
      mp.note = fd.get('note') || '';
      mp.status = 'SERVED';
      logActivity('EDIT SERVED', `${mp.service_date}: ${mp.served_portions} served`);
      saveState();
      closeModal();
      render();
      showToast('Updated past service record');
    }
    return;
  }

  if (e.target.id === 'form-bulk-paste') {
    const lines = String(fd.get('csv') || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    let count = 0;
    lines.forEach(ln => {
      const parts = ln.split(/,|\t/).map(s => s.trim());
      if (parts.length < 2) return;
      const ds = parseFlexibleDate(parts[0]);
      if (!ds) return;
      const sv = parseInt(parts[1], 10);
      if (isNaN(sv) || sv < 0) return;
      const note = parts.slice(2).join(', ');
      let mp = state.menuPlan.find(m => m.service_date === ds);
      if (!mp) { mp = { id: uid('mp'), service_date: ds, custom_title: 'Community Meal', planned_portions: sv, status: 'SERVED' }; state.menuPlan.push(mp); }
      mp.served_portions = sv;
      mp.status = 'SERVED';
      if (note) mp.note = note;
      count++;
    });
    logActivity('BULK PASTE SERVED', `Imported ${count} past attendance record(s)`);
    saveState();
    closeModal();
    render();
    showToast(`Imported ${count} past attendance record(s)`);
    return;
  }

  if (e.target.id === 'form-bulk-served') {
    let count = 0;
    for (const [k, v] of fd.entries()) {
      if (!k.startsWith('sv_') || v === '') continue;
      const ds = k.slice(3);
      const sv = parseInt(v, 10);
      if (isNaN(sv) || sv < 0) continue;
      let mp = state.menuPlan.find(m => m.service_date === ds);
      if (!mp) { mp = { id: uid('mp'), service_date: ds, custom_title: 'Community Meal', planned_portions: sv, status: 'SERVED' }; state.menuPlan.push(mp); }
      mp.served_portions = sv;
      mp.status = 'SERVED';
      mp.note = fd.get('nt_' + ds) || mp.note || '';
      count++;
    }
    logActivity('BULK SERVED', `Saved ${count} past service count(s)`);
    saveState();
    closeModal();
    render();
    showToast(`Saved ${count} past attendance record(s)`);
    return;
  }


  if (e.target.id === 'form-manual-safety-log') {
    const ds = String(fd.get('logDate') || localDateStr()).trim();
    const loggedBy = String(fd.get('loggedBy') || getActiveUser().name).trim();
    state.safetyLogs = state.safetyLogs || {};
    const entry = state.safetyLogs[ds] = state.safetyLogs[ds] || { temps: {}, cleaning: {} };
    TEMP_CHECKS.forEach((_, i) => {
      const raw = String(fd.get('temp_' + i) ?? '').trim();
      entry.temps[i] = raw === '' ? null : parseFloat(raw);
    });
    CLEANING_TASKS.forEach((_, i) => {
      entry.cleaning[i] = fd.get('clean_' + i) === 'on';
    });
    entry.logged_by = loggedBy;
    logActivity('SAFETY MANUAL LOG', `Entered manual safety log for ${ds} (by ${loggedBy})`);
    closeModal();
    saveState();
    render();
    showToast(`Saved manual safety log for ${ds}!`);
    return;
  }

  if (e.target.id === 'form-waste') {
    const x = state.items.find(i => i.id === fd.get('itemId'));
    const q = parseFloat(fd.get('qty')) || 0;
    const txType = String(fd.get('txType') || 'WASTE');
    const reason = String(fd.get('reason') || '');
    if (!x || q <= 0) return;
    x.on_hand = Math.round(Math.max(0, Number(x.on_hand || 0) - q) * 100) / 100;
    const effUnit = getEffectiveUnitPrice(x).price;
    const costImpact = Math.round(q * effUnit * 100) / 100;
    state.transactions.unshift({
      id: uid('tx'), tx_date: localDateStr(), tx_type: txType, item_id: x.id, item_name: x.name,
      unit: x.unit, qty: -q, cost_impact: costImpact, reason, staff_name: getActiveUser().name
    });
    logActivity(txType, `-${q} ${x.unit} ${x.name} (${reason})`);
    saveState();
    render();
    showToast(`Logged ${txType === 'STORE_USE' ? 'Store-Use' : 'Waste/Crack'}: -${q} ${x.unit} ${x.name}`, txType === 'WASTE' ? 'warn' : 'ok');
    return;
  }

  if (e.target.id === 'form-edit-usr') {
    const u = state.users.find(x => x.id === fd.get('userId'));
    const me = getActiveUser();
    const isSelfOwner = !!(u && u.id === 'usr-1' && me.id === 'usr-1');
    const newRole = isSelfOwner ? 'ADMIN' : normalizeRole(fd.get('role'));
    if (!u || (!canManageUserAccount(me, u) && !isSelfOwner) || (!isSelfOwner && !(isAdminRole(me) ? (ROLE_RANK[newRole] || 0) <= (ROLE_RANK[normalizeRole(me.role)] || 0) : (ROLE_RANK[newRole] || 0) < (ROLE_RANK[normalizeRole(me.role)] || 0)))) {
      showToast('You can only assign roles within your permission level', 'warn');
      return;
    }
    u.name = String(fd.get('name') || '').trim() || u.name;
    u.initials = String(fd.get('initials') || '').trim().toUpperCase() || u.initials;
    u.role = newRole;
    u.email = String(fd.get('email') || '').trim();
    logActivity('USER UPDATED', `${u.name} (${u.role})`);
    closeModal();
    saveState();
    render();
    showToast(`Updated ${u.name} (${u.role})`);
    return;
  }

  if (e.target.id === 'form-add-user') {
    const me = getActiveUser();
    const reqRole = normalizeRole(fd.get('role'));
    if (!isMgmtOrHigher(me) || !(isAdminRole(me) ? (ROLE_RANK[reqRole] || 0) <= (ROLE_RANK[normalizeRole(me.role)] || 0) : (ROLE_RANK[reqRole] || 0) < (ROLE_RANK[normalizeRole(me.role)] || 0))) {
      showToast('You can only create accounts with a role lower than yours', 'warn');
      return;
    }
    const startPin = String(fd.get('pin') || '');
    if (cloudManaged() && sbClient) {
      if (!sessionPin) { requireRelogin(); return; }
      const nu = { id: uid('usr'), name: fd.get('name').trim(), role: reqRole, initials: fd.get('initials').trim().toUpperCase(),
        must_change_pin: true, active: true, onboarding_completed: false, completed_training_ids: [], email: String(fd.get('email') || '').trim() };
      (async () => {
        const up = await sbClient.from('kms_users').upsert({ id: nu.id, name: nu.name, role: nu.role, initials: nu.initials, active: true,
          onboarding_completed: false, completed_training_ids: [], email: nu.email }, { onConflict: 'id' });
        if (up.error) { showToast('Could not create the account: ' + up.error.message, 'warn'); return; }
        const res = await rpcSetPin(me.id, sessionPin, nu.id, startPin, true);
        if (!res || !res.ok) {
          await sbClient.from('kms_users').delete().eq('id', nu.id);
          showToast(pinErrorText(res), 'warn');
          return;
        }
        state.users.push(nu);
        logActivity('ADD USER', `${nu.name} (${nu.role})`);
        saveState();
        render();
        showToast(`Added ${nu.name}`);
      })();
      return;
    }
    const u = makeUser(uid('usr'), fd.get('name').trim(), reqRole, fd.get('initials').trim().toUpperCase(), startPin, true);
    u.email = String(fd.get('email') || '').trim();
    state.users.push(u);
    logActivity('ADD USER', `${u.name} (${u.role})`);
    saveState();
    render();
    showToast(`Added ${u.name}`);
    return;
  }

  if (e.target.classList && e.target.classList.contains('form-edit-msg')) {
    const msgId = e.target.dataset.msgId;
    const u = getActiveUser();
    const m = (state.messages || []).find(x => x.id === msgId);
    const newBody = String(fd.get('body') || '').trim();
    if (m && newBody && (m.sender_id === u.id || isMgmtOrHigher(u))) {
      m.body = newBody;
      m.priority = fd.get('urgent') ? 'urgent' : 'normal';
      m.edited = true;
      state._editingMsgId = null;
      logActivity('CHAT EDITED', `Updated message in ${m.recipient_id === 'ALL' ? 'Broadcast' : 'DM'}`);
      saveState();
      showChatModal();
      showToast('Message updated');
    }
    return;
  }

  if (e.target.id === 'form-chat') {
    const u = getActiveUser();
    const recId = String(fd.get('recipientId') || 'ALL');
    const recUser = recId === 'ALL' ? null : state.users.find(x => x.id === recId);
    state.messages.push({
      id: uid('msg'), sender_id: u.id, sender_name: u.name, sender_role: u.role,
      recipient_id: recId, recipient_name: recUser ? recUser.name : 'Everyone',
      priority: fd.get('urgent') ? 'urgent' : 'normal',
      body: fd.get('body').trim(), created_at_ms: Date.now(), timestamp_label: nowStamp()
    });
    if (fd.get('urgent') || recId !== 'ALL') {
      const chatRecips = recId === 'ALL'
        ? (state.users || []).filter(x => x.active !== false && x.id !== u.id)
        : (recUser ? [recUser] : []);
      sendBackgroundAlert(
        chatRecips,
        `Salvation Army KMS ${recId === 'ALL' ? 'Urgent Alert' : 'Private DM'} from ${u.name}`,
        `${u.name}: ${fd.get('body').trim()}`
      ).then(sent => { if (sent) showToast('Auto-sent background Email notification!'); });
    }
    saveState();
    showChatModal();
    return;
  }

  if (e.target.id === 'form-save-announcement') {
    const annId = String(fd.get('annId') || '').trim();
    const title = String(fd.get('title') || '').trim();
    const body = String(fd.get('body') || '').trim();
    const priority = String(fd.get('priority') || 'reminder');
    const alertAt = String(fd.get('alertAt') || '').trim();
    const repeatRule = String(fd.get('repeat') || 'none');
    const expiresAt = String(fd.get('expiresAt') || '').trim();
    const repeatDays = fd.getAll('repeatDays').map(Number).filter(n => !isNaN(n));
    if (!title || !body) return;
    state.announcements = state.announcements || [];
    if (annId) {
      const idx = state.announcements.findIndex(x => x.id === annId);
      if (idx >= 0) {
        state.announcements[idx] = {
          ...state.announcements[idx],
          title, body, priority, alert_at: alertAt, repeat_rule: repeatRule,
          repeat_days: repeatDays, expires_at: expiresAt
        };
        logActivity('ANNOUNCEMENT UPDATED', title);
        showToast('Announcement updated');
      }
    } else {
      state.announcements.unshift({
        id: uid('ann'), priority, title, body, alert_at: alertAt, repeat_rule: repeatRule,
        repeat_days: repeatDays, expires_at: expiresAt, author: getActiveUser().name,
        created_at: localDateStr(), dismissed_by: {}
      });
      logActivity('ANNOUNCEMENT POSTED', title);
      showToast('Announcement posted');
    }
    closeModal();
    saveState();
    render();
    return;
  }
});

// Auto-Lock & Session Management
function resetInactivity() {
  clearTimeout(inactivityTimer);
  if (!state.autoLockMinutes || state.isLocked) return;
  inactivityTimer = setTimeout(() => {
    if (!state.isLocked) logActivity('AUTO LOCK', `${getActiveUser().name} auto-locked after inactivity`);
    state.isLocked = true;
    setSessionUnlocked(false);
    setSessionPin('');
    saveState();
    render();
  }, state.autoLockMinutes * 60 * 1000);
}
['pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, resetInactivity, { passive: true }));

function setSessionUnlocked(unlocked) {
  try {
    if (unlocked) sessionStorage.setItem('sa_kms_session_unlocked', '1');
    else sessionStorage.removeItem('sa_kms_session_unlocked');
  } catch (e) {}
}

function isSessionUnlocked() {
  try { return sessionStorage.getItem('sa_kms_session_unlocked') === '1'; } catch (e) { return false; }
}

function lockOnExit() {
  if (!state.isLocked) logActivity('LOGOUT', `${getActiveUser().name} session ended on exit`);
  state.isLocked = true;
  setSessionUnlocked(false);
  setSessionPin('');
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
}
window.addEventListener('pagehide', lockOnExit);
window.addEventListener('beforeunload', lockOnExit);

// Boot
ensureOwnerIntegrity();
if (!isSessionUnlocked()) state.isLocked = true;
if (state.theme === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
document.documentElement.style.fontSize = ['100%', '112.5%', '125%'][state.textZoom || 0];
function maybeAutoStartInteractiveTour() {
  const params = new URLSearchParams(window.location.search);
  const forceParam = params.get('tour') === '1' || params.get('demo') === '1';
  const u = getActiveUser();
  const alreadyDone = localStorage.getItem('kms_tour_completed') === '1' ||
                      localStorage.getItem('kms_tour_autostart') === '0' ||
                      Boolean(u && u.tour_completed);
  if (!forceParam && alreadyDone) return;
  const steps = getRoleTourSteps();
  if (steps.length) {
    tourState.active = true;
    tourState.stepIndex = 0;
    state.activeTab = steps[0].tab;
  }
}

maybeAutoStartInteractiveTour();
pruneExpiredAlerts();
render();
initSupabase();
window.kmsOpenTab = (tab) => { if (getAllowedTabs(getActiveUser()).includes(tab)) { state.activeTab = tab; render(); } };
initNativeShell();
setInterval(checkScheduledAlerts, 15000);

// === SECTION 3: UNIFIED WEEKLY/MONTHLY ORDERING EVENT HANDLERS ===
if (!window.__sec3OrdersWired) {
  window.__sec3OrdersWired = true;

  const buildExactVendorLines = (vendor) => {
    const hz = Number(state._orderHorizon || 7);
    return computeAccurateOrderSuggestions(hz)
      .filter(s => s.vendor === vendor)
      .map(s => ({
        itemId: s.itemId,
        vendor: s.vendor,
        line: {
          item_id: s.itemId,
          sku: s.sku,
          category: s.cat,
          name: s.name,
          qty: s.orderQty,
          unit: s.unit,
          unit_price: s.unitPrice,
          packQty: s.packQty,
          baseUnit: s.baseUnit
        }
      }));
  };

  const buildOrderSuggestions = () => {
    const hz = Number(state._orderHorizon || 7);
    return computeAccurateOrderSuggestions(hz).map(s => ({
      itemId: s.itemId,
      vendor: s.vendor,
      line: {
        item_id: s.itemId,
        sku: s.sku,
        category: s.cat,
        name: s.name,
        qty: s.orderQty,
        unit: s.unit,
        unit_price: s.unitPrice,
        isWholesaleEst: false,
        packQty: s.packQty,
        baseUnit: s.baseUnit
      }
    }));
  };

  const addLineToVendorPO = (vendor, line) => {
    state.purchaseOrders = state.purchaseOrders || [];
    let po = state.purchaseOrders.find(p => p.vendor === vendor && p.status === 'requested');
    if (!po) {
      const pfx = /jordan/i.test(vendor) ? 'JB-' : 'MD-';
      po = {
        id: uid(),
        po_number: pfx + new Date().toISOString().slice(0, 10).replace(/-/g, '') + '-' + (state.purchaseOrders.length + 1),
        vendor,
        status: 'requested',
        created_at: localDateStr(),
        created_by: getActiveUser()?.name || 'Staff',
        lines: /jordan/i.test(vendor)
          ? [{ sku: 'FEE-DEL', category: 'Delivery', name: 'Delivery Charge', qty: 1, unit: 'fee', unit_price: 10.00, packQty: 1, baseUnit: 'fee', isFee: true }]
          : []
      };
      state.purchaseOrders.unshift(po);
    }
    const ex = po.lines.find(l => l.sku === line.sku && l.name === line.name && l.unit === line.unit && !l.isFee);
    if (ex) ex.qty = Number(ex.qty || 0) + Number(line.qty || 0);
    else po.lines.unshift(line);
    return po;
  };

  document.addEventListener('change', (e) => {
    if (e.target.id === 'order-hz') { state._orderHorizon = Number(e.target.value || 7); render(); }
    if (e.target.id === 'ord-vendor-filter') { state._orderVendor = e.target.value || 'ALL'; render(); }
  });

  document.addEventListener('click', (e) => {
    if (e.target.closest('#btn-ord-cat-add')) {
      const c = VENDOR_CATALOG[parseInt(document.getElementById('ord-cat-idx')?.value || '0', 10)];
      const mode = document.getElementById('ord-cat-mode')?.value || 'case';
      const qty = Math.max(0.5, parseFloat(document.getElementById('ord-cat-qty')?.value || '1'));
      if (c) {
        const sng = mode === 'single';
        const invMatch = (state.items || []).find(it => it.name.toLowerCase() === c.name.toLowerCase());
        const po = addLineToVendorPO(c.vendor, {
          item_id: invMatch?.id || null,
          sku: c.sku,
          category: c.cat,
          name: c.name,
          qty,
          unit: sng ? 'ea' : c.orderUnit,
          unit_price: sng ? c.singlePrice : c.casePrice,
          packQty: sng ? 1 : c.packQty,
          baseUnit: c.baseUnit,
          catchWeight: !!c.catchWeight
        });
        saveState();
        showToast(`Added [${c.sku}] ${c.name} to ${po.po_number}`);
        render();
      }
      return;
    }

    const oneSug = e.target.closest('[data-add-sug-id]');
    if (oneSug) {
      e.preventDefault();
      e.stopImmediatePropagation();
      const itemId = oneSug.getAttribute('data-add-sug-id');
      const found = buildOrderSuggestions().find(s => String(s.itemId) === String(itemId));
      if (found) {
        const po = addLineToVendorPO(found.vendor, found.line);
        saveState();
        showToast(`Added ${found.line.name} to ${po.po_number}`);
        render();
      }
      return;
    }

    if (e.target.closest('#btn-clear-all-req-pos')) {
      const pending = (state.purchaseOrders || []).filter(p => p.status === 'requested');
      if (!pending.length) return;
      const ids = pending.map(p => p.id);
      state._deletedPoIds = [...new Set([...(state._deletedPoIds || []), ...ids])];
      state.purchaseOrders = (state.purchaseOrders || []).filter(p => p.status !== 'requested');
      if (typeof sbClient !== "undefined" && sbClient) {
        sbClient.from("kms_purchase_orders").delete().in("id", ids).then(() => {});
      }
      saveState();
      showToast(`Cleared ${ids.length} pending purchase request(s)!`);
      render();
      return;
    }

    const bulkBtn = e.target.closest('#btn-req-all-jb, #btn-req-all-md');
    if (bulkBtn) {
      e.preventDefault();
      e.stopImmediatePropagation();
      const tv = bulkBtn.id === 'btn-req-all-jb' ? 'Jordan Banana' : 'Marberger Dairy';
      const list = buildExactVendorLines(tv);
      if (!list.length) { showToast(`No shortages for ${tv} in this window`); return; }
      let po;
      list.forEach(s => { po = addLineToVendorPO(s.vendor, s.line); });
      saveState();
      showToast(`Added ${list.length} ${tv} items to ${po.po_number}`);
      render();
      return;
    }

    const actBtn = e.target.closest('[data-ord-approve], [data-ord-copy], [data-ord-del], [data-ord-recv]');
    if (actBtn) {
      const id = actBtn.getAttribute('data-ord-approve') || actBtn.getAttribute('data-ord-copy') || actBtn.getAttribute('data-ord-del') || actBtn.getAttribute('data-ord-recv');
      const po = (state.purchaseOrders || []).find(p => String(p.id) === String(id));
      if (!po) return;
      if (actBtn.hasAttribute('data-ord-del')) {
        state._deletedPoIds = [...new Set([...(state._deletedPoIds || []), po.id])];
        state.purchaseOrders = state.purchaseOrders.filter(p => p !== po);
        if (typeof sbClient !== "undefined" && sbClient) {
          sbClient.from("kms_purchase_orders").delete().eq("id", po.id).then(() => {});
        }
        saveState();
        showToast(`Deleted ${po.po_number || 'request'}`);
        render();
        return;
      }
      if (actBtn.hasAttribute('data-ord-recv')) {
        state.activeTab = 'receive'; render(); return;
      }
      const canSeePrices = isMgmtOrHigher(getActiveUser());
      const lines = po.lines || [];
      const total = lines.reduce((s, l) => s + Number(l.qty || 0) * Number(l.unit_price || 0), 0);
      const txt = [
        `PURCHASE ORDER: ${po.po_number} (${po.vendor})`,
        'SHIP TO: The Salvation Army Butler · 92 Race St., Butler, PA 16003 · NEED BY 1:00 PM · Net 7 Days · Tax Exempt',
        ...lines.map(l => canSeePrices
          ? `- [${l.sku || ''}] ${l.qty} ${l.unit} ${l.name} @ ${Number(l.unit_price || 0).toFixed(2)} = ${(Number(l.qty || 0) * Number(l.unit_price || 0)).toFixed(2)}`
          : `- [${l.sku || ''}] ${l.qty} ${l.unit} ${l.name}`
        ),
        ...(canSeePrices ? [`ESTIMATED INVOICE TOTAL: ${total.toFixed(2)}`] : [])
      ].join('\n');
      navigator.clipboard?.writeText(txt);
      if (actBtn.hasAttribute('data-ord-approve')) {
        po.status = 'ordered';
        po.approved_by = getActiveUser()?.name || 'Manager';
        po.approved_at = localDateStr();
        saveState();
        const to = /jordan/i.test(po.vendor) ? 'orders@jordanbanana.com' : '';
        window.open(`mailto:${to}?subject=${encodeURIComponent('Approved Order ' + po.po_number + ' - Salvation Army Butler')}&body=${encodeURIComponent(txt)}`, '_blank');
        showToast(isMgmtOrHigher(getActiveUser()) ? `Approved & Placed ${po.po_number} (${total.toFixed(2)}) — copied to clipboard!` : `Approved & Placed ${po.po_number} — copied to clipboard!`);
        render();
      } else {
        showToast('Order sheet copied to clipboard!');
      }
    }
  });
}


// === SECTION 5 PART 1: UNDO DAILY DEDUCTION ===
document.addEventListener('click', (e) => {
  const undoBtn = e.target.closest('[data-undo-tx]');
  if (!undoBtn) return;
  const txId = undoBtn.getAttribute('data-undo-tx');
  const idx = (state.transactions || []).findIndex(t => t.id === txId);
  if (idx === -1) return;
  const tx = state.transactions[idx];
  const item = (state.items || []).find(i => i.id === tx.item_id);
  if (item && Number(tx.qty) < 0) {
    item.on_hand = Math.round((Number(item.on_hand || 0) + Math.abs(Number(tx.qty))) * 100) / 100;
  }
  state.transactions.splice(idx, 1);
  logActivity('UNDO DEDUCTION', `Restored ${Math.abs(Number(tx.qty))} ${tx.unit} ${tx.item_name}`);
  saveState();
  render();
  showToast(`Restored ${Math.abs(Number(tx.qty))} ${tx.unit} ${tx.item_name} to Living Stock`);
});




window.addEventListener("afterprint", () => document.body.classList.remove("printing-modal"));


document.addEventListener('change', (e) => {
  const attr = e.target && e.target.getAttribute && e.target.getAttribute('data-po-price');
  if (!attr || !isMgmtOrHigher(getActiveUser())) return;
  const [poId, idxStr] = attr.split(':');
  const idx = Number(idxStr);
  const val = Math.max(0, Number(e.target.value || 0));
  const po = (state.purchaseOrders || []).find(p => p.id === poId);
  if (!po || !po.lines || !po.lines[idx]) return;
  const ln = po.lines[idx];
  ln.unit_price = val;
  ln.isWholesaleEst = false;
  const matchedItem = (state.items || []).find(it => it.id === ln.item_id || (ln.sku && it.sku === ln.sku) || it.name.toLowerCase() === String(ln.name || '').toLowerCase());
  if (matchedItem && val > 0) {
    const packMult = Number(ln.packQty || 1) || 1;
    matchedItem.unit_price = Math.round((val / packMult) * 10000) / 10000;
  }
  saveState();
  render();
  showToast(`Updated price for ${ln.name} to $${val.toFixed(2)} (saved for future orders)`);
});


document.addEventListener('change', (e) => {
  const attr = e.target && e.target.getAttribute && e.target.getAttribute('data-po-qty');
  if (!attr || !isStaffOrHigher(getActiveUser())) return;
  const [poId, idxStr] = attr.split(':');
  const idx = Number(idxStr);
  const po = (state.purchaseOrders || []).find(p => String(p.id) === String(poId));
  if (!po || !po.lines || !po.lines[idx]) return;
  if (!isMgmtOrHigher(getActiveUser()) && po.status !== 'requested') {
    showToast('Only Management can edit approved or ordered POs', 'warn');
    render();
    return;
  }
  const newQty = Math.round((parseFloat(e.target.value) || 0) * 100) / 100;
  if (newQty <= 0) {
    const removedName = po.lines[idx].name;
    po.lines.splice(idx, 1);
    showToast(`Removed ${removedName} from ${po.po_number}`);
  } else {
    po.lines[idx].qty = newQty;
    showToast(`Updated ${po.lines[idx].name} qty to ${newQty} ${po.lines[idx].unit}`);
  }
  saveState();
  render();
});

document.addEventListener('click', (e) => {
  const rmLineBtn = e.target.closest('[data-po-rm-line]');
  if (rmLineBtn && isStaffOrHigher(getActiveUser())) {
    e.preventDefault();
    e.stopImmediatePropagation();
    const [poId, idxStr] = rmLineBtn.getAttribute('data-po-rm-line').split(':');
    const idx = Number(idxStr);
    const po = (state.purchaseOrders || []).find(p => String(p.id) === String(poId));
    if (!po || !po.lines || !po.lines[idx]) return;
    if (!isMgmtOrHigher(getActiveUser()) && po.status !== 'requested') {
      showToast('Only Management can modify approved or ordered POs', 'warn');
      return;
    }
    const removed = po.lines.splice(idx, 1)[0];
    saveState();
    render();
    showToast(`Removed ${removed?.name || 'item'} from ${po.po_number}`);
    return;
  }

  const emailBtn = e.target.closest('[data-po-email]');
  if (!emailBtn) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  const poId = emailBtn.getAttribute('data-po-email');
  const po = (state.purchaseOrders || []).find(p => String(p.id) === String(poId));
  if (!po) return;
  const sel = document.getElementById(`po-approver-sel-${po.id}`);
  const approverId = sel ? sel.value : '';
  if (!approverId) {
    showToast('Select an approver account from the dropdown first.', 'warn');
    if (sel) sel.focus();
    return;
  }
  const approver = (state.users || []).find(u => String(u.id) === String(approverId));
  if (!approver) return;
  const me = getActiveUser();
  const canSeePrices = isMgmtOrHigher(me);
  const lines = po.lines || [];
  const total = lines.reduce((s, l) => s + Number(l.qty || 0) * Number(l.unit_price || 0), 0);
  const bodyLines = [
    `Hi ${approver.name},`,
    '',
    `${me.name} (${me.role}) submitted Purchase Request ${po.po_number} for ${po.vendor} and requested your approval:`,
    '',
    ...lines.map(l => canSeePrices
      ? `- [${l.sku || ''}] ${l.qty} ${l.unit} ${l.name} @ $${Number(l.unit_price || 0).toFixed(2)} = $${(Number(l.qty || 0) * Number(l.unit_price || 0)).toFixed(2)}`
      : `- [${l.sku || ''}] ${l.qty} ${l.unit} ${l.name}`
    ),
    ...(canSeePrices ? ['', `Estimated Total: $${total.toFixed(2)}`] : []),
    '',
    'Please review and approve this request in the Salvation Army Community Meals KMS (Orders & POs tab).'
  ];
  const subj = `PO Approval Needed: ${po.po_number} (${po.vendor})`;
  const bodyTxt = bodyLines.join('\n');
  navigator.clipboard?.writeText(bodyTxt);

  po.assigned_approver_id = approver.id;
  po.assigned_approver_name = approver.name;
  po.routed_at = localDateStr();

  state.messages = state.messages || [];
  state.messages.unshift({
    id: uid('msg'),
    sender_id: me.id,
    sender_name: me.name,
    sender_role: me.role,
    recipient_id: approver.id,
    body: `PO Approval Requested: ${po.po_number} (${po.vendor}) routed to ${approver.name}${approver.email ? ' (' + approver.email + ')' : ''}.`,
    created_at: new Date().toISOString()
  });

  if (approver.email) {
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(approver.email)}&su=${encodeURIComponent(subj)}&body=${encodeURIComponent(bodyTxt)}`;
    window.open(gmailUrl, '_blank', 'noopener');
    logActivity('PO APPROVAL EMAILED', `Routed & emailed ${po.po_number} to ${approver.name} (${approver.email})`);
    saveState();
    render();
    showToast(`Routed ${po.po_number} to ${approver.name}, copied text & opened Gmail compose!`);
  } else {
    logActivity('PO APPROVAL ROUTED', `Routed ${po.po_number} in-app to ${approver.name} (no email on file)`);
    saveState();
    render();
    showToast(`Routed ${po.po_number} in-app to ${approver.name} & copied request text (add their email in Users & Roster to launch Gmail).`);
  }
});


// === RECIPE DISCOVERY, AUTO-LINKING, APPROVAL & FORECAST SCALING HANDLERS ===
if (!window.__recipeWorkflowUpgraded) {
  window.__recipeWorkflowUpgraded = true;

  const autoLinkRecipeIngredients = (rec) => {
    if (!rec || !Array.isArray(rec.ingredients)) return 0;
    const base = Number(rec.base_servings || 65) || 65;
    let linked = 0;
    rec.ingredients.forEach(g => {
      if (!g.inv_id) {
        const gName = String(g.name || '').toLowerCase().trim();
        const match = (state.items || []).filter(it => !it.discontinued).find(it => {
          const iName = String(it.name || '').toLowerCase().replace(/\([^)]*\)/g, '').trim();
          return iName && (gName.includes(iName) || iName.includes(gName));
        });
        if (match) {
          g.inv_id = match.id;
          linked++;
        }
      }
      if (g.inv_id && (!g.per100 || g.per100 <= 0)) {
        const inv = (state.items || []).find(it => it.id === g.inv_id);
        const spu = Number(g.stock_per_unit || 0) || (inv && /cs|cases/i.test(inv.unit) ? 6 : 1);
        g.per100 = Math.round(((Number(g.qty || 0) / spu) / base) * 10000) / 100;
      }
    });
    return linked;
  };

  document.addEventListener('click', (e) => {
    // Switch discovery/input sub-tab
    const inTab = e.target.closest('[data-rec-input-tab]');
    if (inTab) {
      state._recInputTab = inTab.dataset.recInputTab;
      render();
      return;
    }

    // Quick category web search chips
    const qCat = e.target.closest('[data-quick-web-rec]');
    if (qCat) {
      const term = qCat.dataset.quickWebRec;
      const inp = document.getElementById('web-rec-q-inp');
      const form = document.getElementById('form-search-web-recipes');
      if (inp && form) {
        inp.value = term;
        form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      }
      return;
    }

    // Fill sample recipe template
    if (e.target.closest('#btn-fill-recipe-template')) {
      const ta = document.getElementById('paste-recipe-raw');
      if (ta) {
        ta.value = [
          'Baked Ziti with Meat Sauce',
          'Servings: 65',
          '10 lbs Penne pasta',
          '12 lbs Ground beef (hamburger)',
          '4 cans Spaghetti sauce (large)',
          '5 lbs Shredded cheese',
          'Directions:',
          '1. Boil penne pasta until al dente and drain.',
          '2. Brown ground beef, drain fat, and simmer with spaghetti sauce.',
          '3. Combine pasta and meat sauce in hotel pans, top with cheese, and bake at 350°F until >=165°F.'
        ].join('\n');
      }
      return;
    }

    // Add or suggest from Community Kitchen Classics starter library
    const stBtn = e.target.closest('[data-add-starter-rec]');
    if (stBtn) {
      const st = COMMUNITY_KITCHEN_STARTERS.find(x => x.id === stBtn.dataset.addStarterRec);
      if (!st) return;
      const cloned = normalizeRecipe({ ...st, id: uid('rec') });
      autoLinkRecipeIngredients(cloned);
      if (isMgmtOrHigher()) {
        state.recipes.unshift(cloned);
        state.selectedRecipeId = cloned.id;
        state._recSearch = '';
        logActivity('ADD RECIPE', cloned.name);
        saveState();
        render();
        showToast(`Added "${cloned.name}" & linked pantry ingredients!`);
      } else {
        state.recipeSuggestions = state.recipeSuggestions || [];
        state.recipeSuggestions.unshift({
          id: uid('rsug'),
          title: cloned.name,
          servings: cloned.base_servings,
          raw: cloned.ingredients.map(g => `${g.qty} ${g.unit} ${g.name}`).join('\n'),
          parsed_recipe: cloned,
          suggested_by: getActiveUser().name,
          status: 'PENDING',
          created_at: localDateStr()
        });
        saveState();
        render();
        showToast(`Submitted "${cloned.name}" to Management for approval!`);
      }
      return;
    }

    // Auto-link pantry items on active recipe
    const linkBtn = e.target.closest('[data-autolink-rec]');
    if (linkBtn) {
      const rec = (state.recipes || []).find(r => r.id === linkBtn.dataset.autolinkRec);
      if (rec) {
        const count = autoLinkRecipeIngredients(rec);
        saveState();
        render();
        showToast(count > 0 ? `Linked ${count} ingredient(s) to Living Stock!` : 'All matching pantry items are already linked.');
      }
      return;
    }

    // Forecasted service day chip click -> loads scheduled recipe (if any) & scales to predicted portions
    const fcDayBtn = e.target.closest('[data-rec-forecast-day]');
    if (fcDayBtn) {
      const [ds, portStr, recId] = fcDayBtn.dataset.recForecastDay.split(':');
      const portions = Number(portStr) || predictedPortions(ds);
      state._recTargetDate = ds;
      state._recScaleTouched = true;
      state.recipeScale = portions;
      if (recId && (state.recipes || []).some(r => r.id === recId)) {
        state.selectedRecipeId = recId;
      }
      render();
      showToast(`Scaled to ${portions} forecasted portions for ${dLabel(ds)}`);
      return;
    }

    // Track manual preset clicks so default auto-forecast doesn't overwrite user choice
    if (e.target.closest('[data-rec-preset]')) {
      state._recTargetDate = null;
      state._recScaleTouched = true;
    }
  });

  // Also auto-link whenever a recipe is pasted or approved
  document.addEventListener('submit', () => {
    setTimeout(() => {
      const cur = (state.recipes || []).find(r => r.id === state.selectedRecipeId);
      if (cur) autoLinkRecipeIngredients(cur);
    }, 50);
  });
}


// === SMART WEEKLY DIGEST & ESCALATION DISPATCHER ===
if (!window.__smartAlertDispatcherReady) {
  window.__smartAlertDispatcherReady = true;

  const getLeadershipRecipients = () => {
    const cfg = typeof getAlertConfig === 'function' ? getAlertConfig() : {};
    const customList = String(cfg.testRecipients || '')
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);
    if (customList.length) {
      return customList.map((email, idx) => ({ id: 'custom-' + idx, name: email, email }));
    }
    return (state.users || []).filter(u =>
      u && u.active !== false &&
      ['ADMIN', 'MANAGER'].includes(normalizeRole(u.role)) &&
      u.email
    );
  };

  window.dispatchSmartAlerts = async (forceDigest = false) => {
    const cfgCheck = typeof getAlertConfig === 'function' ? getAlertConfig() : {};
    if (!forceDigest && !cfgCheck.autoSendEnabled) return;
    const today = localDateStr();
    const recipients = getLeadershipRecipients();
    state.sentAlertKeys = state.sentAlertKeys || {};

    if (forceDigest) {
      const dig = buildWeeklyExecutiveDigest(today);
      if (!recipients.length) {
        showToast('Add at least one Manager/Admin email in Team Roster first', 'warn');
        return;
      }
      const ok = await sendBackgroundAlert(recipients, dig.subject, dig.text);
      if (ok) {
        state.sentAlertKeys[dig.key] = today;
        logActivity('WEEKLY DIGEST', `Sent weekly executive digest to ${recipients.map(r => r.email).join(', ')}`);
        saveState();
        showToast(`Weekly Digest emailed to ${recipients.length} leader(s)!`);
      } else {
        const mail = buildAlertMailto(recipients, dig.subject, dig.text);
        window.open(mail.mailHref, '_blank');
        showToast('Opened email client with Weekly Digest (configure RESEND_API_KEY in Supabase for silent background send)', 'warn');
      }
      return;
    }

    const triggers = evaluateSmartAlertTriggers(today);
    let sentCount = 0;
    for (const al of triggers) {
      if (state.sentAlertKeys[al.key]) continue;
      if (recipients.length) {
        const ok = await sendBackgroundAlert(recipients, al.subject, al.text);
        if (ok) {
          state.sentAlertKeys[al.key] = today;
          sentCount++;
          logActivity('SMART ALERT', `[${al.label}] Emailed leadership`);
        }
      }
    }
    if (sentCount > 0) {
      saveState();
      showToast(`Dispatched ${sentCount} smart alert / digest email(s) to leadership`);
    }
  };

  document.addEventListener('click', (e) => {
    if (e.target.closest('#btn-send-weekly-digest-now')) {
      window.dispatchSmartAlerts(true);
      return;
    }
    if (e.target.closest('#btn-run-smart-alerts-now')) {
      const triggers = evaluateSmartAlertTriggers(localDateStr());
      if (!triggers.length) {
        showToast('All clear — no urgent HACCP, 86, chronic miss, or Friday digest triggers active today!');
      } else {
        window.dispatchSmartAlerts(false);
      }
      return;
    }
  });

  document.addEventListener('submit', (e) => {
    if (e.target.id === 'form-smart-alert-config') {
      e.preventDefault();
      const fd = new FormData(e.target);
      const cfg = getAlertConfig();
      cfg.weeklyDigestEnabled = fd.get('weeklyDigestEnabled') === 'on';
      cfg.urgentHaccpEnabled = fd.get('urgentHaccpEnabled') === 'on';
      cfg.urgent86Enabled = fd.get('urgent86Enabled') === 'on';
      cfg.autoSendEnabled = fd.get('autoSendEnabled') === 'on';
      cfg.testRecipients = String(fd.get('testRecipients') || '').trim();
      cfg.chronicMissThreshold = Math.max(2, Number(fd.get('chronicMissThreshold')) || 2);
      logActivity('ALERT SETTINGS', `Updated Smart Digest & Escalation rules (Chronic threshold: ${cfg.chronicMissThreshold} days)`);
      saveState();
      render();
      showToast('Saved Weekly Digest & Smart Escalation rules!');
    }
  });

  // Automatically check triggers 4 seconds after startup (deduplicated per day/event)
  setTimeout(() => { try { window.dispatchSmartAlerts(false); } catch (_) {} }, 4000);
}


// === INTERACTIVE END-TO-END SHIFT SIMULATOR (NON-BLOCKING TAB WALKTHROUGH) ===
if (!window.__shiftSimulatorReady) {
  window.__shiftSimulatorReady = true;

  const clearSimHighlights = () => {
    document.querySelectorAll('.sim-spotlight').forEach(el => el.classList.remove('sim-spotlight'));
  };

  const removeSimHud = () => {
    const hud = document.getElementById('sim-walkthrough-hud');
    if (hud) hud.remove();
  };

  const ensureSimSnapshot = () => {
    if (!state._simSnapshot) {
      const clone = JSON.parse(JSON.stringify(state));
      delete clone._simSnapshot;
      delete clone._simLog;
      delete clone._simStep;
      state._simSnapshot = JSON.stringify(clone);
    }
  };

  const restoreSimSnapshot = () => {
    if (!state._simSnapshot) return;
    const restored = JSON.parse(state._simSnapshot);
    Object.keys(state).forEach(k => delete state[k]);
    Object.assign(state, restored);
    clearSimHighlights();
    removeSimHud();
    saveState();
    render();
    showToast('Restored your exact live Butler kitchen data!');
  };

  const spotlightEl = (selector) => {
    clearSimHighlights();
    if (!selector) return null;
    const el = document.querySelector(selector);
    if (el) {
      el.classList.add('sim-spotlight');
      try { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (_) {}
    }
    return el;
  };

  const animateType = async (el, val) => {
    if (!el) return;
    const str = String(val);
    el.value = '';
    for (let i = 1; i <= str.length; i++) {
      el.value = str.slice(0, i);
      el.dispatchEvent(new Event('input', { bubbles: true }));
      await new Promise(r => setTimeout(r, 40));
    }
    el.dispatchEvent(new Event('change', { bubbles: true }));
  };

  const WALKTHROUGH_STEPS = [
    {
      tab: 'recipes',
      time: '8:30 AM',
      title: 'Step 1 of 8: Discover & Scale a Standardized Recipe',
      desc: 'Opens Recipes, selects Classic Beef Goulash, links pantry ingredients, and scales yield to today\'s forecasted headcount.',
      run: async () => {
        state._recInputTab = 'starters';
        const goulash = (state.recipes || []).find(r => /goulash/i.test(r.name)) || (state.recipes || [])[0];
        if (goulash) state.selectedRecipeId = goulash.id;
        state.recipeScale = Math.max(30, predictedPortions(localDateStr()));
        render();
        await new Promise(r => setTimeout(r, 200));
        spotlightEl('#rec-scale-inp, [data-rec-input-tab="starters"]');
      }
    },
    {
      tab: 'menu',
      time: '8:45 AM',
      title: 'Step 2 of 8: Schedule Entree on Today\'s Menu',
      desc: 'Opens Menu & Daily Sheet and schedules today\'s hot lunch using the automated attendance forecast.',
      run: async () => {
        const today = localDateStr();
        const rec = (state.recipes || []).find(r => /goulash/i.test(r.name)) || (state.recipes || [])[0];
        if (rec) {
          let mp = (state.menuPlan || []).find(m => m.service_date === today);
          if (!mp) {
            mp = { id: uid('mp'), service_date: today, status: 'PLANNED' };
            state.menuPlan.push(mp);
          }
          mp.recipe_id = rec.id;
          mp.custom_title = rec.name;
          mp.planned_portions = Math.max(30, predictedPortions(today));
          mp.status = 'PLANNED';
          render();
        }
        await new Promise(r => setTimeout(r, 200));
        spotlightEl('[data-menu-range], .sa-hero-banner');
      }
    },
    {
      tab: 'prep',
      time: '9:15 AM',
      title: 'Step 3 of 8: Review Storage-Zone Pulls in Next-Day Prep',
      desc: 'Opens Next-Day Prep where scaled recipe ingredients are grouped by Walk-In Cooler, Freezer, and Stockroom.',
      run: async () => {
        await new Promise(r => setTimeout(r, 200));
        spotlightEl('#btn-deduct-today-prep, .kms-card');
      }
    },
    {
      tab: 'safety',
      time: '11:00 AM',
      title: 'Step 4 of 8: Log 6-Point HACCP Temperatures',
      desc: 'Opens Temps & Cleaning and types passing cooler, freezer, and hot-hold temperatures into the live inputs.',
      run: async () => {
        await new Promise(r => setTimeout(r, 200));
        spotlightEl('#form-safety-temps');
        const sampleTemps = [37, -4, 38, 152, 168, 39];
        const inputs = Array.from(document.querySelectorAll('#form-safety-temps input[type="number"]'));
        for (let i = 0; i < Math.min(inputs.length, sampleTemps.length); i++) {
          await animateType(inputs[i], sampleTemps[i]);
        }
        state.safetyLogs = state.safetyLogs || {};
        state.safetyLogs[state.selectedSafetyDate || localDateStr()] = state.safetyLogs[state.selectedSafetyDate || localDateStr()] || { temps: {}, cleaning: {} };
        sampleTemps.forEach((v, idx) => { state.safetyLogs[state.selectedSafetyDate || localDateStr()].temps[idx] = v; });
      }
    },
    {
      tab: 'menu',
      time: '12:30 PM',
      title: 'Step 5 of 8: Record Lunch Served & Auto-Tag Leftovers',
      desc: 'Returns to Menu & Daily Sheet, records actual meals served, and generates a 6-day FIFO leftover tag.',
      run: async () => {
        const today = localDateStr();
        const mp = (state.menuPlan || []).find(m => m.service_date === today);
        if (mp) {
          mp.served_portions = Math.max(25, (mp.planned_portions || 35) - 3);
          mp.status = 'SERVED';
        }
        render();
        await new Promise(r => setTimeout(r, 200));
        spotlightEl('.kms-card');
      }
    },
    {
      tab: 'records',
      time: '1:15 PM',
      title: 'Step 6 of 8: Log Breakdown Waste ("Crack")',
      desc: 'Opens Blind Count & Waste and types a sample waste deduction into the live form.',
      run: async () => {
        await new Promise(r => setTimeout(r, 200));
        spotlightEl('#form-waste');
        const qtyInp = document.querySelector('#form-waste input[name="qty"]');
        if (qtyInp) await animateType(qtyInp, '1');
      }
    },
    {
      tab: 'orders',
      time: '1:45 PM',
      title: 'Step 7 of 8: Review 30-Day Multi-Variable Order Suggestions',
      desc: 'Switches to Orders & POs on the 30-Day horizon combining Menu BOM + 45-Day Burn Rate + Safety Par Floor.',
      run: async () => {
        state._orderHorizon = 30;
        render();
        await new Promise(r => setTimeout(r, 200));
        spotlightEl('#order-hz');
      }
    },
    {
      tab: 'users',
      time: '2:15 PM',
      title: 'Step 8 of 8: Review Friday Weekly Digest & Restore Live Data',
      desc: 'Opens Users & Activity to inspect the consolidated Friday Weekly Digest & Smart Escalation rules. Click Finish & Restore to exit sandbox.',
      run: async () => {
        await new Promise(r => setTimeout(r, 200));
        spotlightEl('#form-smart-alert-config');
      }
    }
  ];

  const renderSimHud = () => {
    removeSimHud();
    if (!state._simSnapshot) return;
    const stepIdx = Number(state._simStep || 0);
    const step = WALKTHROUGH_STEPS[stepIdx] || WALKTHROUGH_STEPS[0];
    const isLast = stepIdx >= WALKTHROUGH_STEPS.length - 1;

    const hud = document.createElement('div');
    hud.id = 'sim-walkthrough-hud';
    hud.style.pointerEvents = 'auto';
    hud.className = 'fixed bottom-3 right-3 left-3 sm:left-auto sm:w-[420px] z-50 rounded-xl border-2 border-[#b3122b] bg-[#1b365d] text-white p-3.5 shadow-2xl space-y-2 no-print';
    hud.innerHTML = `
      <div class="flex items-center justify-between gap-2">
        <span class="px-2 py-0.5 rounded bg-amber-400 text-slate-950 font-black text-[10px] uppercase tracking-wider">Shift Walkthrough &bull; ${step.time}</span>
        <button type="button" id="btn-hud-restore" class="px-2.5 py-1 rounded bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-extrabold text-[11px]">Restore Live Data</button>
      </div>
      <div class="font-extrabold text-sm leading-snug">${esc(step.title)}</div>
      <p class="text-xs text-white/90 leading-relaxed">${esc(step.desc)}</p>
      <div class="flex items-center justify-between gap-2 pt-1 border-t border-white/15">
        <div class="flex gap-1">
          ${WALKTHROUGH_STEPS.map((_, i) => `<span class="w-2.5 h-1.5 rounded-full ${i === stepIdx ? 'bg-amber-400' : i < stepIdx ? 'bg-emerald-400' : 'bg-white/25'}"></span>`).join('')}
        </div>
        <div class="flex items-center gap-1.5">
          ${stepIdx > 0 ? `<button type="button" id="btn-hud-prev" class="px-2.5 py-1 rounded bg-white/15 hover:bg-white/25 text-xs font-bold">Back</button>` : ''}
          ${!isLast
            ? `<button type="button" id="btn-hud-next" class="px-3 py-1 rounded bg-[#b3122b] hover:bg-[#910d22] text-white text-xs font-extrabold">Next Step &rarr;</button>`
            : `<button type="button" id="btn-hud-finish" class="px-3 py-1 rounded bg-emerald-500 hover:bg-emerald-600 text-slate-950 text-xs font-extrabold">Finish &amp; Restore</button>`}
        </div>
      </div>
    `;
    document.body.appendChild(hud);
  };

  const executeWalkthroughStep = async (idx) => {
    try {
      ensureSimSnapshot();
      const clamped = Math.max(0, Math.min(WALKTHROUGH_STEPS.length - 1, idx));
      state._simStep = clamped;
      const step = WALKTHROUGH_STEPS[clamped];
      state.activeTab = step.tab;
      render();
      renderSimHud();
      if (step.run) {
        await step.run();
        renderSimHud();
      }
    } catch (err) {
      console.error('Walkthrough step error:', err);
      showToast('Walkthrough step recovered — click Next Step or Restore Live Data', 'warn');
      renderSimHud();
    }
  };

  document.addEventListener('click', (e) => {
    if (e.target.closest('#btn-sim-run-all')) {
      executeWalkthroughStep(0);
      return;
    }
    const phaseBtn = e.target.closest('[data-sim-phase]');
    if (phaseBtn) {
      const p = Number(phaseBtn.dataset.simPhase);
      const map = { 1: 0, 2: 3, 3: 5, 4: 7 };
      executeWalkthroughStep(map[p] ?? 0);
      return;
    }
    if (e.target.closest('#btn-hud-next')) {
      executeWalkthroughStep(Number(state._simStep || 0) + 1);
      return;
    }
    if (e.target.closest('#btn-hud-prev')) {
      executeWalkthroughStep(Number(state._simStep || 0) - 1);
      return;
    }
    if (e.target.closest('#btn-sim-restore') || e.target.closest('#btn-hud-restore') || e.target.closest('#btn-hud-finish')) {
      restoreSimSnapshot();
    }
  });

  // Auto-reconnect Supabase if still in Local Mode 2.5s after boot
  setTimeout(() => {
    try {
      const lbl = document.getElementById('sync-label');
      if (lbl && /local/i.test(lbl.textContent || '') && typeof initSupabase === 'function') {
        initSupabase();
      }
    } catch (_) {}
  }, 2500);
}

// Keep Supabase Live Sync connected automatically
if (!window.__keepSupabaseAlive) {
  window.__keepSupabaseAlive = true;
  setInterval(() => {
    if (typeof initSupabase === "function" && (!sbClient || syncStatus !== "live")) {
      initSupabase();
    }
  }, 15000);
}


// One-time wipe to 0.00 & load exact 11-13 inventory
setTimeout(async () => {
  try {
    if (!localStorage.getItem("kms_wiped_to_1113_v1")) {
      const count = await resetTo1113Inventory(true);
      localStorage.setItem("kms_wiped_to_1113_v1", "1");
      showToast(`Inventory wiped to 0.00 and loaded exact 11-13 list (${count} items).`);
    }
  } catch (e) { console.error(e); }
}, 1800);

document.addEventListener("click", async (e) => {
  if (e.target.closest("#btn-reset-1113-inv")) {
    const count = await resetTo1113Inventory(true);
    showToast(`Reset to exact 11-13 inventory (${count} items)!`);
  }
});



document.addEventListener('click', (e) => {
  if (e.target.closest('#btn-load-dec-menu')) {
    const n = loadDecember2026Menu(true);
    render();
    showToast(`Loaded December 1–18 Menu Plan (${n} dates)!`);
  }
});


const DEFAULT_TRAINING_MODULES = [
  {
    id: 'mod-shift-safety',
    title: '1. Butler Shift Flow & Floor Safety',
    tag: 'Onboarding',
    target: 'ALL',
    body: 'Mon/Tue/Wed/Fri shift is 8:30 AM–2:30 PM (lunch service 11:30 AM–12:30 PM); Thursday is prep, inventory & admin. Call out "Behind," "Hot," or "Sharp," wear non-slip shoes & hair restraints, and wash hands for 20 seconds.'
  },
  {
    id: 'mod-temps-cooling-fifo',
    title: '2. Temps, 2-Stage Cooling, 3-Sink & FIFO Labels',
    tag: 'Food Safety',
    target: 'ALL',
    body: 'Danger zone is 41°F–135°F. Cold/salad bar ≤ 41°F, hot hold ≥ 135°F, poultry/reheat ≥ 165°F. Cool 135°F → 70°F in 2h and ≤ 41°F within 6h. 3-sink: scrape, wash, rinse, sanitize (test strip), air-dry. Label prep/opened items (≤ 7 days FIFO); never mix fresh into old pans.'
  },
  {
    id: 'mod-kms-logs-orders',
    title: '3. Daily Stock Logs, Friday Count & Orders',
    tag: 'KMS Workflow',
    target: 'ALL',
    body: 'Log Store-Use and Waste/Spoilage ("Crack") promptly, lock the tablet when stepping away, complete physical counts on Fridays, and finalize monthly orders by the 3rd Friday.'
  }
];

function getTrainingStore() {
  const raw = localStorage.getItem('kms_training_v1');
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      return {
        modules: Array.isArray(parsed.modules) && parsed.modules.length ? parsed.modules : DEFAULT_TRAINING_MODULES,
        completedByUser: parsed.completedByUser || {},
        retrainQueueByUser: parsed.retrainQueueByUser || {}
      };
    } catch (_) {}
  }
  return { modules: DEFAULT_TRAINING_MODULES.slice(), completedByUser: {}, retrainQueueByUser: {} };
}

function saveTrainingStore(store) {
  localStorage.setItem('kms_training_v1', JSON.stringify(store));
}

function getCurrentUserKey() {
  try {
    const u = (typeof state !== 'undefined' && state.currentUser) ? state.currentUser : null;
    return String((u && (u.id || u.username || u.name)) || 'default-user');
  } catch (_) {
    return 'default-user';
  }
}

function getCurrentUserRole() {
  try {
    const u = (typeof state !== 'undefined' && state.currentUser) ? state.currentUser : null;
    return String((u && u.role) || 'STAFF').toUpperCase();
  } catch (_) {
    return 'STAFF';
  }
}

function getPendingModulesForUser() {
  const store = getTrainingStore();
  const userKey = getCurrentUserKey();
  const role = getCurrentUserRole();
  const done = new Set(store.completedByUser[userKey] || []);
  const retrain = new Set(store.retrainQueueByUser[userKey] || []);
  return store.modules.filter(m => {
    const applies = !m.target || m.target === 'ALL' || m.target === role || (m.target === 'MANAGER' && (role === 'MANAGER' || role === 'ADMIN'));
    if (!applies) return false;
    return retrain.has(m.id) || !done.has(m.id);
  });
}

function renderTrainingPopup(forceAll = false) {
  const existing = document.getElementById('kms-training-popup-modal');
  if (existing) existing.remove();
  const store = getTrainingStore();
  const pending = forceAll ? store.modules : getPendingModulesForUser();
  if (!pending.length) return;

  const userKey = getCurrentUserKey();
  const modal = document.createElement('div');
  modal.id = 'kms-training-popup-modal';
  modal.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4';
  modal.innerHTML = `
    <div class="bg-white text-slate-900 rounded-xl shadow-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-5 space-y-4 border border-slate-200">
      <div class="flex items-start justify-between gap-3 border-b pb-3">
        <div>
          <div class="text-xs font-extrabold uppercase tracking-wider text-[#b3122b]">Kitchen Training &amp; Retraining</div>
          <h2 class="text-lg font-extrabold text-[#1b365d]">Complete Before Continuing (${pending.length} Module${pending.length === 1 ? '' : 's'})</h2>
        </div>
        <button type="button" id="kms-close-training-popup" class="px-2.5 py-1 rounded text-xs font-bold bg-slate-100 hover:bg-slate-200">Close</button>
      </div>
      <div class="space-y-3">
        ${pending.map(m => `
          <div class="p-3 rounded-lg border border-slate-200 bg-slate-50 space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <div class="font-bold text-sm text-[#1b365d]">${m.title}</div>
              <span class="text-[11px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-900">${m.tag || 'Training'}</span>
            </div>
            <p class="text-xs text-slate-700 leading-relaxed">${m.body}</p>
            <label class="flex items-center gap-2 text-xs font-semibold pt-1 cursor-pointer">
              <input type="checkbox" class="kms-popup-mod-check" data-mod-id="${m.id}" />
              <span>I have read and understand this module</span>
            </label>
          </div>
        `).join('')}
      </div>
      <div class="flex items-center justify-end gap-2 pt-2 border-t">
        <button type="button" id="kms-complete-training-popup" class="px-4 py-2 rounded-lg text-xs font-bold bg-[#1b365d] text-white">
          Mark Completed &amp; Continue
        </button>
      </div>
    </div>`;
  document.body.appendChild(modal);

  document.getElementById('kms-close-training-popup')?.addEventListener('click', () => modal.remove());
  document.getElementById('kms-complete-training-popup')?.addEventListener('click', () => {
    const checkedIds = [...modal.querySelectorAll('.kms-popup-mod-check:checked')].map(el => el.getAttribute('data-mod-id'));
    const targets = checkedIds.length ? checkedIds : pending.map(m => m.id);
    const cur = getTrainingStore();
    const prevDone = new Set(cur.completedByUser[userKey] || []);
    const prevRetrain = new Set(cur.retrainQueueByUser[userKey] || []);
    targets.forEach(id => {
      prevDone.add(id);
      prevRetrain.delete(id);
    });
    cur.completedByUser[userKey] = [...prevDone];
    cur.retrainQueueByUser[userKey] = [...prevRetrain];
    saveTrainingStore(cur);
    modal.remove();
    if (document.getElementById("kms-help-root")) hydrateTrainingCenterUI();
  });
}

function hydrateTrainingCenterUI() {
  const listEl = document.getElementById('kms-training-modules-list');
  const adminBox = document.getElementById('kms-training-admin-box');
  if (!listEl) return;
  const store = getTrainingStore();
  const userKey = getCurrentUserKey();
  const role = getCurrentUserRole();
  const done = new Set(store.completedByUser[userKey] || []);
  const retrain = new Set(store.retrainQueueByUser[userKey] || []);

  listEl.innerHTML = store.modules.map(m => {
    const needsRetrain = retrain.has(m.id);
    const isDone = done.has(m.id) && !needsRetrain;
    return `
      <div class="p-3 rounded-lg border border-[var(--line)] space-y-1.5">
        <div class="flex items-center justify-between gap-2">
          <div class="font-bold text-[#1b365d]">${m.title}</div>
          <span class="text-[11px] font-bold px-2 py-0.5 rounded ${needsRetrain ? 'bg-red-100 text-red-800' : (isDone ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800')}">
            ${needsRetrain ? 'Retraining Needed' : (isDone ? 'Completed' : (m.tag || 'Training'))}
          </span>
        </div>
        <p class="opacity-85 leading-relaxed">${m.body}</p>
        <div class="flex flex-wrap items-center gap-2 pt-1">
          <button type="button" class="kms-mark-mod-done px-2.5 py-1 rounded text-[11px] font-bold bg-slate-100 hover:bg-slate-200" data-mod-id="${m.id}">
            ${isDone ? 'Review / Retake' : 'Mark Complete'}
          </button>
          ${(role === 'MANAGER' || role === 'ADMIN') ? `
            <button type="button" class="kms-edit-mod px-2.5 py-1 rounded text-[11px] font-bold bg-blue-50 text-blue-900 hover:bg-blue-100" data-mod-id="${m.id}">Edit</button>
            <button type="button" class="kms-retrain-mod px-2.5 py-1 rounded text-[11px] font-bold bg-red-50 text-red-800 hover:bg-red-100" data-mod-id="${m.id}">Retrain</button>
          ` : ''}
        </div>
      </div>`;
  }).join('');

  if (adminBox) {
    adminBox.classList.toggle('hidden', !(role === 'MANAGER' || role === 'ADMIN'));
  }

  document.getElementById('btn-open-training-modal')?.addEventListener('click', () => renderTrainingPopup(true), { once: true });

  listEl.querySelectorAll('.kms-mark-mod-done').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-mod-id');
      const cur = getTrainingStore();
      const d = new Set(cur.completedByUser[userKey] || []);
      const r = new Set(cur.retrainQueueByUser[userKey] || []);
      if (r.has(id)) {
        r.delete(id);
        d.add(id);
      } else if (d.has(id)) {
        d.delete(id);
      } else {
        d.add(id);
      }
      cur.completedByUser[userKey] = [...d];
      cur.retrainQueueByUser[userKey] = [...r];
      saveTrainingStore(cur);
      if (document.getElementById("kms-help-root")) hydrateTrainingCenterUI();
    });
  });

  listEl.querySelectorAll('.kms-edit-mod').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-mod-id');
      const found = getTrainingStore().modules.find(x => x.id === id);
      if (!found) return;
      const tEl = document.getElementById('tr-mod-title');
      const gEl = document.getElementById('tr-mod-tag');
      const bEl = document.getElementById('tr-mod-body');
      const sEl = document.getElementById('tr-mod-target');
      if (tEl) tEl.value = found.title;
      if (gEl) gEl.value = found.tag || '';
      if (bEl) bEl.value = found.body || '';
      if (sEl) sEl.value = found.target || 'ALL';
      if (tEl) tEl.dataset.editingId = found.id;
    });
  });

  listEl.querySelectorAll('.kms-retrain-mod').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-mod-id');
      const cur = getTrainingStore();
      const queue = cur.retrainQueueByUser[userKey] || [];
      if (!queue.includes(id)) queue.push(id);
      cur.retrainQueueByUser[userKey] = queue;
      saveTrainingStore(cur);
      renderTrainingPopup(false);
      if (document.getElementById("kms-help-root")) hydrateTrainingCenterUI();
    });
  });

  document.getElementById('btn-save-training-module')?.addEventListener('click', () => {
    const tEl = document.getElementById('tr-mod-title');
    const gEl = document.getElementById('tr-mod-tag');
    const bEl = document.getElementById('tr-mod-body');
    const sEl = document.getElementById('tr-mod-target');
    const title = (tEl?.value || '').trim();
    const body = (bEl?.value || '').trim();
    if (!title || !body) return;
    const cur = getTrainingStore();
    const editId = tEl?.dataset?.editingId;
    if (editId) {
      cur.modules = cur.modules.map(m => m.id === editId ? { ...m, title, tag: (gEl?.value || 'Updated').trim(), body, target: sEl?.value || 'ALL' } : m);
      delete tEl.dataset.editingId;
    } else {
      cur.modules.push({
        id: 'mod-' + Date.now(),
        title,
        tag: (gEl?.value || 'New Module').trim(),
        body,
        target: sEl?.value || 'ALL'
      });
    }
    saveTrainingStore(cur);
    if (tEl) tEl.value = '';
    if (gEl) gEl.value = '';
    if (bEl) bEl.value = '';
    if (document.getElementById("kms-help-root")) hydrateTrainingCenterUI();
  }, { once: true });

  document.getElementById('btn-trigger-retraining')?.addEventListener('click', () => {
    const cur = getTrainingStore();
    cur.retrainQueueByUser[userKey] = cur.modules.map(m => m.id);
    saveTrainingStore(cur);
    renderTrainingPopup(false);
  }, { once: true });
}



function isUserAuthenticatedAndUnlocked() {
  try {
    if (typeof state !== 'undefined' && state && state.isLocked) return false;
    const u = (typeof state !== 'undefined' && state.currentUser) ? state.currentUser : null;
    return Boolean(u && (u.id || u.username || u.name));
  } catch (_) {
    return false;
  }
}

function maybeShowPostLoginTrainingPopup() {
  if (!isUserAuthenticatedAndUnlocked()) return;
  const pending = getPendingModulesForUser();
  if (pending.length) {
    renderTrainingPopup(false);
  }
}

window.addEventListener('kms:unlocked', () => {
  setTimeout(() => {
    if (document.getElementById("kms-help-root")) hydrateTrainingCenterUI();
    maybeShowPostLoginTrainingPopup();
  }, 150);
});

setInterval(() => {
  if (isUserAuthenticatedAndUnlocked() && !document.getElementById('kms-training-popup-modal')) {
    const key = 'kms_popup_shown_session_' + getCurrentUserKey();
    if (!sessionStorage.getItem(key)) {
      const pending = getPendingModulesForUser();
      if (pending.length) {
        sessionStorage.setItem(key, '1');
        renderTrainingPopup(false);
      }
    }
  }
}, 600);


const POLICY_STORAGE_KEY = 'kms_versioned_training_v2';

function loadPolicyState() {
  const fallback = {
    modules: [
      {
        id: 'pol-shift-safety',
        title: 'Kitchen Shift Schedule & Floor Safety',
        tag: 'SOP',
        target: 'ALL',
        version: 'v1.0',
        body: 'Mon/Tue/Wed/Fri shifts run 8:30 AM–2:30 PM (lunch service 11:30 AM–12:30 PM); Thursday is prep, inventory & admin. Wash hands 20 seconds, wear gloves for ready-to-eat food, and call out "Behind," "Hot," or "Sharp."'
      },
      {
        id: 'pol-temps-fifo-sink',
        title: 'Temperatures, Cooling, Sink & Day-Dot FIFO',
        tag: 'Food Safety',
        target: 'ALL',
        version: 'v1.0',
        body: 'Danger zone is 41°F–135°F. Cold/salad bar ≤ 41°F, hot hold ≥ 135°F, poultry/reheat ≥ 165°F. Cool 135°F → 70°F in 2h and ≤ 41°F within 6h. 3-sink: scrape, wash, rinse, sanitize (test strip), air-dry. Label prep/opened items (≤ 7 days FIFO); never mix fresh into old pans.'
      }
    ],
    // Map: userKey -> { [moduleId]: completedVersion }
    acksByUser: {},
    // Array of { userKey, userName, role, moduleId, moduleTitle, version, completedAt }
    completionLogs: []
  };
  try {
    const raw = localStorage.getItem(POLICY_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return {
      modules: Array.isArray(parsed.modules) && parsed.modules.length ? parsed.modules : fallback.modules,
      acksByUser: parsed.acksByUser && typeof parsed.acksByUser === 'object' ? parsed.acksByUser : {},
      completionLogs: Array.isArray(parsed.completionLogs) ? parsed.completionLogs : []
    };
  } catch (_) {
    return fallback;
  }
}

function savePolicyState(st) {
  localStorage.setItem(POLICY_STORAGE_KEY, JSON.stringify(st));
}

function getActiveSessionUser() {
  return typeof tcCurrentUser === 'function' ? tcCurrentUser() : null;
}

function getUnacknowledgedModulesForActiveUser() {
  const user = getActiveSessionUser();
  if (!user) return [];
  const data = loadPolicyState();
  const userAcks = data.acksByUser[user.key] || {};
  return data.modules.filter(m => {
    const target = String(m.target || 'ALL').toUpperCase();
    const matchesRole =
      target === 'ALL' ||
      target === user.role ||
      (target === 'MANAGER' && (user.role === 'MANAGER' || user.role === 'ADMIN'));
    if (!matchesRole) return false;
    return userAcks[m.id] !== (m.version || 'v1.0');
  });
}

function showVersionedPolicyPopup(forceShowAll = false) {
  const user = getActiveSessionUser();
  if (!user) return;
  const data = loadPolicyState();
  const list = forceShowAll ? data.modules : getUnacknowledgedModulesForActiveUser();
  if (!list.length) return;
  if (document.getElementById('kms-version-policy-modal')) return;

  const modal = document.createElement('div');
  modal.id = 'kms-version-policy-modal';
  modal.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4';
  modal.innerHTML = `
    <div class="bg-white text-slate-900 rounded-xl shadow-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-5 space-y-4 border border-slate-200">
      <div class="flex items-start justify-between gap-3 border-b pb-3">
        <div>
          <div class="text-xs font-extrabold uppercase tracking-wider text-[#b3122b]">Required Policy &amp; Training Acknowledgment</div>
          <h2 class="text-lg font-extrabold text-[#1b365d]">Review &amp; Confirm Before Continuing (${list.length})</h2>
        </div>
        <button type="button" id="kms-close-policy-modal" class="px-2.5 py-1 rounded text-xs font-bold bg-slate-100 hover:bg-slate-200">Later</button>
      </div>
      <div class="space-y-3">
        ${list.map(m => `
          <div class="p-3 rounded-lg border border-slate-200 bg-slate-50 space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <div class="font-bold text-sm text-[#1b365d]">${m.title}</div>
              <span class="text-[11px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-900">${m.tag || 'Policy'} · ${m.version || 'v1.0'}</span>
            </div>
            <p class="text-xs text-slate-700 leading-relaxed">${m.body}</p>
            <label class="flex items-center gap-2 text-xs font-semibold pt-1 cursor-pointer">
              <input type="checkbox" class="kms-policy-ack-check" data-mod-id="${m.id}" data-version="${m.version || 'v1.0'}" />
              <span>I have read and agree to follow this update (${m.version || 'v1.0'})</span>
            </label>
          </div>
        `).join('')}
      </div>
      <div class="flex items-center justify-end gap-2 pt-2 border-t">
        <button type="button" id="kms-submit-policy-acks" class="px-4 py-2 rounded-lg text-xs font-bold bg-[#1b365d] text-white">
          Log Completion &amp; Continue
        </button>
      </div>
    </div>`;
  document.body.appendChild(modal);

  document.getElementById('kms-close-policy-modal')?.addEventListener('click', () => modal.remove());
  document.getElementById('kms-submit-policy-acks')?.addEventListener('click', () => {
    const checked = [...modal.querySelectorAll('.kms-policy-ack-check:checked')];
    const selected = checked.length
      ? checked.map(el => ({ id: el.getAttribute('data-mod-id'), version: el.getAttribute('data-version') || 'v1.0' }))
      : list.map(m => ({ id: m.id, version: m.version || 'v1.0' }));

    const cur = loadPolicyState();
    cur.acksByUser[user.key] = cur.acksByUser[user.key] || {};
    const nowIso = new Date().toISOString();

    selected.forEach(item => {
      cur.acksByUser[user.key][item.id] = item.version;
      const mod = cur.modules.find(x => x.id === item.id);
      cur.completionLogs.unshift({
        userKey: user.key,
        userName: user.name,
        role: user.role,
        moduleId: item.id,
        moduleTitle: (mod && mod.title) || item.id,
        version: item.version,
        completedAt: nowIso
      });
      if (typeof logActivity === 'function') {
        try {
          logActivity('TRAINING_ACK', `${user.name} (${user.role}) acknowledged "${(mod && mod.title) || item.id}" [${item.version}]`);
        } catch (_) {}
      }
    });

    cur.completionLogs = cur.completionLogs.slice(0, 200);
    savePolicyState(cur);
    modal.remove();
    renderRoleFilteredTrainingList();
  renderPolicyCompletionLogUI();
  });
}


function renderRoleFilteredTrainingList() {
  const box = document.getElementById('kms-role-modules-list');
  const sub = document.getElementById('kms-role-training-subtitle');
  const mgrPanel = document.getElementById('kms-policy-update-controls');
  if (!box) return;
  const user = getActiveSessionUser() || { key: 'guest', name: 'Guest', role: 'VOLUNTEER' };
  const role = user.role;
  const isMgr = role === 'MANAGER' || role === 'ADMIN';
  if (sub) sub.textContent = 'Signed in as ' + user.name + ' (' + role + ') — showing role-relevant training & policies.';
  if (mgrPanel) mgrPanel.classList.toggle('hidden', !isMgr);

  const data = loadPolicyState();
  const acks = data.acksByUser[user.key] || {};
  const visibleMods = data.modules.filter(m => {
    const t = String(m.target || 'ALL').toUpperCase();
    return t === 'ALL' || t === role || (t === 'MANAGER' && isMgr);
  });

  box.innerHTML = visibleMods.map(m => {
    const ver = m.version || 'v1.0';
    const done = acks[m.id] === ver;
    return `
      <div class="p-3 rounded-lg border border-[var(--line)] space-y-1.5">
        <div class="flex items-center justify-between gap-2">
          <div class="font-bold text-[#1b365d]">${m.title}</div>
          <span class="text-[11px] font-bold px-2 py-0.5 rounded ${done ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">${ver} · ${done ? 'Acknowledged' : 'Pending'}</span>
        </div>
        <p class="opacity-85 leading-relaxed">${m.body}</p>
        <div class="pt-1">
          <button type="button" class="kms-ack-single-mod px-2.5 py-1 rounded text-[11px] font-bold bg-[#1b365d] text-white" data-ack-id="${m.id}" data-ack-ver="${ver}">
            ${done ? 'Re-Acknowledge' : 'Acknowledge & Log'}
          </button>
        </div>
      </div>`;
  }).join('');

  box.querySelectorAll('.kms-ack-single-mod').forEach(btn => {
    btn.addEventListener('click', () => {
      const modId = btn.getAttribute('data-ack-id');
      const ver = btn.getAttribute('data-ack-ver') || 'v1.0';
      const cur = loadPolicyState();
      cur.acksByUser[user.key] = cur.acksByUser[user.key] || {};
      cur.acksByUser[user.key][modId] = ver;
      const mod = cur.modules.find(x => x.id === modId);
      cur.completionLogs.unshift({
        userKey: user.key,
        userName: user.name,
        role: user.role,
        moduleId: modId,
        moduleTitle: (mod && mod.title) || modId,
        version: ver,
        completedAt: new Date().toISOString()
      });
      cur.completionLogs = cur.completionLogs.slice(0, 200);
      savePolicyState(cur);
      renderRoleFilteredTrainingList();
      renderPolicyCompletionLogUI();
    });
  });
}

function renderPolicyCompletionLogUI() {
  const logEl = document.getElementById('kms-policy-completion-log');
  if (!logEl) return;
  const data = loadPolicyState();
  if (!data.completionLogs.length) {
    logEl.innerHTML = '<div class="opacity-65">No policy or training completions logged yet.</div>';
    return;
  }
  logEl.innerHTML = data.completionLogs.slice(0, 25).map(entry => {
    const dt = entry.completedAt ? new Date(entry.completedAt).toLocaleString() : '';
    return `<div class="p-2 rounded border border-[var(--line)] flex flex-wrap items-center justify-between gap-2">
      <span><strong>${entry.userName}</strong> (${entry.role}) completed <strong>${entry.moduleTitle}</strong> <span class="text-[11px] font-bold">[${entry.version}]</span></span>
      <span class="text-[11px] opacity-70">${dt}</span>
    </div>`;
  }).join('');
}

function wirePolicyUpdateControls() {
  const saveBtn = document.getElementById('btn-publish-policy-update');
  const retrainBtn = document.getElementById('btn-force-retrain-version');
  const previewBtn = document.getElementById('btn-review-pending-policies');
  renderPolicyCompletionLogUI();

  if (previewBtn && !previewBtn.dataset.wired) {
    previewBtn.dataset.wired = '1';
    previewBtn.addEventListener('click', () => showVersionedPolicyPopup(true));
  }

  if (saveBtn && !saveBtn.dataset.wired) {
    saveBtn.dataset.wired = '1';
    saveBtn.addEventListener('click', () => {
      const title = (document.getElementById('tr-mod-title')?.value || '').trim();
      const version = (document.getElementById('tr-mod-version')?.value || 'v1.1').trim();
      const target = (document.getElementById('tr-mod-target')?.value || 'ALL').trim();
      const tag = (document.getElementById('tr-mod-tag')?.value || 'Policy Update').trim();
      const body = (document.getElementById('tr-mod-body')?.value || '').trim();
      if (!title || !body) return;

      const cur = loadPolicyState();
      const existing = cur.modules.find(m => m.title.toLowerCase() === title.toLowerCase());
      if (existing) {
        existing.title = title;
        existing.version = version;
        existing.target = target;
        existing.tag = tag;
        existing.body = body;
      } else {
        cur.modules.push({
          id: 'pol-' + Date.now(),
          title,
          version,
          target,
          tag,
          body
        });
      }
      savePolicyState(cur);
      renderPolicyCompletionLogUI();
      if (typeof showToast === 'function') {
        try { showToast(`Saved "${title}" (${version}) — will prompt on next login until acknowledged.`); } catch (_) {}
      }
    });
  }

  if (retrainBtn && !retrainBtn.dataset.wired) {
    retrainBtn.dataset.wired = '1';
    retrainBtn.addEventListener('click', () => {
      const cur = loadPolicyState();
      cur.modules = cur.modules.map(m => {
        const parts = String(m.version || 'v1.0').match(/^(.*?)(\d+)$/);
        const nextVer = parts ? `${parts[1]}${Number(parts[2]) + 1}` : `${m.version || 'v1.0'}-retrain`;
        return { ...m, version: nextVer };
      });
      savePolicyState(cur);
      renderPolicyCompletionLogUI();
      if (typeof showToast === 'function') {
        try { showToast('Bumped module versions — users will be prompted to complete retraining on next login.'); } catch (_) {}
      }
    });
  }
}

setInterval(() => {
  if (document.getElementById("kms-help-root")) wirePolicyUpdateControls();
  if (getActiveSessionUser() && !document.getElementById('kms-version-policy-modal')) {
    const pending = getUnacknowledgedModulesForActiveUser();
    if (pending.length) {
      showVersionedPolicyPopup(false);
    }
  }
}, 800);


const LOGIN_ALERT_DISMISS_KEY = 'kms_login_alert_dismissed_v1';

function getTodayDateKey() {
  try {
    return new Date().toISOString().slice(0, 10);
  } catch (_) {
    return 'today';
  }
}

function getRoleRelevantAlerts() {
  const user = getActiveSessionUser();
  if (!user) return [];
  const role = user.role;
  const isMgr = role === 'MANAGER' || role === 'ADMIN';
  const today = getTodayDateKey();
  const dismissedMap = (() => {
    try { return JSON.parse(localStorage.getItem(LOGIN_ALERT_DISMISS_KEY) || '{}'); } catch (_) { return {}; }
  })();
  const userDismissed = dismissedMap[user.key] || {};

  const items = [];

  // 1. Unacknowledged versioned policy/training modules (highest priority)
  const unacked = getUnacknowledgedModulesForActiveUser();
  unacked.forEach(m => {
    items.push({
      id: 'policy:' + m.id + ':' + (m.version || 'v1.0'),
      kind: 'policy',
      badge: 'REQUIRED UPDATE · ' + (m.version || 'v1.0'),
      title: m.title,
      body: m.body,
      mustAck: true,
      modId: m.id,
      version: m.version || 'v1.0'
    });
  });

  // 2. Announcements from state (filtered by role if targetRole is set)
  try {
    const anns = (typeof state !== 'undefined' && Array.isArray(state.announcements)) ? state.announcements : [];
    anns.forEach(ann => {
      const target = String(ann.targetRole || ann.target || 'ALL').toUpperCase();
      const allowed = target === 'ALL' || target === role || (target === 'MANAGER' && isMgr);
      if (!allowed) return;
      const alertId = 'ann:' + (ann.id || ann.title);
      if (userDismissed[alertId] === today) return;
      items.push({
        id: alertId,
        kind: 'announcement',
        badge: String(ann.priority || 'NOTICE').toUpperCase(),
        title: ann.title || 'Kitchen Announcement',
        body: ann.body || '',
        mustAck: false
      });
    });
  } catch (_) {}

  // 3. Auto holiday & order announcements if available
  try {
    if (typeof getAutoHolidayAndOrderAnnouncements === 'function') {
      const autoList = getAutoHolidayAndOrderAnnouncements(today) || [];
      autoList.forEach((ann, idx) => {
        const alertId = 'auto:' + (ann.id || idx);
        if (userDismissed[alertId] === today) return;
        items.push({
          id: alertId,
          kind: 'holiday',
          badge: 'SCHEDULE / HOLIDAY',
          title: ann.title || 'Schedule Notice',
          body: ann.body || '',
          mustAck: false
        });
      });
    }
  } catch (_) {}

  // 4. Pending purchase orders for Managers & Admins
  if (isMgr) {
    try {
      const pos = (typeof state !== 'undefined' && Array.isArray(state.purchaseOrders)) ? state.purchaseOrders : [];
      const pendingPOs = pos.filter(p => p && p.status === 'requested');
      if (pendingPOs.length) {
        const poAlertId = 'pending-pos:' + pendingPOs.length + ':' + today;
        if (userDismissed[poAlertId] !== today) {
          items.push({
            id: poAlertId,
            kind: 'pending_po',
            badge: 'PENDING PO APPROVAL',
            title: pendingPOs.length + ' Purchase Request' + (pendingPOs.length === 1 ? '' : 's') + ' Awaiting Approval',
            body: pendingPOs.map(p => (p.po_number || p.id || 'PO') + ' (' + (p.vendor || 'Vendor') + ')').join(', '),
            mustAck: false
          });
        }
      }
    } catch (_) {}
  }

  return items;
}

function showRoleLoginBriefingPopup() {
  const user = getActiveSessionUser();
  if (!user) return;
  if (document.getElementById('kms-role-briefing-modal')) return;
  const alerts = getRoleRelevantAlerts();
  if (!alerts.length) return;

  const modal = document.createElement('div');
  modal.id = 'kms-role-briefing-modal';
  modal.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4';
  modal.innerHTML = `
    <div class="bg-white text-slate-900 rounded-xl shadow-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-5 space-y-4 border border-slate-200">
      <div class="flex items-start justify-between gap-3 border-b pb-3">
        <div>
          <div class="text-xs font-extrabold uppercase tracking-wider text-[#b3122b]">${user.role} Shift &amp; Update Briefing</div>
          <h2 class="text-lg font-extrabold text-[#1b365d]">Important Updates for ${user.name} (${alerts.length})</h2>
        </div>
        <button type="button" id="kms-close-briefing-modal" class="px-2.5 py-1 rounded text-xs font-bold bg-slate-100 hover:bg-slate-200">Close</button>
      </div>
      <div class="space-y-2.5">
        ${alerts.map(item => `
          <div class="p-3 rounded-lg border border-slate-200 bg-slate-50 space-y-1">
            <div class="flex items-center justify-between gap-2">
              <div class="font-bold text-sm text-[#1b365d]">${item.title}</div>
              <span class="text-[11px] font-bold px-2 py-0.5 rounded ${item.mustAck ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-900'}">${item.badge}</span>
            </div>
            <p class="text-xs text-slate-700 leading-relaxed">${item.body}</p>
            ${item.mustAck ? `
              <label class="flex items-center gap-2 text-xs font-semibold pt-1 cursor-pointer">
                <input type="checkbox" class="kms-briefing-ack-check" data-mod-id="${item.modId}" data-version="${item.version}" checked />
                <span>Acknowledge &amp; log completion (${item.version})</span>
              </label>
            ` : ''}
          </div>
        `).join('')}
      </div>
      <div class="flex items-center justify-end gap-2 pt-2 border-t">
        <button type="button" id="kms-confirm-briefing-modal" class="px-4 py-2 rounded-lg text-xs font-bold bg-[#1b365d] text-white">
          Acknowledge &amp; Continue
        </button>
      </div>
    </div>`;
  document.body.appendChild(modal);

  const dismissNonRequired = () => {
    const today = getTodayDateKey();
    let map = {};
    try { map = JSON.parse(localStorage.getItem(LOGIN_ALERT_DISMISS_KEY) || '{}'); } catch (_) {}
    map[user.key] = map[user.key] || {};
    alerts.forEach(a => {
      if (!a.mustAck) map[user.key][a.id] = today;
    });
    localStorage.setItem(LOGIN_ALERT_DISMISS_KEY, JSON.stringify(map));
  };

  document.getElementById('kms-close-briefing-modal')?.addEventListener('click', () => {
    dismissNonRequired();
    modal.remove();
  });

  document.getElementById('kms-confirm-briefing-modal')?.addEventListener('click', () => {
    const ackChecks = [...modal.querySelectorAll('.kms-briefing-ack-check:checked')];
    if (ackChecks.length) {
      const cur = loadPolicyState();
      cur.acksByUser[user.key] = cur.acksByUser[user.key] || {};
      const nowIso = new Date().toISOString();
      ackChecks.forEach(el => {
        const modId = el.getAttribute('data-mod-id');
        const version = el.getAttribute('data-version') || 'v1.0';
        cur.acksByUser[user.key][modId] = version;
        const mod = cur.modules.find(x => x.id === modId);
        cur.completionLogs.unshift({
          userKey: user.key,
          userName: user.name,
          role: user.role,
          moduleId: modId,
          moduleTitle: (mod && mod.title) || modId,
          version,
          completedAt: nowIso
        });
        if (typeof logActivity === 'function') {
          try {
            logActivity('TRAINING_ACK', `${user.name} (${user.role}) acknowledged "${(mod && mod.title) || modId}" [${version}]`);
          } catch (_) {}
        }
      });
      cur.completionLogs = cur.completionLogs.slice(0, 200);
      savePolicyState(cur);
      renderPolicyCompletionLogUI();
    }
    dismissNonRequired();
    modal.remove();
  });
}

setInterval(() => {
  if (getActiveSessionUser() && !document.getElementById('kms-role-briefing-modal') && !document.getElementById('kms-version-policy-modal')) {
    const items = getRoleRelevantAlerts();
    if (items.length) {
      showRoleLoginBriefingPopup();
    }
  }
}, 1200);


// === KMS_TRAINING_CENTER_V3 ===
const TC_STORAGE_KEY = 'kms_training_center_v3';

const TC_DEFAULT_MODULES = [
  {
    id: 'tc-shift-hygiene',
    title: '1. Butler Shift Flow, Hygiene & Floor Safety',
    version: 'v1.0',
    targetRole: 'ALL',
    body: 'Mon/Tue/Wed/Fri shifts run 8:30 AM–2:30 PM (breaks 10:30–10:45 AM & 1:30–1:45 PM; lunch service 11:30 AM–12:30 PM). Thursday is prep, inventory & admin. Wear closed-toe non-slip shoes, hair restraint, and plain band ring only. Wash hands 20 seconds, wear gloves for ready-to-eat food, stay home until 24 hrs symptom-free if ill, use only the back-alley ashcan for smoking (followed by a 20s handwash), and call out "Behind," "Hot," or "Sharp."',
    question: 'How long must you wash hands before handling food or after returning from a break?',
    options: ['10 seconds', '20 seconds', '5 seconds'],
    correctIndex: 1
  },
  {
    id: 'tc-temps-cooling',
    title: '2. Temperatures, 2-Stage Cooling & Serving Line',
    version: 'v1.0',
    targetRole: 'ALL',
    body: 'Commercial Danger Zone is 41°F–135°F. Hold cold food/salad bar ≤ 41°F (walk-in target 33°F–40°F; freezer ≤ 0°F) and hot food ≥ 135°F. Minimum internal cook/reheat temps (15 sec): 165°F poultry & reheats, 155°F ground meat, 145°F whole cuts. Cool hot TCS food 135°F → 70°F within 2 hours, then ≤ 41°F within 6 hours total using shallow 2-inch pans or ice baths. Never mix fresh food into old serving pans.',
    question: 'What is the ServSafe Temperature Danger Zone?',
    options: ['41°F – 135°F', '32°F – 100°F', '50°F – 165°F'],
    correctIndex: 0
  },
  {
    id: 'tc-sink-storage-fifo',
    title: '3. 3-Compartment Sink, Walk-In Order & Day-Dot FIFO',
    version: 'v1.0',
    targetRole: 'ALL',
    body: '3-Sink steps: 1) Scrape → 2) Wash (≥ 110°F soapy water) → 3) Rinse → 4) Sanitize (Quat 200–400 ppm or Chlorine 50–100 ppm verified with test strips, 30–60 sec) → 5) Air-dry only (never towel-dry). Walk-in shelf order top-to-bottom: Ready-to-Eat/produce → seafood/whole cuts → ground meat → raw poultry on BOTTOM. Store dry goods ≥ 6 inches off the floor. Use FIFO and 4-part Day-Dot labels (Item Name, Prep/Open Date, Use-By ≤ 7 days incl. Day 1, Initials); never store leftovers in open metal cans.',
    question: 'Which item belongs strictly on the BOTTOM shelf of the walk-in cooler?',
    options: ['Washed salad greens', 'Cooked leftovers', 'Raw poultry'],
    correctIndex: 2
  },
  {
    id: 'tc-kms-daily-ops',
    title: '4. Daily KMS Logs, Maintenance & Tablet Security',
    version: 'v1.0',
    targetRole: 'STAFF',
    body: 'Log Store-Use pulls and Waste/Spoilage ("Crack") in real time so stock stays accurate. Pull next-day frozen items to thaw at ≤ 41°F in the walk-in. Complete weekly Friday deep clean & fryer boil-out, and monthly 32°F ice-water thermometer calibration. Use your own PIN and lock the shared tablet whenever stepping away.',
    question: 'How should probe thermometers be calibrated each month?',
    options: ['In a 32°F ice-water bath', 'In room-temperature air', 'Under cold tap water'],
    correctIndex: 0
  },
  {
    id: 'tc-manager-inventory-coaching',
    title: '5. Friday Blind Counts, 3rd-Friday Orders & Coaching',
    version: 'v1.0',
    targetRole: 'MANAGER',
    body: 'Run weekly Friday physical counts to reconcile dry, cold, and frozen stock. Consolidate menu demand and 30-day par levels by vendor and finalize monthly orders by the 3rd Friday of each month. Coach new staff and volunteers using the progressive method: "Watch me → Work with me → Now I will watch you."',
    question: 'When are monthly bulk vendor orders finalized?',
    options: ['Last day of the month', '3rd Friday of the month', '1st Monday of the month'],
    correctIndex: 1
  }
];

function tcLoad() {
  const fallback = { modules: TC_DEFAULT_MODULES.slice(), acks: {}, retrain: {}, logs: [] };
  try {
    const raw = localStorage.getItem(TC_STORAGE_KEY);
    if (!raw) return fallback;
    const d = JSON.parse(raw);
    return {
      modules: Array.isArray(d.modules) && d.modules.length ? d.modules : fallback.modules,
      acks: d.acks && typeof d.acks === 'object' ? d.acks : {},
      retrain: d.retrain && typeof d.retrain === 'object' ? d.retrain : {},
      logs: Array.isArray(d.logs) ? d.logs : []
    };
  } catch (_) {
    return fallback;
  }
}

function tcSave(data) {
  localStorage.setItem(TC_STORAGE_KEY, JSON.stringify(data));
}

function tcCurrentUser() {
  try {
    const lockEl = document.getElementById('lock-screen') || document.getElementById('pin-lock-overlay');
    if (lockEl && !lockEl.classList.contains('hidden')) return null;
    if (typeof state !== 'undefined' && state && (state.isLocked || state.locked)) return null;
    const u = (typeof getActiveUser === 'function' ? getActiveUser() : null) || (typeof state !== 'undefined' ? state.currentUser : null);
    if (!u || !(u.id || u.username || u.name)) return null;
    return {
      key: String(u.id || u.username || u.name),
      name: String(u.name || u.username || 'User'),
      role: String(u.role || 'VOLUNTEER').toUpperCase()
    };
  } catch (_) {
    return null;
  }
}

function tcModuleAppliesToRole(mod, role) {
  const t = String(mod.targetRole || 'ALL').toUpperCase();
  const r = String(role || 'VOLUNTEER').toUpperCase();
  if (t === 'ALL') return true;
  if (t === r) return true;
  if (t === 'STAFF' && (r === 'STAFF' || r === 'MANAGER' || r === 'ADMIN')) return true;
  if (t === 'MANAGER' && (r === 'MANAGER' || r === 'ADMIN')) return true;
  return false;
}

function tcPendingForAccount(userKey, role, data) {
  const acks = data.acks[userKey] || {};
  const forced = new Set(data.retrain[userKey] || []);
  return data.modules.filter(m => {
    const isForced = forced.has(m.id);
    if (!isForced && !tcModuleAppliesToRole(m, role)) return false;
    return isForced || acks[m.id] !== (m.version || 'v1.0');
  });
}

function tcRecordCompletion(user, mod) {
  const data = tcLoad();
  data.acks[user.key] = data.acks[user.key] || {};
  data.acks[user.key][mod.id] = mod.version || 'v1.0';
  if (Array.isArray(data.retrain[user.key])) {
    data.retrain[user.key] = data.retrain[user.key].filter(id => id !== mod.id);
  }
  data.logs.unshift({
    userKey: user.key,
    userName: user.name,
    role: user.role,
    moduleId: mod.id,
    moduleTitle: mod.title,
    version: mod.version || 'v1.0',
    completedAt: new Date().toISOString()
  });
  data.logs = data.logs.slice(0, 300);
  tcSave(data);
  if (typeof logActivity === 'function') {
    try { logActivity('TRAINING_COMPLETE', `${user.name} (${user.role}) completed "${mod.title}" [${mod.version || 'v1.0'}]`); } catch (_) {}
  }
}

function tcOpenLoginPopup(forceAll = false) {
  const user = tcCurrentUser();
  if (!user) return;
  if (document.getElementById('tc-login-modal')) return;
  const data = tcLoad();
  const list = forceAll
    ? data.modules.filter(m => tcModuleAppliesToRole(m, user.role) || (data.retrain[user.key] || []).includes(m.id))
    : tcPendingForAccount(user.key, user.role, data);
  if (!list.length) return;

  const modal = document.createElement('div');
  modal.id = 'tc-login-modal';
  modal.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4';
  modal.innerHTML = `
    <div class="bg-white text-slate-900 rounded-xl shadow-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-5 space-y-4 border border-slate-200">
      <div class="flex items-start justify-between gap-3 border-b pb-3">
        <div>
          <div class="text-xs font-extrabold uppercase tracking-wider text-[#b3122b]">Required Training &amp; Retraining</div>
          <h2 class="text-lg font-extrabold text-[#1b365d]">${user.name} (${user.role}) — ${list.length} Pending Module${list.length === 1 ? '' : 's'}</h2>
        </div>
        <button type="button" id="tc-modal-close" class="px-2.5 py-1 rounded text-xs font-bold bg-slate-100 hover:bg-slate-200">Close</button>
      </div>
      <div class="space-y-3">
        ${list.map(m => `
          <div class="p-3.5 rounded-lg border border-slate-200 bg-slate-50 space-y-2" data-tc-card="${m.id}">
            <div class="flex items-center justify-between gap-2">
              <div class="font-bold text-sm text-[#1b365d]">${m.title}</div>
              <span class="text-[11px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-900">${m.version || 'v1.0'}</span>
            </div>
            <p class="text-xs text-slate-700 leading-relaxed">${m.body}</p>
            ${m.question && Array.isArray(m.options) && m.options.length ? `
              <div class="pt-1 border-t border-slate-200 space-y-1">
                <div class="text-xs font-bold text-slate-800">Quick Check: ${m.question}</div>
                <div class="flex flex-wrap gap-2">
                  ${m.options.map((opt, idx) => `
                    <label class="flex items-center gap-1.5 text-xs bg-white px-2 py-1 rounded border border-slate-200 cursor-pointer">
                      <input type="radio" name="tc-q-${m.id}" value="${idx}" />
                      <span>${opt}</span>
                    </label>
                  `).join('')}
                </div>
              </div>
            ` : ''}
            <label class="flex items-center gap-2 text-xs font-semibold pt-1 cursor-pointer">
              <input type="checkbox" class="tc-modal-ack" data-mod-id="${m.id}" />
              <span>I understand and agree to follow this standard</span>
            </label>
            <div class="tc-card-err text-[11px] font-bold text-red-700 hidden"></div>
          </div>
        `).join('')}
      </div>
      <div class="flex items-center justify-end gap-2 pt-2 border-t">
        <button type="button" id="tc-modal-submit" class="px-4 py-2 rounded-lg text-xs font-bold bg-[#1b365d] text-white">Submit &amp; Log Completion</button>
      </div>
    </div>`;
  document.body.appendChild(modal);

  document.getElementById('tc-modal-close')?.addEventListener('click', () => modal.remove());
  document.getElementById('tc-modal-submit')?.addEventListener('click', () => {
    let allValid = true;
    list.forEach(m => {
      const card = modal.querySelector(`[data-tc-card="${m.id}"]`);
      const errEl = card?.querySelector('.tc-card-err');
      const ack = card?.querySelector('.tc-modal-ack')?.checked;
      let errMsg = '';
      if (!ack) errMsg = 'Please check the acknowledgment box.';
      if (!errMsg && m.question && Array.isArray(m.options) && m.options.length) {
        const picked = card?.querySelector(`input[name="tc-q-${m.id}"]:checked`);
        if (!picked) errMsg = 'Please answer the Quick Check question.';
        else if (Number(picked.value) !== Number(m.correctIndex || 0)) errMsg = 'Check your answer against the standard above and try again.';
      }
      if (errMsg) {
        allValid = false;
        if (errEl) { errEl.textContent = errMsg; errEl.classList.remove('hidden'); }
      } else if (errEl) {
        errEl.classList.add('hidden');
      }
    });
    if (!allValid) return;
    list.forEach(m => tcRecordCompletion(user, m));
    modal.remove();
    if (typeof window.__hydrateTrainingCenter === 'function') window.__hydrateTrainingCenter();
  });
}

window.__hydrateTrainingCenter = function() {
  const root = document.getElementById('kms-help-root');
  if (!root) return;
  const user = tcCurrentUser() || { key: 'guest', name: 'Guest', role: 'VOLUNTEER' };
  const data = tcLoad();

  // Subtabs
  root.querySelectorAll('.tc-subtab').forEach(btn => {
    btn.onclick = () => {
      const target = btn.getAttribute('data-tc-tab');
      root.querySelectorAll('.tc-subtab').forEach(b => {
        const active = b.getAttribute('data-tc-tab') === target;
        b.className = 'tc-subtab px-3 py-1.5 rounded-lg text-xs font-bold ' + (active ? 'bg-[#1b365d] text-white' : 'bg-slate-100 text-slate-800');
      });
      root.querySelectorAll('.tc-panel').forEach(p => p.classList.toggle('hidden', p.id !== 'tc-panel-' + target));
    };
  });

  const openBtn = document.getElementById('tc-open-popup-btn');
  if (openBtn) openBtn.onclick = () => tcOpenLoginPopup(true);

  // 1. My Training grid
  const myGrid = document.getElementById('tc-my-modules-grid');
  if (myGrid) {
    const acks = data.acks[user.key] || {};
    const forced = new Set(data.retrain[user.key] || []);
    const mods = data.modules.filter(m => forced.has(m.id) || tcModuleAppliesToRole(m, user.role));
    myGrid.innerHTML = mods.map(m => {
      const ver = m.version || 'v1.0';
      const needsRetrain = forced.has(m.id);
      const isDone = !needsRetrain && acks[m.id] === ver;
      return `
        <div class="kms-card p-3.5 space-y-2 border border-[var(--line)]">
          <div class="flex items-center justify-between gap-2">
            <div class="font-bold text-[#1b365d]">${m.title}</div>
            <span class="text-[11px] font-bold px-2 py-0.5 rounded ${needsRetrain ? 'bg-red-100 text-red-800' : (isDone ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800')}">
              ${needsRetrain ? 'Retraining Required' : (isDone ? 'Completed · ' + ver : 'Pending · ' + ver)}
            </span>
          </div>
          <p class="opacity-85 leading-relaxed">${m.body}</p>
          <div class="pt-1">
            <button type="button" class="tc-complete-one px-3 py-1 rounded text-[11px] font-bold bg-[#1b365d] text-white" data-mod-id="${m.id}">
              ${isDone ? 'Review / Re-Acknowledge' : 'Complete & Log'}
            </button>
          </div>
        </div>`;
    }).join('');
    myGrid.querySelectorAll('.tc-complete-one').forEach(btn => {
      btn.onclick = () => {
        const mod = tcLoad().modules.find(x => x.id === btn.getAttribute('data-mod-id'));
        if (mod) { tcRecordCompletion(user, mod); window.__hydrateTrainingCenter(); }
      };
    });
  }

  // 2. Per-Account Train / Retrain Matrix (Managers & Admins)
  const modSelect = document.getElementById('tc-assign-mod-select');
  const matrixEl = document.getElementById('tc-account-matrix');
  if (modSelect && matrixEl) {
    modSelect.innerHTML = `<option value="__ALL__">All Role Modules</option>` + data.modules.map(m => `<option value="${m.id}">${m.title} (${m.version || 'v1.0'})</option>`).join('');
    const users = (typeof state !== 'undefined' && Array.isArray(state.users) && state.users.length) ? state.users : [user];

    matrixEl.innerHTML = `
      <table class="w-full text-xs border-collapse">
        <thead>
          <tr class="border-b border-[var(--line)] text-left text-[11px] uppercase opacity-75">
            <th class="py-2 pr-3">Account</th>
            <th class="py-2 pr-3">Role</th>
            <th class="py-2 pr-3">Status</th>
            <th class="py-2 text-right">Action</th>
          </tr>
        </thead>
        <tbody>
          ${users.map(u => {
            const uKey = String(u.id || u.username || u.name);
            const uRole = String(u.role || 'VOLUNTEER').toUpperCase();
            const pending = tcPendingForAccount(uKey, uRole, data);
            const badge = pending.length
              ? `<span class="px-2 py-0.5 rounded font-bold bg-amber-100 text-amber-900">${pending.length} Pending / Retrain</span>`
              : `<span class="px-2 py-0.5 rounded font-bold bg-emerald-100 text-emerald-800">Up to Date</span>`;
            return `
              <tr class="border-b border-[var(--line)]">
                <td class="py-2 pr-3 font-bold text-[#1b365d]">${u.name || u.username || uKey}</td>
                <td class="py-2 pr-3">${uRole}</td>
                <td class="py-2 pr-3">${badge}</td>
                <td class="py-2 text-right">
                  <button type="button" class="tc-retrain-user px-2.5 py-1 rounded text-[11px] font-bold bg-[#b3122b] text-white" data-u-key="${uKey}" data-u-role="${uRole}">
                    Assign / Retrain Next Login
                  </button>
                </td>
              </tr>`;
          }).join('')}
        </tbody>
      </table>`;

    matrixEl.querySelectorAll('.tc-retrain-user').forEach(btn => {
      btn.onclick = () => {
        const uKey = btn.getAttribute('data-u-key');
        const uRole = btn.getAttribute('data-u-role');
        const chosen = modSelect.value;
        const cur = tcLoad();
        const existing = new Set(cur.retrain[uKey] || []);
        if (chosen === '__ALL__') {
          cur.modules.filter(m => tcModuleAppliesToRole(m, uRole)).forEach(m => existing.add(m.id));
        } else {
          existing.add(chosen);
        }
        cur.retrain[uKey] = [...existing];
        tcSave(cur);
        window.__hydrateTrainingCenter();
        if (typeof showToast === 'function') try { showToast('Retraining assigned — will pop up on next login.'); } catch (_) {}
      };
    });

    const retrainAllBtn = document.getElementById('tc-retrain-all-btn');
    if (retrainAllBtn) {
      retrainAllBtn.onclick = () => {
        const chosen = modSelect.value;
        const cur = tcLoad();
        users.forEach(u => {
          const uKey = String(u.id || u.username || u.name);
          const uRole = String(u.role || 'VOLUNTEER').toUpperCase();
          const set = new Set(cur.retrain[uKey] || []);
          if (chosen === '__ALL__') {
            cur.modules.filter(m => tcModuleAppliesToRole(m, uRole)).forEach(m => set.add(m.id));
          } else {
            const m = cur.modules.find(x => x.id === chosen);
            if (m && tcModuleAppliesToRole(m, uRole)) set.add(m.id);
          }
          cur.retrain[uKey] = [...set];
        });
        tcSave(cur);
        window.__hydrateTrainingCenter();
        if (typeof showToast === 'function') try { showToast('Retraining queued for all matching accounts.'); } catch (_) {}
      };
    }
  }

  // 3. Add / Edit Modules list & form
  const modListEl = document.getElementById('tc-manage-modules-list');
  if (modListEl) {
    modListEl.innerHTML = data.modules.map(m => `
      <div class="p-2.5 rounded-lg border border-[var(--line)] flex flex-wrap items-center justify-between gap-2">
        <div>
          <div class="font-bold text-[#1b365d]">${m.title} <span class="opacity-70">[${m.version || 'v1.0'} · ${m.targetRole || 'ALL'}]</span></div>
          <div class="opacity-75 line-clamp-1">${m.body}</div>
        </div>
        <div class="flex gap-1.5">
          <button type="button" class="tc-edit-btn px-2.5 py-1 rounded text-[11px] font-bold bg-blue-50 text-blue-900" data-id="${m.id}">Edit</button>
          <button type="button" class="tc-del-btn px-2.5 py-1 rounded text-[11px] font-bold bg-red-50 text-red-800" data-id="${m.id}">Delete</button>
        </div>
      </div>`).join('');

    modListEl.querySelectorAll('.tc-edit-btn').forEach(btn => {
      btn.onclick = () => {
        const m = tcLoad().modules.find(x => x.id === btn.getAttribute('data-id'));
        if (!m) return;
        document.getElementById('tc-edit-id').value = m.id;
        document.getElementById('tc-in-title').value = m.title || '';
        document.getElementById('tc-in-version').value = m.version || 'v1.0';
        document.getElementById('tc-in-role').value = m.targetRole || 'ALL';
        document.getElementById('tc-in-body').value = m.body || '';
        document.getElementById('tc-in-question').value = m.question || '';
        document.getElementById('tc-in-options').value = Array.isArray(m.options) ? m.options.join(' | ') : '';
        document.getElementById('tc-in-answer').value = Number(m.correctIndex || 0);
      };
    });

    modListEl.querySelectorAll('.tc-del-btn').forEach(btn => {
      btn.onclick = () => {
        const cur = tcLoad();
        cur.modules = cur.modules.filter(x => x.id !== btn.getAttribute('data-id'));
        tcSave(cur);
        window.__hydrateTrainingCenter();
      };
    });

    document.getElementById('tc-editor-reset').onclick = () => {
      document.getElementById('tc-edit-id').value = '';
      document.getElementById('tc-in-title').value = '';
      document.getElementById('tc-in-version').value = 'v1.0';
      document.getElementById('tc-in-role').value = 'ALL';
      document.getElementById('tc-in-body').value = '';
      document.getElementById('tc-in-question').value = '';
      document.getElementById('tc-in-options').value = '';
      document.getElementById('tc-in-answer').value = '0';
    };

    document.getElementById('tc-save-mod-btn').onclick = () => {
      const editId = document.getElementById('tc-edit-id').value.trim();
      const title = document.getElementById('tc-in-title').value.trim();
      let version = document.getElementById('tc-in-version').value.trim() || 'v1.0';
      const targetRole = document.getElementById('tc-in-role').value;
      const body = document.getElementById('tc-in-body').value.trim();
      const question = document.getElementById('tc-in-question').value.trim();
      const options = document.getElementById('tc-in-options').value.split('|').map(s => s.trim()).filter(Boolean);
      const correctIndex = Number(document.getElementById('tc-in-answer').value || 0);
      const bump = document.getElementById('tc-in-bump').checked;
      if (!title || !body) return;

      const cur = tcLoad();
      if (editId) {
        cur.modules = cur.modules.map(m => {
          if (m.id !== editId) return m;
          let nextVer = version;
          if (bump && nextVer === (m.version || 'v1.0')) {
            const match = nextVer.match(/^(.*?)(\d+)$/);
            nextVer = match ? `${match[1]}${Number(match[2]) + 1}` : nextVer + '.1';
          }
          return { ...m, title, version: nextVer, targetRole, body, question, options, correctIndex };
        });
      } else {
        cur.modules.push({ id: 'tc-' + Date.now(), title, version, targetRole, body, question, options, correctIndex });
      }
      tcSave(cur);
      document.getElementById('tc-editor-reset').click();
      window.__hydrateTrainingCenter();
      if (typeof showToast === 'function') try { showToast('Training module saved.'); } catch (_) {}
    };
  }

  // 4. Completion Log
  const logEl = document.getElementById('tc-audit-log-list');
  if (logEl) {
    logEl.innerHTML = data.logs.length
      ? data.logs.slice(0, 60).map(l => `
          <div class="p-2 rounded border border-[var(--line)] flex flex-wrap items-center justify-between gap-2">
            <span><strong>${l.userName}</strong> (${l.role}) completed <strong>${l.moduleTitle}</strong> <span class="font-bold">[${l.version}]</span></span>
            <span class="text-[11px] opacity-70">${new Date(l.completedAt).toLocaleString()}</span>
          </div>`).join('')
      : '<div class="opacity-65">No training completions logged yet.</div>';
  }
};

// Post-login check: trigger training popup only when unlocked and pending/retrain exists
setInterval(() => {
  const user = tcCurrentUser();
  if (!user) return;
  if (document.getElementById('tc-login-modal')) return;
  const pending = tcPendingForAccount(user.key, user.role, tcLoad());
  if (pending.length) {
    tcOpenLoginPopup(false);
  }
}, 1000);

// === STOCKROOM_74_AND_EXPAND_ROWS ===
document.addEventListener('click', (e) => {
  if (e.target?.closest?.('#btn-blind-add-10')) {
    if (!state.blindDraft) state.blindDraft = { zone: 'Stockroom', mode: 'blank30', blankRowsByZone: {} };
    if (!state.blindDraft.blankRowsByZone) state.blindDraft.blankRowsByZone = {};
    const z = state.blindDraft.zone || 'Stockroom';
    const rows = Array.isArray(state.blindDraft.blankRowsByZone[z]) ? state.blindDraft.blankRowsByZone[z] : [];
    while (rows.length < 25) rows.push({ name: '', unit: '', qty: '' });
    for (let i = 0; i < 10; i++) rows.push({ name: '', unit: '', qty: '' });
    state.blindDraft.blankRowsByZone[z] = rows;
    if (typeof saveState === 'function') saveState();
    if (typeof render === 'function') render();
    return;
  }
});

// === BLIND_REVIEW_RECONCILE_MODAL ===
(function wireBlindReviewReconcile() {
  if (window.__blindReviewReconcileWired) return;
  window.__blindReviewReconcileWired = true;

  function normName(s) {
    return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  }

  function buildReconcilePlan() {
    const draft = state.blindDraft || {};
    const activeItems = (state.items || []).filter(i => !i.discontinued);
    const plan = [];

    // Blank form rows across all zones
    const byZone = draft.blankRowsByZone || {};
    Object.entries(byZone).forEach(([zone, rows]) => {
      if (!Array.isArray(rows)) return;
      rows.forEach((r, idx) => {
        if (!r || !String(r.name || '').trim()) return;
        const rawQty = parseFloat(r.qty);
        if (isNaN(rawQty)) return;
        const rawName = String(r.name).trim();
        const rawUnit = String(r.unit || '').trim();
        const nKey = normName(rawName);

        // Match existing inventory item (prefer exact name, then same-zone partial, then global partial)
        let match = activeItems.find(i => normName(i.name) === nKey);
        if (!match) {
          match = activeItems.find(i => i.location === zone && (normName(i.name).includes(nKey) || nKey.includes(normName(i.name))));
        }

        const spec = typeof parsePackUnit === 'function' ? parsePackUnit(rawUnit) : { packQty: 1, baseUnit: rawUnit, container: '' };
        let finalQty = rawQty;
        let finalUnit = match ? (match.unit || rawUnit || 'each') : (rawUnit || 'each');
        let note = '';

        if (match && spec.packQty > 1) {
          const targetU = String(match.unit || '').toLowerCase();
          const tracksByContainer = spec.container && targetU.includes(spec.container.toLowerCase().replace(/s$/, ''));
          const tracksByBase = spec.baseUnit && targetU.includes(spec.baseUnit.toLowerCase().replace(/s$/, ''));
          if (!tracksByContainer && tracksByBase) {
            finalQty = Math.round(rawQty * spec.packQty * 100) / 100;
            note = `${rawQty} × ${rawUnit}`;
          }
        }

        plan.push({
          zone,
          idx,
          rawName,
          rawUnit,
          rawQty,
          finalQty,
          finalUnit,
          note,
          matchId: match ? match.id : null,
          matchName: match ? match.name : null,
          prevQty: match ? Number(match.on_hand || 0) : null
        });
      });
    });

    // Catalog counts fallback if blank form is empty
    if (!plan.length && draft.counts) {
      Object.entries(draft.counts).forEach(([id, val]) => {
        if (val === '' || val === undefined || val === null) return;
        const q = parseFloat(val);
        if (isNaN(q)) return;
        const item = activeItems.find(i => String(i.id) === String(id));
        if (!item) return;
        plan.push({
          zone: item.location || 'Stockroom',
          idx: -1,
          rawName: item.name,
          rawUnit: item.unit || 'each',
          rawQty: q,
          finalQty: q,
          finalUnit: item.unit || 'each',
          note: '',
          matchId: item.id,
          matchName: item.name,
          prevQty: Number(item.on_hand || 0)
        });
      });
    }

    return plan;
  }

  function openBlindReconcileModal() {
    const existing = document.getElementById('kms-blind-reconcile-modal');
    if (existing) existing.remove();

    const plan = buildReconcilePlan();
    if (!plan.length) {
      if (typeof showToast === 'function') showToast('Enter at least one counted item before reconciling.', 'warn');
      return;
    }

    const matchedCount = plan.filter(p => p.matchId).length;
    const newCount = plan.length - matchedCount;

    const modal = document.createElement('div');
    modal.id = 'kms-blind-reconcile-modal';
    modal.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-4';
    modal.innerHTML = `
      <div class="bg-white text-slate-900 rounded-xl shadow-2xl max-w-4xl w-full max-h-[88vh] flex flex-col border border-slate-200 overflow-hidden">
        <div class="px-5 py-3.5 bg-[#1b365d] text-white flex items-center justify-between gap-3">
          <div>
            <div class="text-[11px] font-extrabold uppercase tracking-wider text-amber-300">Physical Inventory Reconciliation</div>
            <h2 class="text-base font-black">Review &amp; Apply ${plan.length} Counted Line${plan.length === 1 ? '' : 's'} to Living Stock</h2>
          </div>
          <button type="button" id="kms-reconcile-close" class="px-2.5 py-1 rounded text-xs font-bold bg-white/15 hover:bg-white/25 text-white">Close</button>
        </div>

        <div class="px-5 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div class="flex flex-wrap gap-2">
            <span class="px-2.5 py-1 rounded font-bold bg-emerald-100 text-emerald-900">Update Existing: ${matchedCount}</span>
            <span class="px-2.5 py-1 rounded font-bold bg-blue-100 text-blue-900">New Items: ${newCount}</span>
          </div>
          <label class="flex items-center gap-2 font-semibold cursor-pointer">
            <input type="checkbox" id="kms-reconcile-create-new" checked />
            <span>Add unmatched lines as new Living Stock items</span>
          </label>
        </div>

        <div class="overflow-y-auto flex-1 px-5 py-3">
          <table class="w-full text-xs border-collapse">
            <thead class="sticky top-0 bg-white border-b-2 border-slate-300 text-left text-[11px] uppercase text-slate-600">
              <tr>
                <th class="py-2 pr-2">#</th>
                <th class="py-2 pr-2">Item</th>
                <th class="py-2 pr-2">Zone</th>
                <th class="py-2 pr-2">Action</th>
                <th class="py-2 pr-2 text-right">Current</th>
                <th class="py-2 text-right">New Count</th>
              </tr>
            </thead>
            <tbody>
              ${plan.map((p, i) => {
                const diff = p.matchId !== null ? Math.round((p.finalQty - p.prevQty) * 100) / 100 : null;
                const diffBadge = diff === null
                  ? '<span class="px-1.5 py-0.5 rounded bg-blue-100 text-blue-900 font-bold">NEW</span>'
                  : (diff === 0
                    ? '<span class="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-bold">MATCH</span>'
                    : `<span class="px-1.5 py-0.5 rounded ${diff > 0 ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-900'} font-bold">${diff > 0 ? '+' : ''}${diff}</span>`);
                return `
                  <tr class="border-b border-slate-200">
                    <td class="py-1.5 pr-2 text-slate-500">${i + 1}</td>
                    <td class="py-1.5 pr-2">
                      <div class="font-bold text-slate-900">${esc(p.rawName)}</div>
                      ${p.matchName && normName(p.matchName) !== normName(p.rawName) ? `<div class="text-[11px] text-slate-500">Matches: ${esc(p.matchName)}</div>` : ''}
                      ${p.note ? `<div class="text-[11px] text-emerald-700 font-semibold">${esc(p.note)}</div>` : ''}
                    </td>
                    <td class="py-1.5 pr-2 text-slate-600">${esc(p.zone)}</td>
                    <td class="py-1.5 pr-2">${diffBadge}</td>
                    <td class="py-1.5 pr-2 text-right text-slate-600">${p.prevQty !== null ? p.prevQty : '—'}</td>
                    <td class="py-1.5 text-right font-extrabold text-[#1b365d]">${p.finalQty} <span class="font-normal text-slate-600">${esc(p.finalUnit)}</span></td>
                  </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>

        <div class="px-5 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2">
          <button type="button" id="kms-reconcile-cancel" class="px-3.5 py-2 rounded-lg text-xs font-bold bg-slate-200 hover:bg-slate-300 text-slate-800">Cancel</button>
          <button type="button" id="kms-reconcile-apply" class="px-4 py-2 rounded-lg text-xs font-extrabold bg-emerald-600 hover:bg-emerald-700 text-white shadow">
            Apply ${plan.length} Count${plan.length === 1 ? '' : 's'} to Living Stock
          </button>
        </div>
      </div>`;

    document.body.appendChild(modal);

    const closeIt = () => modal.remove();
    modal.querySelector('#kms-reconcile-close')?.addEventListener('click', closeIt);
    modal.querySelector('#kms-reconcile-cancel')?.addEventListener('click', closeIt);

    modal.querySelector('#kms-reconcile-apply')?.addEventListener('click', () => {
      const createNew = Boolean(modal.querySelector('#kms-reconcile-create-new')?.checked);
      const user = (typeof getActiveUser === 'function' ? getActiveUser() : null) || { name: 'Admin' };
      const today = typeof localDateStr === 'function' ? localDateStr() : new Date().toISOString().slice(0, 10);
      let updated = 0;
      let created = 0;
      const auditRows = [];

      plan.forEach(p => {
        if (p.matchId) {
          const item = (state.items || []).find(i => i.id === p.matchId);
          if (item) {
            const before = Number(item.on_hand || 0);
            item.on_hand = p.finalQty;
            updated++;
            auditRows.push({ item_id: item.id, name: item.name, zone: p.zone, expected: before, counted: p.finalQty, unit: item.unit });
          }
        } else if (createNew) {
          const newId = typeof uid === 'function' ? uid('itm') : ('itm_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6));
          const skuNum = 300 + (state.items ? state.items.length : 0);
          const newItem = {
            id: newId,
            sku: 'STK-' + skuNum,
            name: p.rawName,
            location: p.zone || 'Stockroom',
            unit: p.rawUnit || 'each',
            on_hand: p.rawQty,
            par: Math.max(1, p.rawQty),
            order_freq: 'M',
            unit_price: 0,
            discontinued: false
          };
          state.items = state.items || [];
          state.items.push(newItem);
          created++;
          auditRows.push({ item_id: newId, name: newItem.name, zone: newItem.location, expected: 0, counted: newItem.on_hand, unit: newItem.unit });
        }
      });

      state.blindAudits = state.blindAudits || [];
      state.blindAudits.unshift({
        id: typeof uid === 'function' ? uid('aud') : ('aud_' + Date.now()),
        audit_date: today,
        auditor: user.name || 'Admin',
        zone: state.blindDraft?.zone || 'Stockroom',
        rows: auditRows
      });

      // Clear reconciled blank rows & catalog counts
      if (state.blindDraft) {
        state.blindDraft.blankRowsByZone = {};
        state.blindDraft.counts = {};
        state.blindDraft.revealed = false;
      }

      if (typeof logActivity === 'function') {
        try { logActivity('BLIND AUDIT', `Reconciled ${updated} existing and added ${created} new item(s) in ${state.blindDraft?.zone || 'Stockroom'}`); } catch (_) {}
      }
      if (typeof saveState === 'function') saveState();
      closeIt();
      if (typeof render === 'function') render();
      if (typeof showToast === 'function') showToast(`Reconciled! Updated ${updated} item(s) and added ${created} new item(s) to Living Stock.`);
    });
  }

  document.addEventListener('click', (e) => {
    const btn = e.target?.closest?.('#btn-review-blind, #btn-review-blind, #btn-blind-review');
    if (!btn) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    openBlindReconcileModal();
  }, true);
})();
// === EXEC_REPORT_CONTROLS_FIX ===
(function wireExecutiveReportControls() {
  if (window.__execReportControlsWired) return;
  window.__execReportControlsWired = true;

  const LABEL_TO_KEY = {"by month":"month","last 30 days":"30d","last 90 days":"90d","year-to-date":"ytd","last 12 months":"12m"};

  function copyWithFallback(text) {
    if (!text) return false;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      return true;
    } catch (_) {
      return true;
    }
  }

  function exportExecutiveReportCsv(root) {
    const title = (root.querySelector('h2')?.textContent || 'Executive Report').trim();
    const lines = [
      ['Report', title],
      ['Generated', new Date().toLocaleString()],
      ['Period Mode', state.reportRange || 'month'],
      ['Selected Month', state.reportMonth || ''],
      [],
      ['Section', 'Metric / Label', 'Value / Detail']
    ];
    root.querySelectorAll('.kms-card, [class*="rounded-xl"]').forEach(card => {
      if (card.querySelector('textarea')) return;
      const texts = [...card.querySelectorAll('div, p, li, h3')]
        .filter(el => el.children.length === 0 && el.textContent.trim())
        .map(el => el.textContent.trim());
      if (texts.length >= 2 && texts.length <= 5) {
        lines.push(['Metric', texts[0], texts.slice(1).join(' | ')]);
      }
    });
    const spendTbl = root.querySelector('#exec-report-spend-table');
    if (spendTbl) {
      lines.push([]);
      lines.push(['Spend Breakdown', 'Status / Type', 'Vendor / Reference', 'Details', 'Amount']);
      spendTbl.querySelectorAll('tbody tr, tfoot tr').forEach(tr => {
        const cols = [...tr.querySelectorAll('td')].map(td => td.textContent.trim());
        if (cols.length) lines.push(cols);
      });
    }
    const brief = (root.querySelector('textarea')?.value || root.querySelector('.print-only-brief')?.textContent || '').trim();
    if (brief) {
      lines.push([]);
      lines.push(['Funding Brief', brief, '']);
    }
    const csv = lines
      .map(row => row.map(cell => '"' + String(cell ?? '').replace(/"/g, '""') + '"').join(','))
      .join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `sa-butler-executive-report-${state.reportRange || 'month'}-${state.reportMonth || new Date().toISOString().slice(0, 7)}.csv`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  document.addEventListener('click', (e) => {
    const root = e.target?.closest?.('#exec-report-root');
    if (!root) return;

    // 1. Date Range Pills (By Month / Last 30 Days / Last 90 Days / Year-to-Date / Last 12 Months)
    const btn = e.target.closest('button');
    if (!btn) return;

    const attrVal = btn.getAttribute('data-rep-range') || btn.getAttribute('data-report-range') || btn.getAttribute('data-range') || btn.getAttribute('data-rep-range');
    const txtLower = (btn.textContent || '').trim().toLowerCase();

    if (attrVal || LABEL_TO_KEY[txtLower]) {
      e.preventDefault();
      e.stopImmediatePropagation();
      state.reportRange = attrVal || LABEL_TO_KEY[txtLower];
      if (typeof saveState === 'function') saveState();
      if (typeof render === 'function') render();
      return;
    }

    // 2. Copy Funding Brief / Copy Text
    if (txtLower.includes('copy funding brief') || txtLower === 'copy text' || btn.id.includes('copy')) {
      e.preventDefault();
      e.stopImmediatePropagation();
      const ta = root.querySelector('textarea');
      const text = (ta ? ta.value : (root.querySelector('.print-only-brief')?.textContent || '')).trim();
      if (copyWithFallback(text)) {
        if (typeof showToast === 'function') showToast('Funding / Grant Brief copied to clipboard!');
      } else if (typeof showToast === 'function') {
        showToast('No brief text found to copy.', 'warn');
      }
      return;
    }

    // 3. Export CSV
    if (txtLower.includes('export csv') || btn.id.includes('csv')) {
      e.preventDefault();
      e.stopImmediatePropagation();
      exportExecutiveReportCsv(root);
      if (typeof showToast === 'function') showToast('Executive report CSV downloaded.');
      return;
    }

    // 4. Print Report (Letter)
    if (btn.id === 'btn-print-exec-report' || txtLower.includes('print report')) {
      e.preventDefault();
      e.stopImmediatePropagation();
      document.body.classList.remove('printing-modal');
      setTimeout(() => window.print(), 60);
      return;
    }
  }, true);

  // 5. Month <select> dropdown inside Executive Report
  document.addEventListener('change', (e) => {
    const root = e.target?.closest?.('#exec-report-root');
    if (!root) return;
    const sel = e.target.closest('select');
    if (!sel) return;
    if (/^\d{4}-\d{2}$/.test(sel.value)) {
      e.stopImmediatePropagation();
      state.reportMonth = sel.value;
      state.reportRange = 'month';
      if (typeof saveState === 'function') saveState();
      if (typeof render === 'function') render();
    }
  }, true);
})();

// === AUTO_MIDNIGHT_DATE_REFRESH ===
(function watchDateRollover() {
  if (window.__kmsDateWatcher) return;
  window.__kmsDateWatcher = true;
  let lastSeenDate = typeof localDateStr === 'function' ? localDateStr() : new Date().toISOString().slice(0, 10);
  setInterval(() => {
    const nowDate = typeof localDateStr === 'function' ? localDateStr() : new Date().toISOString().slice(0, 10);
    if (nowDate !== lastSeenDate) {
      lastSeenDate = nowDate;
      if (typeof state !== 'undefined' && state) {
        state.selectedSheetDate = null;
        if (!state.reportRange || state.reportRange === 'month') {
          state.reportMonth = nowDate.slice(0, 7);
        }
      }
      if (typeof render === 'function') render();
    }
  }, 60000);
})();

// === SAFETY_DATE_PICKER_AND_HISTORY_UI ===
(function wireSafetyHistoryUI() {
  if (window.__safetyHistoryUIWired) return;
  window.__safetyHistoryUIWired = true;

  document.addEventListener('change', (e) => {
    if (e.target && e.target.id === 'safety-date-picker') {
      state.selectedSafetyDate = e.target.value || (typeof localDateStr === 'function' ? localDateStr() : '');
      if (typeof render === 'function') render();
    }
  });

  document.addEventListener('click', (e) => {
    if (e.target?.closest?.('#btn-safety-today')) {
      state.selectedSafetyDate = null;
      if (typeof render === 'function') render();
      return;
    }
    const mBtn = e.target?.closest?.('[data-safety-hist-month]');
    if (mBtn) {
      state._safetyHistMonth = mBtn.getAttribute('data-safety-hist-month') || 'ALL';
      if (typeof render === 'function') render();
      return;
    }
    const dBtn = e.target?.closest?.('[data-safety-open-date]');
    if (dBtn) {
      state.selectedSafetyDate = dBtn.getAttribute('data-safety-open-date');
      if (typeof render === 'function') render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });
})();


// === MENU_PLANNER_V2_HANDLERS ===
(function wireMenuPlannerV2() {
  if (window.__menuPlannerV2Wired) return;
  window.__menuPlannerV2Wired = true;

  function computeLearnedPortions(ds, mp) {
    const mealRef = mp ? (mp.recipe_id || mp.custom_title || '') : '';
    const circ = mp ? (mp.circumstance || 'Normal Day') : 'Normal Day';
    const pred = typeof forecastWeekday === 'function' ? forecastWeekday(ds, mealRef, circ) : 40;
    return Math.max(10, Math.ceil(((Number(pred) || 40) * 1.05) / 5) * 5);
  }

  function isManualPin(ds) {
    return Boolean(state._manualPlannedDates && state._manualPlannedDates[ds]);
  }

  function relearnUpcomingPlanned(includeManual = false) {
    const todayStr = typeof localDateStr === 'function' ? localDateStr() : new Date().toISOString().slice(0, 10);
    if (includeManual) state._manualPlannedDates = {};
    let updated = 0;
    (state.menuPlan || []).forEach(m => {
      if (!m || !m.service_date || m.service_date < todayStr) return;
      if (m.status === 'SERVED' || m.status === 'CLOSED') return;
      if (!m.recipe_id && m.menu_type !== 'LEFTOVERS' && /\bclosed\b/i.test(String(m.custom_title || ''))) return;
      if (!includeManual && isManualPin(m.service_date)) return;
      const learned = computeLearnedPortions(m.service_date, m);
      if (Number(m.planned_portions) !== learned) {
        m.planned_portions = learned;
        updated++;
      }
    });
    return updated;
  }

  function getOrCreateMenuEntry(ds) {
    state.menuPlan = Array.isArray(state.menuPlan) ? state.menuPlan : [];
    let mp = state.menuPlan.find(m => m.service_date === ds);
    if (!mp) {
      mp = {
        id: typeof uid === 'function' ? uid('mp') : ('mp_' + ds + '_' + Math.random().toString(36).slice(2, 6)),
        service_date: ds,
        recipe_id: '',
        custom_title: '',
        menu_type: 'RECIPE',
        planned_portions: computeLearnedPortions(ds, null),
        served_portions: null,
        status: 'PLANNED',
        circumstance: 'Normal Day',
        note: 'Daily Salad Bar · Milk / Iced Tea',
        logged_by: ''
      };
      state.menuPlan.push(mp);
      state.menuPlan.sort((a, b) => String(a.service_date || '').localeCompare(String(b.service_date || '')));
    }
    return mp;
  }

  document.addEventListener('click', (e) => {
    const root = e.target?.closest?.('#kms-menu-planner-root');
    if (!root) return;

    if (e.target.closest('#btn-menu-sheet-back')) {
      e.preventDefault();
      e.stopImmediatePropagation();
      state.selectedSheetDate = null;
      if (typeof render === 'function') render();
      return;
    }

    if (e.target.closest('#btn-mp-open-print-suite')) {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (typeof showMenuPrintSuiteModal === 'function') showMenuPrintSuiteModal('monthly', typeof localDateStr === 'function' ? localDateStr() : undefined);
      return;
    }

    if (e.target.closest('#btn-mp-open-bulk')) {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (typeof showBulkMenuModal === 'function') showBulkMenuModal();
      return;
    }

    const rangeBtn = e.target.closest('[data-mp-range]');
    if (rangeBtn) {
      e.preventDefault();
      e.stopImmediatePropagation();
      state.menuRange = rangeBtn.getAttribute('data-mp-range') || 'upcoming';
      if (typeof saveState === 'function') saveState();
      if (typeof render === 'function') render();
      return;
    }

    const sheetBtn = e.target.closest('[data-mp-sheet]');
    if (sheetBtn) {
      e.preventDefault();
      e.stopImmediatePropagation();
      state.selectedSheetDate = sheetBtn.getAttribute('data-mp-sheet');
      if (typeof render === 'function') render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const pwBtn = e.target.closest('[data-mp-print-week]');
    if (pwBtn) {
      e.preventDefault();
      e.stopImmediatePropagation();
      const ds = pwBtn.getAttribute('data-mp-print-week');
      if (typeof showMenuPrintSuiteModal === 'function') showMenuPrintSuiteModal('weekly', ds);
      return;
    }

    const closeBtn = e.target.closest('[data-mp-close]');
    if (closeBtn) {
      e.preventDefault();
      e.stopImmediatePropagation();
      const ds = closeBtn.getAttribute('data-mp-close');
      const reason = window.prompt('Reason for closing kitchen on ' + ds + ':', 'Closed — Holiday / No Service');
      if (reason === null) return;
      const mp = getOrCreateMenuEntry(ds);
      mp.status = 'CLOSED';
      mp.recipe_id = '';
      mp.menu_type = 'CLOSED';
      mp.custom_title = reason.trim() || 'Closed — No Hot Lunch Service';
      mp.planned_portions = 0;
      mp.served_portions = 0;
      if (typeof logActivity === 'function') { try { logActivity('MENU', 'Marked ' + ds + ' closed: ' + mp.custom_title); } catch (_) {} }
      if (typeof saveState === 'function') saveState();
      if (typeof render === 'function') render();
      if (typeof showToast === 'function') showToast('Marked ' + ds + ' as Closed (0 portions).');
      return;
    }

    const reopenBtn = e.target.closest('[data-mp-reopen]');
    if (reopenBtn) {
      e.preventDefault();
      e.stopImmediatePropagation();
      const ds = reopenBtn.getAttribute('data-mp-reopen');
      const mp = getOrCreateMenuEntry(ds);
      mp.status = 'PLANNED';
      mp.menu_type = 'RECIPE';
      mp.custom_title = '';
      mp.served_portions = null;
      if (state._manualPlannedDates) delete state._manualPlannedDates[ds];
      mp.planned_portions = computeLearnedPortions(ds, mp);
      if (typeof saveState === 'function') saveState();
      if (typeof render === 'function') render();
      if (typeof showToast === 'function') showToast('Reopened ' + ds + ' with learned planned portions (' + mp.planned_portions + ').');
      return;
    }

    const clrBtn = e.target.closest('[data-mp-clear]');
    if (clrBtn) {
      e.preventDefault();
      e.stopImmediatePropagation();
      const ds = clrBtn.getAttribute('data-mp-clear');
      const mp = (state.menuPlan || []).find(m => m.service_date === ds);
      if (mp) {
        mp.recipe_id = '';
        mp.custom_title = '';
        mp.menu_type = 'RECIPE';
        mp.status = 'PLANNED';
        mp.served_portions = null;
        mp.note = '';
        if (state._manualPlannedDates) delete state._manualPlannedDates[ds];
        mp.planned_portions = computeLearnedPortions(ds, mp);
        if (typeof saveState === 'function') saveState();
        if (typeof render === 'function') render();
        if (typeof showToast === 'function') showToast('Cleared menu assignment for ' + ds + '.');
      }
      return;
    }

    const editSrvBtn = e.target.closest('[data-mp-edit-served]');
    if (editSrvBtn) {
      e.preventDefault();
      e.stopImmediatePropagation();
      state._menuEditServedDate = editSrvBtn.getAttribute('data-mp-edit-served');
      if (typeof render === 'function') render();
      return;
    }

    // Log Served Attendance -> automatically re-learns upcoming open Planned portions
    const logSrvBtn = e.target.closest('[data-mp-log-served]');
    if (logSrvBtn) {
      e.preventDefault();
      e.stopImmediatePropagation();
      const ds = logSrvBtn.getAttribute('data-mp-log-served');
      const inp = root.querySelector(`[data-mp-served-input="${ds}"]`);
      const val = parseInt(inp ? inp.value : '', 10);
      if (isNaN(val) || val < 0) {
        if (typeof showToast === 'function') showToast('Enter the actual number of meals served first.', 'warn');
        if (inp) inp.focus();
        return;
      }
      const mp = getOrCreateMenuEntry(ds);
      const user = typeof getActiveUser === 'function' ? getActiveUser() : null;
      mp.served_portions = val;
      mp.status = 'SERVED';
      mp.logged_by = (user && user.name) || 'Staff';
      state._menuEditServedDate = '';
      const recalcCount = relearnUpcomingPlanned(false);
      if (typeof logActivity === 'function') { try { logActivity('SERVICE', 'Logged ' + val + ' served portions on ' + ds); } catch (_) {} }
      if (typeof saveState === 'function') saveState();
      if (typeof render === 'function') render();
      if (typeof showToast === 'function') {
        showToast('Logged ' + val + ' served meals for ' + ds + (recalcCount > 0 ? ` · Recalculated ${recalcCount} upcoming day(s)` : '') + '!');
      }
      return;
    }

  }, true);

  document.addEventListener('change', (e) => {
    const root = e.target?.closest?.('#kms-menu-planner-root');
    if (!root) return;

    // Recipe / Leftovers dropdown -> updates Planned from learned meal+weekday model unless pinned
    const recSel = e.target.closest('[data-mp-recipe]');
    if (recSel) {
      e.stopImmediatePropagation();
      const ds = recSel.getAttribute('data-mp-recipe');
      const val = recSel.value;
      const mp = getOrCreateMenuEntry(ds);
      if (val === '__LEFTOVERS__') {
        mp.recipe_id = '';
        mp.menu_type = 'LEFTOVERS';
        mp.custom_title = 'Leftovers';
      } else if (val) {
        const rec = (state.recipes || []).find(r => r.id === val);
        mp.recipe_id = val;
        mp.menu_type = 'RECIPE';
        mp.custom_title = rec ? rec.name : mp.custom_title;
      } else {
        mp.recipe_id = '';
        mp.menu_type = 'RECIPE';
        mp.custom_title = '';
      }
      if (mp.status === 'CLOSED') mp.status = 'PLANNED';
      if (!isManualPin(ds)) {
        mp.planned_portions = computeLearnedPortions(ds, mp);
      }
      if (typeof saveState === 'function') saveState();
      if (typeof render === 'function') render();
      return;
    }

    const noteInp = e.target.closest('[data-mp-note]');
    if (noteInp) {
      e.stopImmediatePropagation();
      const ds = noteInp.getAttribute('data-mp-note');
      const mp = getOrCreateMenuEntry(ds);
      mp.note = noteInp.value.trim();
      if (typeof saveState === 'function') saveState();
      return;
    }

    // Manual Planned override -> saves exact count & pins date from auto-overwrite
    const planInp = e.target.closest('[data-mp-planned]');
    if (planInp) {
      e.stopImmediatePropagation();
      const ds = planInp.getAttribute('data-mp-planned');
      const mp = getOrCreateMenuEntry(ds);
      const raw = String(planInp.value || '').trim();
      state._manualPlannedDates = state._manualPlannedDates || {};
      if (!raw) {
        delete state._manualPlannedDates[ds];
        mp.planned_portions = computeLearnedPortions(ds, mp);
      } else {
        mp.planned_portions = Math.max(0, parseInt(raw, 10) || 0);
        state._manualPlannedDates[ds] = true;
      }
      if (typeof saveState === 'function') saveState();
      if (typeof render === 'function') render();
      return;
    }

    // Condition dropdown -> recalculates learned Planned count for new condition unless pinned
    const circSel = e.target.closest('[data-mp-circ]');
    if (circSel) {
      e.stopImmediatePropagation();
      const ds = circSel.getAttribute('data-mp-circ');
      const mp = getOrCreateMenuEntry(ds);
      mp.circumstance = circSel.value || 'Normal Day';
      if (!isManualPin(ds)) {
        mp.planned_portions = computeLearnedPortions(ds, mp);
      }
      if (typeof saveState === 'function') saveState();
      if (typeof render === 'function') render();
    }
  }, true);

  // __autoRelearnOnDataEntry: keep upcoming unpinned Planned portions synced automatically after any bulk import or cloud load
  document.addEventListener('submit', (e) => {
    const form = e.target;
    if (form && (form.id === 'form-bulk-menu-paste' || form.id === 'form-bulk-menu-grid')) {
      setTimeout(() => {
        if (relearnUpcomingPlanned(false) > 0) {
          if (typeof saveState === 'function') saveState();
          if (typeof render === 'function') render();
        }
      }, 120);
    }
  });

  setTimeout(() => {
    try {
      if (relearnUpcomingPlanned(false) > 0) {
        if (typeof saveState === 'function') saveState();
        if (typeof render === 'function') render();
      }
    } catch (_) {}
  }, 2500);
})();


// === FORECASTING_V2_HANDLERS ===
(function wireForecastingV2() {
  if (window.__forecastingV2Wired) return;
  window.__forecastingV2Wired = true;

  function relearnFutureMenuPlans() {
    const todayStr = typeof localDateStr === 'function' ? localDateStr() : new Date().toISOString().slice(0, 10);
    let count = 0;
    (state.menuPlan || []).forEach(m => {
      if (!m || !m.service_date || m.service_date < todayStr) return;
      if (m.status === 'SERVED' || m.status === 'CLOSED') return;
      if (state._manualPlannedDates && state._manualPlannedDates[m.service_date]) return;
      const mealRef = m.recipe_id || m.custom_title || '';
      const circRef = m.circumstance || 'Normal Day';
      const pred = typeof forecastWeekday === 'function' ? forecastWeekday(m.service_date, mealRef, circRef) : 35;
      const learned = Math.max(10, Math.ceil(((Number(pred) || 35) * 1.05) / 5) * 5);
      if (Number(m.planned_portions) !== learned) {
        m.planned_portions = learned;
        count++;
      }
    });
    return count;
  }

  document.addEventListener('click', (e) => {
    const root = e.target?.closest?.('#kms-forecasting-root');
    if (!root) return;

    if (e.target.closest('#btn-fc-bulk-past')) {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (typeof showBulkMenuModal === 'function') showBulkMenuModal();
      return;
    }

    const histRangeBtn = e.target.closest('[data-fc-hist-range]');
    if (histRangeBtn) {
      e.preventDefault();
      e.stopImmediatePropagation();
      state._fcHistRange = histRangeBtn.getAttribute('data-fc-hist-range') || '7d';
      if (typeof render === 'function') render();
      return;
    }

    const modeBtn = e.target.closest('[data-fc-mode]');
    if (modeBtn) {
      e.preventDefault();
      e.stopImmediatePropagation();
      state._fcViewMode = modeBtn.getAttribute('data-fc-mode') || 'actuals';
      if (typeof render === 'function') render();
      return;
    }

    const hzBtn = e.target.closest('[data-fc-hz]');
    if (hzBtn) {
      e.preventDefault();
      e.stopImmediatePropagation();
      state.horizon = hzBtn.getAttribute('data-fc-hz') || 'days';
      if (typeof saveState === 'function') saveState();
      if (typeof render === 'function') render();
      return;
    }

    if (e.target.closest('#btn-fc-reset-whatif')) {
      e.preventDefault();
      e.stopImmediatePropagation();
      state._fcMealFilter = '';
      state._fcCircFilter = 'Normal Day';
      if (typeof render === 'function') render();
      return;
    }

    const editBtn = e.target.closest('[data-fc-edit-date]');
    if (editBtn) {
      e.preventDefault();
      e.stopImmediatePropagation();
      state._fcFormDate = editBtn.getAttribute('data-fc-edit-date');
      state._fcFormStatusOverride = '';
      if (typeof render === 'function') render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, true);

  document.addEventListener('change', (e) => {
    const root = e.target?.closest?.('#kms-forecasting-root');
    if (!root) return;

    if (e.target.id === 'fc-v2-date') {
      e.stopImmediatePropagation();
      state._fcFormDate = e.target.value;
      state._fcFormStatusOverride = '';
      if (typeof render === 'function') render();
      return;
    }

    if (e.target.id === 'fc-v2-status') {
      e.stopImmediatePropagation();
      state._fcFormStatusOverride = e.target.value;
      if (typeof render === 'function') render();
      return;
    }

    if (e.target.id === 'fc-v2-whatif-meal') {
      e.stopImmediatePropagation();
      state._fcMealFilter = e.target.value || '';
      if (typeof render === 'function') render();
      return;
    }

    if (e.target.id === 'fc-v2-whatif-circ') {
      e.stopImmediatePropagation();
      state._fcCircFilter = e.target.value || 'Normal Day';
      if (typeof render === 'function') render();
    }
  }, true);

  document.addEventListener('submit', (e) => {
    const form = e.target;
    if (!form || form.id !== 'form-fc-log-v2') return;
    e.preventDefault();
    e.stopImmediatePropagation();

    const fd = new FormData(form);
    const ds = String(fd.get('service_date') || '').trim();
    const status = String(fd.get('service_status') || 'SERVED');
    const circ = String(fd.get('circumstance') || 'Normal Day');
    const note = String(fd.get('note') || '').trim();
    if (!ds) return;

    state.menuPlan = Array.isArray(state.menuPlan) ? state.menuPlan : [];
    let mp = state.menuPlan.find(m => m.service_date === ds);
    if (!mp) {
      const pred = typeof forecastWeekday === 'function' ? forecastWeekday(ds, '', circ) : 35;
      mp = {
        id: typeof uid === 'function' ? uid('mp') : ('mp_' + ds),
        service_date: ds,
        recipe_id: '',
        custom_title: '',
        menu_type: 'RECIPE',
        planned_portions: Math.max(10, Math.ceil(((Number(pred) || 35) * 1.05) / 5) * 5),
        served_portions: null,
        status: 'PLANNED',
        circumstance: circ,
        note: '',
        logged_by: ''
      };
      state.menuPlan.push(mp);
      state.menuPlan.sort((a, b) => String(a.service_date || '').localeCompare(String(b.service_date || '')));
    }

    const user = typeof getActiveUser === 'function' ? getActiveUser() : null;
    if (status === 'CLOSED') {
      mp.status = 'CLOSED';
      mp.menu_type = 'CLOSED';
      mp.recipe_id = '';
      mp.custom_title = note || 'Closed — Holiday / No Service';
      mp.planned_portions = 0;
      mp.served_portions = 0;
      mp.circumstance = 'Holiday Meal';
      mp.note = note;
      mp.logged_by = (user && user.name) || 'Staff';
      relearnFutureMenuPlans();
      state._fcFormStatusOverride = '';
      if (typeof logActivity === 'function') { try { logActivity('SERVICE', 'Marked ' + ds + ' closed'); } catch (_) {} }
      if (typeof saveState === 'function') saveState();
      if (typeof render === 'function') render();
      if (typeof showToast === 'function') showToast('Saved ' + ds + ' as Closed (0 served).');
      return;
    }

    const actual = parseInt(String(fd.get('actual_served') || ''), 10);
    if (isNaN(actual) || actual < 0) {
      if (typeof showToast === 'function') showToast('Enter a valid number of patrons served.', 'warn');
      return;
    }

    mp.status = 'SERVED';
    mp.served_portions = actual;
    mp.circumstance = circ;
    mp.note = note;
    mp.logged_by = (user && user.name) || 'Staff';
    if (!mp.planned_portions || mp.planned_portions <= 0) {
      const pred = typeof forecastWeekday === 'function' ? forecastWeekday(ds, mp.recipe_id || mp.custom_title || '', circ) : 35;
      mp.planned_portions = Math.max(10, Math.ceil(((Number(pred) || 35) * 1.05) / 5) * 5);
    }

    const recalcCount = relearnFutureMenuPlans();
    state._fcFormStatusOverride = '';
    if (typeof logActivity === 'function') { try { logActivity('SERVICE', 'Logged ' + actual + ' patrons served on ' + ds); } catch (_) {} }
    if (typeof saveState === 'function') saveState();
    if (typeof render === 'function') render();
    if (typeof showToast === 'function') {
      showToast('Saved ' + actual + ' patrons served for ' + ds + (recalcCount > 0 ? ' · Recalculated ' + recalcCount + ' upcoming day(s)' : '') + '!');
    }
  }, true);
})();




// === SERVICE_CLOSEOUT_HANDLER ===
(function wireServiceCloseoutAndStorageLog() {
  if (window.__closeoutAndStorageWired) return;
  window.__closeoutAndStorageWired = true;
  const STORAGE_TAB = "storage";

  function buildLabelCardHtml(t) {
    const raw = String(t.notes || '');
    const tagM = raw.match(/Tag:\s*([A-Za-z0-9_-]+)/i);
    const contM = raw.match(/Container:\s*([^|]+)/i);
    const tagCode = tagM ? tagM[1].trim() : ('TAG-' + String(t.prep_date || '').slice(5, 10).replace('-', ''));
    const container = contM ? contM[1].trim() : '';
    return `
      <div class="p-3 rounded-xl border-2 border-[#1b365d] bg-white text-slate-900 space-y-1.5 print-keep">
        <div class="flex items-center justify-between border-b-2 border-[#b3122b] pb-1">
          <span class="font-black text-[10px] uppercase text-[#1b365d]">Salvation Army Kitchen</span>
          <span class="font-mono font-black text-[11px] bg-slate-100 px-1.5 py-0.5 rounded border border-slate-300">${esc(tagCode)}</span>
        </div>
        <div class="text-sm font-black leading-tight">${esc(t.item_name)}</div>
        ${t.qty_label ? `<div class="text-xs font-bold text-emerald-800">${esc(t.qty_label)}</div>` : ''}
        <div class="grid grid-cols-2 gap-1.5 text-[11px]">
          <div class="p-1.5 rounded bg-slate-50 border border-slate-200">
            <div class="text-[9px] uppercase font-bold text-slate-500">Store In</div>
            <div class="font-extrabold text-[#1b365d]">${esc(t.zone || '')}</div>
            ${container ? `<div class="text-[10px] text-slate-600">${esc(container)}</div>` : ''}
          </div>
          <div class="p-1.5 rounded bg-red-50 border border-red-200">
            <div class="text-[9px] uppercase font-bold text-red-700">USE BY</div>
            <div class="text-xs font-black text-[#b3122b]">${esc(dLabel(t.use_by_date))}</div>
            <div class="text-[9px] text-slate-600">${esc(t.use_by_date || '')}</div>
          </div>
        </div>
        <div class="flex justify-between text-[10px] text-slate-600 pt-1 border-t border-slate-200">
          <span>Prepped: ${esc(dLabel(t.prep_date))}</span>
          <span>Temp: ${t.temp_f != null && t.temp_f !== '' ? esc(t.temp_f) + '°F' : '≤41°F'} &bull; ${esc(t.tagged_by || 'Staff')}</span>
        </div>
      </div>`;
  }

  document.addEventListener('input', (e) => {
    if (e.target && e.target.id === 'storage-log-search') {
      state._storageSearch = e.target.value || '';
      if (typeof render === 'function') render();
      const el = document.getElementById('storage-log-search');
      if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
    }
  });

  document.addEventListener('click', (e) => {
    // Open After-Lunch Closeout Modal
    const coBtn = e.target?.closest?.('[data-mp-closeout]');
    if (coBtn) {
      e.preventDefault();
      e.stopImmediatePropagation();
      const ds = coBtn.getAttribute('data-mp-closeout');
      if (!ds) return;
      showServiceCloseoutModal(ds, (res) => {
        if (res && res.openStorage) state.activeTab = STORAGE_TAB;
        if (typeof render === 'function') render();
        if (res && !res.navigatedOnly && typeof showToast === 'function') {
          const parts = [`Cooked ${res.cooked} / Served ${res.served}`];
          if (res.deductedCount > 0) parts.push(`Stock updated (${res.deductedCount})`);
          if (res.savedLeftovers > 0) parts.push(`${res.savedLeftovers} container(s) tagged in Storage Log`);
          if (res.wasteCount > 0) parts.push(`${res.wasteCount} tossed`);
          showToast(parts.join(' · '));
        }
      });
      return;
    }

    // Jump from Menu Leftovers Ready bar -> Storage Log (Cooked Leftovers filter)
    if (e.target?.closest?.('[data-mp-open-storage]')) {
      e.preventDefault();
      e.stopImmediatePropagation();
      state._storagePill = 'LEFTOVER';
      state.activeTab = "storage";
      if (typeof render === 'function') render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // Storage Log 1-Tap Filter Pills
    const pillBtn = e.target?.closest?.('[data-storage-pill]');
    if (pillBtn) {
      e.preventDefault();
      state._storagePill = pillBtn.getAttribute('data-storage-pill') || 'ALL';
      if (typeof render === 'function') render();
      return;
    }

    // One-Click Toss All Expired
    if (e.target?.closest?.('#btn-storage-toss-expired')) {
      e.preventDefault();
      const todayStr = typeof localDateStr === 'function' ? localDateStr() : new Date().toISOString().slice(0, 10);
      const who = (typeof getActiveUser === 'function' && getActiveUser()?.name) || 'Staff';
      let tossed = 0;
      (state.storageTags || []).forEach(t => {
        if (t && t.status === 'STORED' && t.use_by_date && t.use_by_date < todayStr) {
          t.status = 'DISCARDED';
          t.closed_by = who;
          t.closed_at = todayStr;
          tossed++;
        }
      });
      if (tossed > 0) {
        if (typeof logActivity === 'function') { try { logActivity('STORAGE', `Discarded ${tossed} expired container(s)`); } catch (_) {} }
        if (typeof saveState === 'function') saveState();
        if (typeof render === 'function') render();
        if (typeof showToast === 'function') showToast(`Marked ${tossed} expired container(s) as tossed.`);
      }
      return;
    }

    // Batch Print Today's Labels (or All Active Labels)
    if (e.target?.closest?.('#btn-storage-print-labels')) {
      e.preventDefault();
      const todayStr = typeof localDateStr === 'function' ? localDateStr() : new Date().toISOString().slice(0, 10);
      const active = (state.storageTags || []).filter(t => t && t.status === 'STORED');
      const todays = active.filter(t => t.prep_date === todayStr);
      const list = todays.length ? todays : active;
      if (!list.length) {
        if (typeof showToast === 'function') showToast('No active storage labels to print.', 'warn');
        return;
      }
      document.body.classList.add('printing-modal');
      openModal(`Printable Day-Dot Labels (${list.length})`, `
        <div class="space-y-3 text-xs">
          <div class="flex items-center justify-between gap-2 no-print">
            <span class="text-slate-600">Cut &amp; tape onto containers — matches your Storage &amp; Expiration Log.</span>
            <button type="button" onclick="window.print()" class="kms-btn-navy px-4 py-1.5 text-xs font-extrabold">Print Labels (Letter)</button>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            ${list.map(buildLabelCardHtml).join('')}
          </div>
        </div>
      `);
      return;
    }

    // Restore / Undo a Tossed or Used storage container back to Active Storage
    const restoreBtn = e.target?.closest?.('[data-restore-tag]');
    if (restoreBtn) {
      e.preventDefault();
      e.stopImmediatePropagation();
      const tagId = restoreBtn.getAttribute('data-restore-tag');
      const tag = (state.storageTags || []).find(x => x && String(x.id) === String(tagId));
      if (!tag) return;
      const prevStatus = tag.status;
      tag.status = 'STORED';
      tag.closed_by = '';
      tag.closed_at = '';

      // If it had been marked tossed/discarded from closeout, clean up its matching Post-Service Discard waste entry
      if (prevStatus === 'DISCARDED' && Array.isArray(state.transactions)) {
        const cleanItemName = String(tag.item_name || '').replace(/\s*\(leftover\)\s*/ig, '').trim().toLowerCase();
        const txIdx = state.transactions.findIndex(tx =>
          tx &&
          tx.tx_type === 'WASTE' &&
          tx.source === 'Post-Service Discard' &&
          tx.tx_date === tag.prep_date &&
          cleanItemName &&
          String(tx.item_name || '').toLowerCase().includes(cleanItemName)
        );
        if (txIdx !== -1) {
          state.transactions.splice(txIdx, 1);
        }
      }

      if (typeof logActivity === 'function') {
        try { logActivity('STORAGE RESTORE', 'Restored ' + (tag.item_name || tagId) + ' back to active storage'); } catch (_) {}
      }
      if (typeof saveState === 'function') saveState();
      if (typeof render === 'function') render();
      if (typeof showToast === 'function') showToast('Restored ' + (tag.item_name || 'item') + ' to Active Containers in Storage!');
      return;
    }

    // Print Single Container Label
    const lblBtn = e.target?.closest?.('[data-print-single-tag]');
    if (lblBtn) {
      e.preventDefault();
      const id = lblBtn.getAttribute('data-print-single-tag');
      const t = (state.storageTags || []).find(x => String(x.id) === String(id));
      if (!t || typeof openModal !== 'function') return;
      document.body.classList.add('printing-modal');
      openModal('Printable Container Label', `
        <div class="space-y-3 text-xs">
          <div class="flex justify-end no-print">
            <button type="button" onclick="window.print()" class="kms-btn-navy px-4 py-1.5 text-xs font-extrabold">Print Label</button>
          </div>
          <div class="max-w-sm mx-auto">${buildLabelCardHtml(t)}</div>
        </div>
      `);
    }
  }, true);
})();


// === CLEAN_SECTION_AND_SUBTAB_ORGANIZER ===
(function organizeSectionsAndSubtabs() {
  if (window.__cleanNavOrganizerWired) return;
  window.__cleanNavOrganizerWired = true;

  const SUBTAB_RENAMES = {
    'Date Labels & Salad Bar': 'Storage & Date Labels',
    'Served & Forecast': 'Attendance & Forecast',
    'Users & Activity': 'Users & Roster'
  };

  function syncNavLayout() {
    const groupsEl = document.getElementById('nav-groups');
    const subtabsEl = document.getElementById('nav-subtabs');
    if (groupsEl) {
      // Remove any stale injected duplicate EOD button if native group button is present
      const eodBtns = Array.from(groupsEl.querySelectorAll('button, a')).filter(el =>
        /^eods*closeout$/i.test(String(el.textContent || '').trim())
      );
      if (eodBtns.length > 1) {
        eodBtns.filter(b => b.hasAttribute('data-eod-top-nav')).forEach(b => b.remove());
      }
      const curTab = (typeof state !== 'undefined' && state && state.activeTab) || '';
      if (curTab === 'eod') {
        Array.from(groupsEl.querySelectorAll('button, a')).forEach(b => {
          const isEod = /^eods*closeout$/i.test(String(b.textContent || '').trim());
          b.classList.toggle('bg-[#b3122b]', isEod);
          b.classList.toggle('text-white', isEod);
          b.classList.toggle('active', isEod);
          b.setAttribute('aria-current', isEod ? 'page' : 'false');
        });
      }
    }
    if (subtabsEl) {
      Array.from(subtabsEl.querySelectorAll('button, a')).forEach(btn => {
        const txt = String(btn.textContent || '').trim();
        if (SUBTAB_RENAMES[txt]) btn.textContent = SUBTAB_RENAMES[txt];
      });
      const curTab = (typeof state !== 'undefined' && state && state.activeTab) || '';
      const visibleCount = Array.from(subtabsEl.querySelectorAll('button, a')).filter(el => {
        const st = window.getComputedStyle(el);
        return st.display !== 'none' && st.visibility !== 'hidden';
      }).length;
      subtabsEl.classList.toggle('hidden', curTab === 'eod' || curTab === 'dashboard' || visibleCount <= 1);
    }
  }

  const target = document.querySelector('nav') || document.body;
  if (target) {
    new MutationObserver(() => syncNavLayout()).observe(target, { childList: true, subtree: true });
  }
  setTimeout(syncNavLayout, 80);
})();

// === SLEEK_HEADER_CLOCK ===
(function initSleekHeaderClock() {
  if (window.__kmsSleekClockWired) return;
  window.__kmsSleekClockWired = true;

  function updateClockPill() {
    const hdr = document.querySelector('header');
    if (!hdr) return;
    let pill = document.getElementById('kms-live-clock-pill');
    if (!pill) {
      pill = document.createElement('div');
      pill.id = 'kms-live-clock-pill';
      pill.className = 'no-print hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-lg bg-white/10 border border-white/15 text-white text-xs font-semibold shrink-0';
      const anchor = hdr.querySelector('#btn-switch-user, #btn-lock-app, #btn-tools, #sync-status') || hdr.lastElementChild;
      if (anchor && anchor.parentElement) {
        anchor.parentElement.insertBefore(pill, anchor);
      } else {
        hdr.appendChild(pill);
      }
    }
    const now = new Date();
    const dStr = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    const tStr = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    pill.innerHTML = '<span>' + esc(dStr) + '</span><span class="opacity-45">&bull;</span><span class="font-mono font-bold text-amber-200">' + esc(tStr) + '</span>';
  }

  updateClockPill();
  setInterval(updateClockPill, 15000);
})();


// === ORDERS_FILTER_PERSISTENCE_GUARD ===
(function wireOrdersFilterPersistence() {
  if (window.__kmsOrdersFilterPersistenceWired) return;
  window.__kmsOrdersFilterPersistenceWired = true;

  document.addEventListener('change', (e) => {
    const t = e.target;
    if (!t || !t.id) return;
    if (t.id === 'order-vendor') {
      e.stopImmediatePropagation();
      state._orderVendor = t.value || 'ALL';
      if (typeof render === 'function') render();
      return;
    }
    if (t.id === 'order-hz') {
      e.stopImmediatePropagation();
      const vSel = document.getElementById('order-vendor');
      if (vSel && vSel.value) state._orderVendor = vSel.value;
      state._orderHorizon = Number(t.value || 7);
      if (typeof render === 'function') render();
    }
  }, true);
})();




// === KMS_PAGE_GUIDE_TIPS_SYSTEM ===
(function initKmsPageGuideTips() {
  if (window.__kmsPageGuideTipsWired) return;
  window.__kmsPageGuideTipsWired = true;

  const STORAGE_PREF_KEY = "kms_dismissed_page_guides_v1";
  const GUIDES = {
  "dashboard": {
    "title": "Home Dashboard — Shift Command Center",
    "summary": "Start every shift here to review active kitchen announcements, expiring storage alerts, and today's meal status.",
    "steps": [
      "Check Announcements & Reminders for holiday closures, vendor deadlines, or special prep notes.",
      "Watch for red or amber alerts flagging low stock or storage containers expiring today.",
      "Use the top navigation tabs to move straight into morning prep, stock counts, food safety, or EOD closeout."
    ],
    "tip": "Standard service runs Mon/Tue/Wed/Fri (11:30 AM – 12:30 PM); Thursday is reserved for prep, inventory, and admin."
  },
  "stock": {
    "title": "Living Stock & Par Levels",
    "summary": "Track exact on-hand quantities across all 6 storage zones and keep par targets accurate.",
    "steps": [
      "Use the search bar or location dropdown to jump straight to Walk-In Cooler, Freezer, or Stockroom items.",
      "Tap − / + for quick shelf adjustments, or use Undo − / + in the banner if you tap by mistake.",
      "Managers can use Edit, + Add Item, or Bulk Edit / Delete to maintain SKUs, units, and par levels."
    ],
    "tip": "Routine meal deductions happen automatically during EOD Closeout — you don't need to subtract cooked meals manually here."
  },
  "orders": {
    "title": "Orders & Purchase Requests",
    "summary": "Build accurate Jordan Banana and Marberger Dairy orders from upcoming menus, par levels, and current stock.",
    "steps": [
      "Pick your Vendor and Order Window (Next Day, Weekly 7-Day, or Monthly 30-Day) in the top banner.",
      "Use Quick Add From Vendor Catalog for special items, or click + Request on any suggested shortage.",
      "Review Pending Approval POs, adjust quantities if needed, and approve/place orders when ready."
    ],
    "tip": "Finalize monthly bulk orders by the 3rd Friday of each month so deliveries arrive ahead of the new menu cycle."
  },
  "receive": {
    "title": "PO Check-In & In-Kind Donations",
    "summary": "Check in arriving vendor deliveries against invoices and log community food donations with printable tax receipts.",
    "steps": [
      "Select an Approved & On Order PO, enter actual quantities received (0 if shorted), and verify invoice totals.",
      "Case packs automatically convert into base kitchen units (e.g., 1 case → +6 cans) in Living Stock.",
      "Use the In-Kind Donation form below to log food bank or donor drop-offs and print IRS tax receipts."
    ],
    "tip": "Enter scale weight (lb) for catch-weight meats like Deli Ham or Pork Tenderloin so unit costs stay exact."
  },
  "records": {
    "title": "Blind Count, Store-Use & Waste (\"Crack\")",
    "summary": "Run Friday physical inventory audits and log unscheduled kitchen pulls, spoilage, or dropped items.",
    "steps": [
      "Use the Store-Use & Waste Logger for dropped, spoiled, or extra pantry pulls not tied to a scheduled meal.",
      "On Fridays, select a storage zone and enter physical shelf counts in the Blind Audit to catch variances.",
      "Managers can click Undo & Restore on any same-day deduction to reverse an accidental entry."
    ],
    "tip": "Logging waste and store-use daily keeps Living Stock accurate all week and makes Friday counts fast."
  },
  "menu_planner": {
  "title": "Smart Menu Planner — FIFO, Trends & Order Impact",
  "summary": "Plan next month's menu using projected remaining Living Stock after subtracting everything already committed to your current menu.",
  "steps": [
    "Pick the target month in the top banner and review the Living Stock to Use First (FIFO & Surplus) strip.",
    "Filter by 100% In Stock, Clears FIFO/Surplus, or Popular & Tested to compare match scores and order impact.",
    "Click + Plan on individual dates or Auto-Fill Open Days, then click Review 30-Day Orders to check exact shortages."
  ],
  "tip": "Every time you schedule a meal here, its ingredients are immediately reserved and your 30-day adaptive order list updates automatically."
},
  "menu": {
    "title": "Menu & Daily Service Sheet",
    "summary": "Plan Mon/Tue/Wed/Fri hot lunches, check stored leftovers on leftover days, and print daily/weekly/monthly menus.",
    "steps": [
      "Assign a recipe or custom meal to each service day and adjust Planned portions as needed.",
      "On upcoming Leftovers days, check the Leftovers Ready in Storage bar to verify you have enough non-expired pans.",
      "Use Print Menu Suite to print clean US Letter Daily, Weekly, or Monthly calendar sheets."
    ],
    "tip": "After lunch, use EOD Closeout (or Closeout: Stock & Leftovers) to deduct cooked stock and record actual patrons served."
  },
  "prep": {
    "title": "Next-Day Prep Pulls & Thaw List",
    "summary": "See every ingredient needed for the next service day, grouped by storage zone with automatic shortage alerts.",
    "steps": [
      "Review the highlighted next service meal and its scaled target portion count at the top.",
      "Check off items by zone (Freezer, Walk-In Cooler, Stockroom) as you pull proteins to thaw and stage dry goods.",
      "Click Print Prep Sheet (Letter) to clip a clean pull list to the prep table."
    ],
    "tip": "Always pull ingredients using FIFO (First-In, First-Out) and check the stored leftovers list before opening new cases."
  },
  "recipes": {
    "title": "Recipes & 40–80 Portion Scaler",
    "summary": "Standardized kitchen recipes with dynamic portion scaling, FDA Big 9 allergen flags, and printable recipe cards.",
    "steps": [
      "Pick any recipe from the bank and adjust the Portion Scaler (40–80+ servings) to recalculate kitchen amounts.",
      "Check allergen badges and yield notes before starting prep.",
      "Click Print Recipe Sheet (or QR Card) for a clean laminated station reference."
    ],
    "tip": "Linking recipe ingredients to Living Stock items powers automatic prep pulls, order suggestions, and closeout deductions."
  },
  "safety": {
    "title": "Daily Temps & Cleaning Log (HACCP)",
    "summary": "Record required cooler, freezer, hot-holding, and cooking temperatures plus daily sanitation checks.",
    "steps": [
      "Log morning and pre-service temps for every cooler, freezer, hot well, and cooked entrée.",
      "Verify critical limits: Coolers ≤41°F, Freezers ≤0°F, Hot Hold ≥135°F, Cook/Reheat ≥165°F.",
      "Check off daily sanitation tasks and click Print Daily Safety Log (Letter) for your compliance binder."
    ],
    "tip": "Cool hot leftovers using the 2-stage rule: 135°F → 70°F within 2 hours, and ≤41°F within 6 hours total."
  },
  "storage": {
    "title": "Storage & Date Labels (FIFO Day-Dots)",
    "summary": "Track every leftover pan and salad bar container by expiration date with one-tap Used, Toss, Print Label, and Restore.",
    "steps": [
      "Use the filter pills (Cooked Leftovers, Salad Bar, Walk-In Cooler, Freezers) to audit any zone fast.",
      "Tap Used when a pan is served, Toss when discarded, or Label to print a Day-Dot container tag.",
      "Tossed something by mistake? Expand Recently Used or Tossed at the bottom and click Restore."
    ],
    "tip": "ServSafe 7-Day Rule: Ready-to-eat cooked TCS food held ≤41°F has a maximum 7-day shelf life (prep day counts as Day 1)."
  },
  "checklists": {
    "title": "Operational Checklists (Daily, Weekly & Monthly)",
    "summary": "Sign off routine kitchen opening, closing, Thursday deep-clean, and monthly maintenance tasks.",
    "steps": [
      "Switch between Daily, Weekly, and Monthly tabs in the top right banner.",
      "Check off each task as completed — your name and timestamp are stamped automatically.",
      "Use Print Checklist (Letter) when you need a paper copy for volunteers."
    ],
    "tip": "Daily closing tasks are also mirrored right inside Step 5 of EOD Closeout so you only have to check them off once."
  },
  "forecasting": {
    "title": "Attendance & Demand Forecast",
    "summary": "Compare Planned, Prepared, and Actual Patrons Served over time to dial in accurate batch sizes and cut waste.",
    "steps": [
      "Switch horizons (Days, Weeks, Months) or test What-If meal and weather/circumstance filters.",
      "Review the Planned vs. Prepared vs. Served history to spot high-turnout entrées and slower days.",
      "Every EOD Closeout updates your actual served history and refines upcoming portion suggestions automatically."
    ],
    "tip": "Keeping actual served counts accurate prevents over-cooking and keeps monthly vendor orders lean."
  },
  "eod": {
    "title": "EOD Closeout — 5-Step End-of-Shift Hub",
    "summary": "Complete every post-lunch and closing requirement in order from one single screen before 2:30 PM lock-up.",
    "steps": [
      "Step 1: Run Closeout: Stock & Leftovers to deduct cooked stock, Day-Dot leftovers, and log patrons served.",
      "Steps 2–3: Confirm all daily Temps are logged and clear any expired storage containers.",
      "Steps 4–5: Log any extra waste/crack if needed, check off Daily Sanitation, and click Sign Off & Lock Screen."
    ],
    "tip": "Watch the X / 5 Ready badge in the top banner — when it turns green (5 / 5 Ready), your shift is completely closed out."
  },
  "report": {
    "title": "Executive, Waste & Grant Reports",
    "summary": "Generate leadership summaries, meal counts, food waste valuations, and donation reports for Butler Corps & grants.",
    "steps": [
      "Choose your reporting period (Month, Last 30/90 Days, YTD, or Last 12 Months) at the top.",
      "Review meals served, donation value, vendor spend, and waste metrics across the summary cards.",
      "Click Print / Save PDF to export clean US Letter reports for Corps Officers and grant filings."
    ],
    "tip": "Financial figures and unit prices are automatically restricted to Manager and Admin accounts."
  },
  "users": {
    "title": "Users, Roster & Announcements",
    "summary": "Manage staff and volunteer accounts, PINs, role permissions, scheduled announcements, and the accountability log.",
    "steps": [
      "Add new Staff or Volunteers with personal PINs and assign the appropriate access role.",
      "Post or schedule kitchen announcements (holiday closures, order reminders) that appear on Home.",
      "Filter the Real-Time Accountability Feed by user or category to audit stock, menu, or safety actions."
    ],
    "tip": "Have every team member sign in with their own PIN and lock shared tablets when stepping away."
  },
  "help": {
    "title": "Help, SOPs & Volunteer Training Center",
    "summary": "Access Butler, PA kitchen SOPs, ServSafe quick references, interactive walkthroughs, and training acknowledgments.",
    "steps": [
      "Review the Butler Kitchen Quick Guide covering shifts, temps, 3-compartment sink, and FIFO rules.",
      "Use Interactive Guided Tour or System Self-Test from Tools ▾ to train new volunteers.",
      "Managers can assign policy updates and verify team completion records."
    ],
    "tip": "Need to re-read the tip banners on every tab? Click Reset All Guides on any page tip bar."
  }
};

  function getUserKey() {
    const u = (typeof getActiveUser === "function" && getActiveUser()) || null;
    return (u && u.id) ? String(u.id) : "default";
  }
  function loadDismissedMap() {
    try {
      const raw = localStorage.getItem(STORAGE_PREF_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return (parsed && typeof parsed === "object") ? parsed : {};
    } catch (_) { return {}; }
  }
  function saveDismissedMap(map) {
    try { localStorage.setItem(STORAGE_PREF_KEY, JSON.stringify(map)); } catch (_) {}
  }
  function isDismissed(tab) {
    const map = loadDismissedMap();
    const uMap = map[getUserKey()];
    return Boolean(uMap && uMap[tab]);
  }
  function setDismissed(tab, val) {
    const map = loadDismissedMap();
    const uk = getUserKey();
    if (!map[uk] || typeof map[uk] !== "object") map[uk] = {};
    if (val) map[uk][tab] = true;
    else delete map[uk][tab];
    saveDismissedMap(map);
  }
  function resetAllDismissed() {
    const map = loadDismissedMap();
    delete map[getUserKey()];
    saveDismissedMap(map);
  }

  let lastSig = "";
  let collapsedTabs = {};

  function getCurrentTab() {
    const raw = (typeof state !== "undefined" && state && state.activeTab) ? String(state.activeTab) : "dashboard";
    if (raw === "forecast") return "forecasting";
    return GUIDES[raw] ? raw : "dashboard";
  }
  function isScreenLocked() {
    const mainEl = document.getElementById("app-main");
    return Boolean(
      (typeof state !== "undefined" && state && state.isLocked) ||
      !mainEl ||
      mainEl.classList.contains("hidden") ||
      /kitchen os locked|sign in & unlock/i.test(document.body.innerText || "")
    );
  }

  function syncPageGuideBanner(force) {
    const mainEl = document.getElementById("app-main");
    let host = document.getElementById("kms-page-guide-host");

    if (isScreenLocked()) {
      if (host) host.innerHTML = "";
      lastSig = "LOCKED";
      return;
    }
    if (!host && mainEl && mainEl.parentElement) {
      host = document.createElement("div");
      host.id = "kms-page-guide-host";
      host.className = "no-print max-w-6xl w-full mx-auto px-3 sm:px-5 pt-3";
      mainEl.parentElement.insertBefore(host, mainEl);
    }
    if (!host) return;

    const tab = getCurrentTab();
    const guide = GUIDES[tab];
    if (!guide) { host.innerHTML = ""; return; }

    const dismissed = isDismissed(tab);
    const collapsed = Boolean(collapsedTabs[tab]);
    const sig = tab + "|" + (dismissed ? "1" : "0") + "|" + (collapsed ? "1" : "0") + "|" + getUserKey();
    if (!force && sig === lastSig) return;
    lastSig = sig;

    if (dismissed) {
      host.innerHTML = `<div class="flex items-center justify-end"><button type="button" data-pg-reopen="${esc(tab)}" class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border border-[var(--line)] bg-[var(--card)] text-[#1b365d] hover:border-[#1b365d] shadow-sm transition"><span class="w-4 h-4 rounded-full bg-[#1b365d] text-white inline-flex items-center justify-center text-[10px] font-black">?</span><span>Show Page Guide &amp; Tips</span></button></div>`;
      return;
    }

    const stepsHtml = collapsed ? '' : (`
      <div class="grid grid-cols-1 md:grid-cols-3 gap-2 pt-1">
        ${guide.steps.map((step, idx) => `<div class="p-2.5 rounded-lg border border-[var(--line)] bg-black/[0.02] flex items-start gap-2"><span class="w-5 h-5 rounded-full bg-[#b3122b] text-white inline-flex items-center justify-center text-[10px] font-black shrink-0 mt-0.5">${idx + 1}</span><span class="leading-snug opacity-90">${esc(step)}</span></div>`).join("")}
      </div>
      <div class="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[var(--line)] text-[11px]">
        <div class="opacity-85"><strong class="text-[#1b365d]">Kitchen Tip:</strong> ${esc(guide.tip)}</div>
        <button type="button" data-pg-reset-all="1" class="opacity-70 hover:opacity-100 underline font-semibold shrink-0">Reset All Guides</button>
      </div>`);

    host.innerHTML = `
      <div class="kms-card p-3.5 border-l-4 border-l-[#1b365d] space-y-2.5 text-xs">
        <div class="flex flex-wrap items-start justify-between gap-2">
          <div class="flex items-start gap-2.5 min-w-0">
            <span class="w-6 h-6 rounded-lg bg-[#1b365d] text-white inline-flex items-center justify-center text-xs font-black shrink-0 mt-0.5">?</span>
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <span class="text-[10px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#1b365d]/10 text-[#1b365d]">Helpful Guide</span>
                <h3 class="text-xs sm:text-sm font-black tracking-tight">${esc(guide.title)}</h3>
              </div>
              <p class="text-xs opacity-80 mt-0.5">${esc(guide.summary)}</p>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-1.5 shrink-0">
            <button type="button" data-pg-toggle="${esc(tab)}" class="kms-btn-alt px-2.5 py-1 text-[11px] font-bold">${collapsed ? "Show Steps" : "Hide Steps"}</button>
            <button type="button" data-pg-dismiss="${esc(tab)}" class="kms-btn-navy px-2.5 py-1 text-[11px] font-bold">Got It &mdash; Dismiss</button>
          </div>
        </div>
        ${stepsHtml}
      </div>`;
  }

  document.addEventListener("click", (e) => {
    const dismissBtn = e.target?.closest?.("[data-pg-dismiss]");
    if (dismissBtn) {
      e.preventDefault();
      setDismissed(dismissBtn.getAttribute("data-pg-dismiss"), true);
      syncPageGuideBanner(true);
      if (typeof showToast === "function") showToast("Guide dismissed for this page. Tap ? Show Page Guide & Tips anytime to review.");
      return;
    }
    const reopenBtn = e.target?.closest?.("[data-pg-reopen]");
    if (reopenBtn) {
      e.preventDefault();
      const tab = reopenBtn.getAttribute("data-pg-reopen");
      setDismissed(tab, false);
      collapsedTabs[tab] = false;
      syncPageGuideBanner(true);
      return;
    }
    const toggleBtn = e.target?.closest?.("[data-pg-toggle]");
    if (toggleBtn) {
      e.preventDefault();
      const tab = toggleBtn.getAttribute("data-pg-toggle");
      collapsedTabs[tab] = !collapsedTabs[tab];
      syncPageGuideBanner(true);
      return;
    }
    if (e.target?.closest?.("[data-pg-reset-all]")) {
      e.preventDefault();
      resetAllDismissed();
      collapsedTabs = {};
      syncPageGuideBanner(true);
      if (typeof showToast === "function") showToast("All page guides restored across every tab.");
      return;
    }
    if (e.target?.closest?.("#btn-quick-help")) {
      e.preventDefault();
      e.stopImmediatePropagation();
      const tab = getCurrentTab();
      const cur = isDismissed(tab);
      setDismissed(tab, !cur);
      if (cur) collapsedTabs[tab] = false;
      syncPageGuideBanner(true);
    }
  }, true);

  const mainEl = document.getElementById("app-main");
  if (mainEl) {
    new MutationObserver(() => syncPageGuideBanner(false)).observe(mainEl, { childList: true });
  }
  setInterval(() => syncPageGuideBanner(false), 600);
  setTimeout(() => syncPageGuideBanner(true), 120);
})();


// === ADAPTIVE_PAR_MANUAL_LOCK ===
(function wireAdaptiveParLock() {
  if (window.__kmsAdaptiveParLockWired) return;
  window.__kmsAdaptiveParLockWired = true;
  document.addEventListener('change', (e) => {
    const el = e.target;
    if (!el || !el.dataset || !el.dataset.itemField) return;
    const parts = String(el.dataset.itemField).split(':');
    if (parts[1] !== 'par') return;
    const item = (state.items || []).find(i => String(i.id) === String(parts[0]));
    if (!item) return;
    const raw = String(el.value || '').trim();
    if (raw === '') {
      item.par_locked = false;
    } else {
      item.par_locked = true;
    }
  }, true);
})();

// === SMART_MENU_SUGGESTIONS_BOOT ===
try { initSmartMenuPanelHooks(render, showToast); } catch (e) { console.warn('[KMS] Smart Menu Engine init:', e); }



// === STRICT_ROLE_PERMISSION_GUARD ===
(function enforceStrictRolePermissions() {
  if (window.__kmsStrictRoleGuardWired) return;
  window.__kmsStrictRoleGuardWired = true;

  function sanitizeTabForCurrentRole() {
    if (typeof state === "undefined" || !state || state.isLocked) return;
    if (typeof getAllowedTabs !== "function") return;
    const allowed = getAllowedTabs();
    const cur = String(state.activeTab || "dashboard");
    if (!allowed.includes(cur)) {
      state.activeTab = allowed.includes("dashboard") ? "dashboard" : (allowed[0] || "help");
    }
  }

  function scrubNonManagerPrices() {
    if (typeof state === "undefined" || !state || state.isLocked) return;
    const isMgr = typeof isMgmtOrHigher === "function" ? Boolean(isMgmtOrHigher()) : false;
    if (isMgr) return;
    const main = document.getElementById("app-main");
    if (!main) return;
    main.querySelectorAll("*").forEach(el => {
      if (el.children.length === 0 && typeof el.textContent === "string") {
        const t = el.textContent.trim();
        if (/^~?\$[0-9,.]+(?:\s*\([^)]*\))?$/.test(t)) {
          el.textContent = "";
        }
      }
    });
  }

  sanitizeTabForCurrentRole();
  scrubNonManagerPrices();

  const mainEl = document.getElementById("app-main");
  if (mainEl) {
    new MutationObserver(() => {
      sanitizeTabForCurrentRole();
      scrubNonManagerPrices();
    }).observe(mainEl, { childList: true });
  }
  setTimeout(() => {
    sanitizeTabForCurrentRole();
    scrubNonManagerPrices();
  }, 150);
})();

// === LIVING_STOCK_READONLY_AND_BLIND_GUARD ===
(function wireStockReadOnlyGuard() {
  if (window.__kmsStockReadOnlyGuardWired) return;
  window.__kmsStockReadOnlyGuardWired = true;

  document.addEventListener("click", (e) => {
    if (e.target && e.target.closest && e.target.closest("#btn-toggle-stock-edit")) {
      e.preventDefault();
      e.stopImmediatePropagation();
      const isMgr = typeof isMgmtOrHigher === "function" ? Boolean(isMgmtOrHigher()) : false;
      if (!isMgr) return;
      state._stockDirectEditUnlocked = !state._stockDirectEditUnlocked;
      if (typeof render === "function") render();
      if (typeof showToast === "function") showToast(state._stockDirectEditUnlocked ? "Direct Living Stock edits unlocked" : "Living Stock locked to read-only");
      return;
    }
    const adjBtn = e.target && e.target.closest && e.target.closest("[data-adj]");
    if (adjBtn && typeof state !== "undefined" && state && state.activeTab === "stock" && !state._stockDirectEditUnlocked) {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (typeof showToast === "function") showToast("Living Stock is read-only. Log changes in EOD Closeout, PO Check-In, Waste/Store-Use, or Blind Count.", "warn");
    }
  }, true);

  document.addEventListener("change", (e) => {
    const el = e.target;
    if (!el || !el.dataset || !el.dataset.itemField) return;
    const field = String(el.dataset.itemField).split(":")[1] || "";
    if (field === "on_hand") {
      const inBlindAudit = Boolean(state && state.activeTab === "records");
      const inStockLocked = Boolean(state && state.activeTab === "stock" && !state._stockDirectEditUnlocked);
      if (inBlindAudit || inStockLocked) {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (typeof render === "function") render();
        if (typeof showToast === "function") showToast(inBlindAudit ? "Living Stock cannot be edited directly during Blind Inventory—reconcile the audit sheet instead." : "Living Stock is read-only unless unlocked by a Manager.", "warn");
      }
    }
  }, true);
})();

// === DIRECT_EOD_BUTTON_REPAIR ===
(function repairAllEodButtons() {
  if (window.__kmsDirectEodButtonsRepaired) return;
  window.__kmsDirectEodButtonsRepaired = true;

  function navigateEodTab(tabName) {
    if (typeof state === "undefined" || !state) return;
    state.activeTab = tabName;
    try { state.subTab = tabName; } catch (_) {}
    if (typeof saveState === "function") { try { saveState(); } catch (_) {} }
    if (typeof render === "function") render();
  }

  function recordEodSignoff(lockScreen) {
    if (typeof state === "undefined" || !state) return;
    const todayStr = typeof localDateStr === "function" ? localDateStr() : new Date().toISOString().slice(0, 10);
    const who = (typeof getActiveUser === "function" && getActiveUser() && getActiveUser().name) || "Staff";
    const timeStr = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    state.safetyLogs = state.safetyLogs && typeof state.safetyLogs === "object" ? state.safetyLogs : {};
    const cur = state.safetyLogs[todayStr] || { log_date: todayStr, temps: {}, cleaning: {} };
    state.safetyLogs[todayStr] = {
      ...cur,
      log_date: todayStr,
      eod_no_waste: Boolean(cur.eod_no_waste),
      eod_signed_off: true,
      eod_signed_by: who,
      eod_signed_at: timeStr
    };
    if (typeof logActivity === "function") {
      try { logActivity("EOD CLOSEOUT", "Signed off EOD Closeout for " + todayStr + " by " + who); } catch (_) {}
    }
    if (typeof saveState === "function") { try { saveState(); } catch (_) {} }
    if (lockScreen) {
      state.isLocked = true;
    }
    if (typeof render === "function") render();
    if (typeof showToast === "function") {
      showToast(lockScreen ? "EOD Closeout signed off — screen locked." : "EOD Closeout signed off for " + todayStr + "!");
    }
  }

  window.addEventListener("click", (e) => {
    const t = e.target;
    if (!t || !t.closest) return;

    if (t.closest("#btn-eod-go-safety") || /open temps/i.test((t.closest("button") && t.closest("button").textContent) || "")) {
      e.preventDefault();
      e.stopPropagation();
      navigateEodTab("safety");
      return;
    }

    if (t.closest("#btn-eod-go-storage") || /open storage log/i.test((t.closest("button") && t.closest("button").textContent) || "")) {
      e.preventDefault();
      e.stopPropagation();
      navigateEodTab("storage");
      return;
    }

    if (t.closest("#btn-eod-go-checklists") || /weekly\s*\/\s*monthly checklists/i.test((t.closest("button") && t.closest("button").textContent) || "")) {
      e.preventDefault();
      e.stopPropagation();
      navigateEodTab("checklists");
      return;
    }

    if (t.closest("#btn-eod-no-waste")) {
      e.preventDefault();
      e.stopPropagation();
      const todayStr = typeof localDateStr === "function" ? localDateStr() : new Date().toISOString().slice(0, 10);
      state.safetyLogs = state.safetyLogs && typeof state.safetyLogs === "object" ? state.safetyLogs : {};
      const cur = state.safetyLogs[todayStr] || { log_date: todayStr, temps: {}, cleaning: {} };
      state.safetyLogs[todayStr] = { ...cur, log_date: todayStr, eod_no_waste: true };
      if (typeof logActivity === "function") { try { logActivity("EOD WASTE", "Marked No Waste Today for " + todayStr); } catch (_) {} }
      if (typeof saveState === "function") { try { saveState(); } catch (_) {} }
      if (typeof render === "function") render();
      if (typeof showToast === "function") showToast("Recorded No Waste Today — ready for sign-off.");
      return;
    }

    if (t.closest("#btn-eod-signoff") || /sign off eod closeout/i.test((t.closest("button") && t.closest("button").textContent) || "")) {
      e.preventDefault();
      e.stopPropagation();
      recordEodSignoff(false);
      return;
    }

    if (t.closest("#btn-eod-signoff-lock") || /sign off\s*&\s*lock screen/i.test((t.closest("button") && t.closest("button").textContent) || "")) {
      e.preventDefault();
      e.stopPropagation();
      recordEodSignoff(true);
    }
  }, true);
})();

// === EOD_WRITEIN_INVENTORY_LINKER ===
(function wireEodWriteInLinker() {
  if (window.__eodWriteInLinkerWired) return;
  window.__eodWriteInLinkerWired = true;

  function findMatchedStockItem(queryText) {
    const q = String(queryText || '').trim().toLowerCase();
    if (!q) return null;
    const pool = (typeof state !== 'undefined' && Array.isArray(state.items))
      ? state.items.filter(i => i && !i.discontinued)
      : [];
    return (
      pool.find(i => String(i.name || '').trim().toLowerCase() === q || String(i.sku || '').trim().toLowerCase() === q) ||
      pool.find(i => String(i.name || '').toLowerCase().includes(q) || String(i.sku || '').toLowerCase().includes(q)) ||
      pool.find(i => q.includes(String(i.name || '').toLowerCase()) && String(i.name || '').trim().length >= 3) ||
      null
    );
  }

  function classifyWriteInEntry(rawText) {
    const txt = String(rawText || '').trim();
    const low = txt.toLowerCase();
    const isStoreUse = /(store[s-]*use|pull|prep|salads*bar|line|kitchens*use|extra)/.test(low);
    const txType = isStoreUse ? 'STORE_USE' : 'WASTE';
    const reason = txt || (txType === 'STORE_USE' ? 'Store-Use (Write-In)' : 'Waste / Crack (Write-In)');
    return { txType, reason };
  }

  window.addEventListener('submit', (e) => {
    const form = e.target;
    if (!form || form.id !== 'form-eod-writein-deduct') return;
    e.preventDefault();
    e.stopImmediatePropagation();

    const fd = new FormData(form);
    const itemQuery = String(fd.get('itemQuery') || '').trim();
    const qtyRaw = String(fd.get('qty') || '').trim();
    const qty = qtyRaw === '' ? 0 : (Math.round((parseFloat(qtyRaw) || 0) * 100) / 100);
    const catReason = String(fd.get('categoryReason') || '').trim();

    const todayStr = typeof localDateStr === 'function' ? localDateStr() : new Date().toISOString().slice(0, 10);
    state.safetyLogs = state.safetyLogs && typeof state.safetyLogs === 'object' ? state.safetyLogs : {};
    const curLog = state.safetyLogs[todayStr] || { log_date: todayStr, temps: {}, cleaning: {} };

    // Blank item or zero/blank qty -> treat cleanly as No Waste
    if (!itemQuery || qty <= 0) {
      state.safetyLogs[todayStr] = { ...curLog, log_date: todayStr, eod_no_waste: true };
      if (typeof saveState === 'function') { try { saveState(); } catch (_) {} }
      if (typeof render === 'function') render();
      if (typeof showToast === 'function') showToast('Recorded as No Waste (blank entry).');
      return;
    }

    const matchedItem = findMatchedStockItem(itemQuery);
    if (!matchedItem) {
      if (typeof showToast === 'function') {
        showToast('Could not match "' + itemQuery + '" to Living Stock—pick a matching item or leave blank for No Waste.', 'warn');
      }
      return;
    }

    const { txType, reason } = classifyWriteInEntry(catReason);
    const prevHand = Number(matchedItem.on_hand || 0);
    const nextHand = Math.round(Math.max(0, prevHand - qty) * 100) / 100;
    const actualDeducted = Math.round((prevHand - nextHand) * 100) / 100;

    matchedItem.on_hand = nextHand;
    state.safetyLogs[todayStr] = { ...curLog, log_date: todayStr, eod_no_waste: false };

    const who = (typeof getActiveUser === 'function' && getActiveUser() && getActiveUser().name) || 'Staff';
    state.transactions = Array.isArray(state.transactions) ? state.transactions : [];
    state.transactions.unshift({
      id: typeof uid === 'function' ? uid('tx') : ('tx_' + Date.now().toString(36)),
      tx_date: todayStr,
      tx_type: txType,
      item_id: matchedItem.id,
      item_name: matchedItem.name,
      unit: matchedItem.unit || '',
      qty: -actualDeducted,
      source: 'EOD Closeout (Write-In)',
      reason,
      staff_name: who,
      note: 'Write-in input: "' + itemQuery + '" -> linked to ' + matchedItem.name
    });

    if (typeof logActivity === 'function') {
      try {
        logActivity(txType, '-' + actualDeducted + ' ' + (matchedItem.unit || '') + ' ' + matchedItem.name + ' [' + reason + ']');
      } catch (_) {}
    }
    if (typeof saveState === 'function') { try { saveState(); } catch (_) {} }
    if (typeof render === 'function') render();
    if (typeof showToast === 'function') {
      showToast('Linked to ' + matchedItem.name + ' (' + txType + '): -' + actualDeducted + ' ' + (matchedItem.unit || '') + '.');
    }
  }, true);
})();


// === EOD_STEP5_LOCK_AND_2AM_AUTO ===
(function wireEodStep5And2AmAuto() {
  if (window.__kmsEodStep5And2AmWired) return;
  window.__kmsEodStep5And2AmWired = true;

  function formatNowTimestamp() {
    return new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', second: '2-digit' });
  }

  function getLocalYmd(dObj = new Date()) {
    const y = dObj.getFullYear();
    const m = String(dObj.getMonth() + 1).padStart(2, '0');
    const d = String(dObj.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + d;
  }

  function collectUndoneEodParts(dateKey) {
    const undone = [];
    const dailyTasks = (state.checklists || []).filter(c => c && c.freq === 'daily');
    dailyTasks.forEach(t => {
      if (!t.done) undone.push('Checklist: ' + (t.title || 'Daily Task'));
    });

    const log = (state.safetyLogs && state.safetyLogs[dateKey]) || {};
    const totalTemps = (typeof TEMP_CHECKS !== 'undefined' && Array.isArray(TEMP_CHECKS) && TEMP_CHECKS.length) ? TEMP_CHECKS.length : 6;
    const tempsDone = Object.values(log.temps || {}).filter(v => v !== null && v !== undefined && String(v).trim() !== '').length;
    if (tempsDone < totalTemps) {
      undone.push('HACCP Temperatures (' + tempsDone + '/' + totalTemps + ' logged)');
    }

    const mp = (state.menuPlan || []).find(m => m && m.service_date === dateKey);
    const closedMeta = mp && mp.prep_checked_items && mp.prep_checked_items._closeout;
    const serviceDone = Boolean(closedMeta || (mp && (mp.status === 'SERVED' || mp.status === 'CLOSED')));
    if (!serviceDone) {
      undone.push('Service Closeout (cooked stock, leftovers & served count)');
    }

    return undone;
  }

  function upsertEodUndoneReminder(dateKey, undoneList, auto1159Pm) {
    if (!undoneList || !undoneList.length) return;
    state.announcements = Array.isArray(state.announcements) ? state.announcements : [];
    const annId = 'ann-eod-undone-' + dateKey;
    const who = (typeof getActiveUser === 'function' && getActiveUser() && getActiveUser().name) || 'System';
    const bodyText = 'The following EOD closeout item(s) for ' + dateKey + (auto1159Pm ? ' were still open at 11:59 PM auto-closeout' : ' were signed off as Not Done') + ': ' + undoneList.join('; ') + '.';
    const payload = {
      id: annId,
      priority: 'urgent',
      title: 'Follow-Up Reminder: Unfinished EOD Items (' + dateKey + ')',
      body: bodyText,
      author: auto1159Pm ? 'Auto Closeout (11:59 PM)' : who,
      created_at: dateKey,
      alert_at: '',
      repeat_rule: 'none',
      repeat_days: [],
      expires_at: '',
      dismissed_by: {}
    };

    const existingIdx = state.announcements.findIndex(a => a && String(a.id) === annId);
    if (existingIdx >= 0) {
      state.announcements[existingIdx] = { ...state.announcements[existingIdx], ...payload, dismissed_by: {} };
    } else {
      state.announcements.unshift(payload);
    }
  }

  function finalizeEodCloseout({ lockScreen = false, auto1159Pm = false, targetDate = null, actorName = null } = {}) {
    if (typeof state === 'undefined' || !state) return;
    const dateKey = targetDate || (typeof localDateStr === 'function' ? localDateStr() : getLocalYmd());
    const who = actorName || (typeof getActiveUser === 'function' && getActiveUser() && getActiveUser().name) || 'Staff';
    const timeStr = auto1159Pm ? '11:59 PM (Auto)' : formatNowTimestamp();

    const undoneList = collectUndoneEodParts(dateKey);
    const hadUndone = undoneList.length > 0;

    state.safetyLogs = state.safetyLogs && typeof state.safetyLogs === 'object' ? state.safetyLogs : {};
    const cur = state.safetyLogs[dateKey] || { log_date: dateKey, temps: {}, cleaning: {} };

    state.safetyLogs[dateKey] = {
      ...cur,
      log_date: dateKey,
      eod_signed_off: true,
      eod_closed_out: true,
      eod_auto_closed: Boolean(auto1159Pm || cur.eod_auto_closed),
      eod_had_undone: Boolean(hadUndone || cur.eod_had_undone),
      eod_not_done_items: undoneList,
      eod_signed_by: auto1159Pm ? 'Auto Closeout (11:59 PM)' : who,
      eod_signed_at: timeStr
    };

    if (hadUndone) {
      upsertEodUndoneReminder(dateKey, undoneList, auto1159Pm);
    }

    if (typeof logActivity === 'function') {
      try {
        const suffix = hadUndone
          ? ' (' + undoneList.length + ' undone part(s) logged to follow-up reminder)'
          : ' (all parts complete)';
        logActivity(
          auto1159Pm ? 'EOD AUTO CLOSEOUT' : 'EOD CLOSEOUT',
          (auto1159Pm ? 'Auto signed off & closed ' : 'Signed off EOD for ') + dateKey + suffix
        );
      } catch (_) {}
    }

    if (typeof saveState === 'function') { try { saveState(); } catch (_) {} }
    if (lockScreen) {
      state.isLocked = true;
    }
    if (typeof render === 'function') render();
    if (typeof showToast === 'function') {
      if (auto1159Pm) {
        showToast('Automatic 11:59 PM EOD sign-off & closeout completed for ' + dateKey + (hadUndone ? ' — follow-up reminder created.' : '.'));
      } else if (lockScreen) {
        showToast('EOD Closeout signed off — screen locked.');
      } else {
        showToast('EOD Closeout signed off for ' + dateKey + (hadUndone ? ' — follow-up reminder created for undone items.' : '.'));
      }
    }
  }

  window.addEventListener('change', (e) => {
    const chk = e.target && e.target.closest && e.target.closest('[data-eod-chk-id]');
    if (!chk) return;
    e.preventDefault();
    e.stopImmediatePropagation();

    const id = chk.getAttribute('data-eod-chk-id');
    const task = (state.checklists || []).find(c => c && String(c.id) === String(id));
    if (!task) return;

    if (task.done) {
      if (typeof render === 'function') render();
      if (typeof showToast === 'function') showToast('Completed checklist items are timestamped and locked on EOD Closeout.', 'warn');
      return;
    }

    if (!chk.checked) {
      if (typeof render === 'function') render();
      return;
    }

    const who = (typeof getActiveUser === 'function' && getActiveUser() && getActiveUser().name) || 'Staff';
    task.done = true;
    task.done_by = who;
    task.done_at = formatNowTimestamp();

    if (typeof logActivity === 'function') {
      try { logActivity('EOD CHECKLIST', 'Completed "' + task.title + '" at ' + task.done_at); } catch (_) {}
    }
    if (typeof saveState === 'function') { try { saveState(); } catch (_) {} }
    if (typeof render === 'function') render();
  }, true);

  window.addEventListener('click', (e) => {
    const t = e.target;
    if (!t || !t.closest) return;

    if (t.closest('#btn-eod-signoff')) {
      e.preventDefault();
      e.stopPropagation();
      finalizeEodCloseout({ lockScreen: false, auto1159Pm: false });
      return;
    }

    if (t.closest('#btn-eod-signoff-lock')) {
      e.preventDefault();
      e.stopPropagation();
      finalizeEodCloseout({ lockScreen: true, auto1159Pm: false });
    }
  }, true);

  function runScheduled1159PmCloseoutIfDue() {
    if (typeof state === 'undefined' || !state) return;
    const now = new Date();
    const todayStr = typeof localDateStr === 'function' ? localDateStr(now) : getLocalYmd(now);
    const minutesSinceMidnight = now.getHours() * 60 + now.getMinutes();

    if (minutesSinceMidnight >= 1439) {
      state.safetyLogs = state.safetyLogs && typeof state.safetyLogs === 'object' ? state.safetyLogs : {};
      const curToday = state.safetyLogs[todayStr] || {};
      if (!curToday.eod_signed_off && !curToday.eod_closed_out) {
        finalizeEodCloseout({ lockScreen: false, auto1159Pm: true, targetDate: todayStr });
      }
    }
  }

  runScheduled1159PmCloseoutIfDue();
  setInterval(runScheduled1159PmCloseoutIfDue, 60000);
})();

window.addEventListener('click', (e) => {
  if (e.target && e.target.closest && e.target.closest('#btn-toggle-rare-hot-hold')) {
    e.preventDefault();
    if (typeof state !== 'undefined' && state) {
      state._showRareHotHold = !state._showRareHotHold;
    }
    if (typeof render === 'function') render();
  }
}, true);

// === MASTER_PDF_SYNC_2026_12 ===
setTimeout(async () => {
  try {
    if (typeof state !== 'undefined') {
      const sb = typeof sbClient !== 'undefined' ? sbClient : null;
      const didReset = await runMasterPdfResetAndSync(state, sb, false);
      if (didReset) {
        if (typeof saveState === 'function') await saveState();
        if (typeof render === 'function') render();
        if (typeof showToast === 'function') showToast('Restored December Menu & 76-Item Inventory from PDFs!');
      }
    }
  } catch (err) {
    console.warn('Master PDF sync note:', err);
  }
}, 2800);
