// js/views/safety.js — Daily, Weekly, Monthly & Yearly HACCP Temperature & Cleaning Logs + Blank Manual Sheet

import {
  TEMP_CHECKS, CLEANING_TASKS, localDateStr, addDays, dLabel,
  getWeekMonday, allMonTueWedFriBetween, esc, openModal
} from '../utils.js';
import { state, getActiveUser } from '../state.js';

function evalTemp(chk, val) {
  if (val === undefined || val === null || val === '') return { has: false, ok: null, txt: '—' };
  const n = Number(val);
  const ok = chk[1] === 'max' ? n <= chk[2] : n >= chk[2];
  return { has: true, ok, txt: `${n}°F` };
}

export function showBlankSafetySheetModal() {
  document.body.classList.add('printing-modal');
  openModal('Printable Blank Manual HACCP Temperature & Cleaning Log', `
    <div class="space-y-3 text-xs text-slate-900">
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-2 no-print">
            <button type="button" id="btn-toggle-rare-hot-hold" class="kms-btn-alt px-3 py-1.5 text-xs font-bold">${showRareHotHold ? 'Hide Rarely Used Hot Hold' : '+ Show Rarely Used Hot Hold'}</button>
        <div class="opacity-85">Formatted to fit <strong>1 US Letter page</strong> for clipboard use; enter recorded readings anytime via <strong>+ Enter Manual / Past Log</strong>.</div>
        <div class="flex items-center gap-2">
          <button type="button" onclick="window.print()" class="kms-btn-primary px-4 py-1.5 text-xs font-extrabold">Print Blank Manual Sheet (Letter)</button>
          <button type="button" data-close-modal="1" class="kms-btn-alt px-3 py-1.5 text-xs">Close</button>
        </div>
      </div>

      <div class="sa-print-shell rounded-xl border-2 border-[#0a1628] overflow-hidden bg-white">
        <div class="sa-sheet-banner px-4 py-2.5 flex items-center justify-between gap-3" style="background-color:#0a1628;color:#ffffff;border-bottom:3px solid #b3122b;">
          <div class="flex items-center gap-2.5">
            <div class="w-8 h-8 rounded bg-[#b3122b] text-white flex items-center justify-center font-black text-sm shrink-0">SA</div>
            <div>
              <div class="sa-sub text-[10px] font-bold uppercase tracking-widest" style="color:#fde68a;">The Salvation Army &bull; Butler, PA &bull; ServSafe HACCP Manual Form</div>
              <div class="text-sm sm:text-base font-black tracking-tight">DAILY TEMPERATURE &amp; SANITATION LOG (MANUAL CLIPBOARD SHEET)</div>
            </div>
          </div>
          <div class="text-right text-[10px]">
            <div class="font-bold">313 W. Cunningham St.</div>
            <div>Form KMS-SAF-01</div>
          </div>
        </div>

        <div class="p-3 space-y-3">
          <div class="grid grid-cols-3 gap-3 text-xs font-bold text-black">
            <div class="border-b border-black pb-1">Service Date: ___________________</div>
            <div class="border-b border-black pb-1">Shift Lead / Cook: ______________</div>
            <div class="border-b border-black pb-1">Entrée Served: __________________</div>
          </div>

          <div>
            <div class="font-extrabold uppercase text-[11px] text-[#0a1628] mb-1">1. Equipment &amp; Food Temperature Checkpoints (Coolers ≤41°F · Freezers ≤0°F · Hot Hold ≥135°F · Cook ≥165°F)</div>
            <table class="w-full text-left border-collapse text-xs">
              <thead>
                <tr style="background-color:#0a1628;color:#ffffff;">
                  <th class="py-1.5 px-2">Checkpoint</th>
                  <th class="py-1.5 px-2">Critical Limit</th>
                  <th class="py-1.5 px-2 text-center w-24">Recorded °F</th>
                  <th class="py-1.5 px-2 text-center w-24">Time</th>
                  <th class="py-1.5 px-2 text-center w-28">Status</th>
                  <th class="py-1.5 px-2">Corrective Action &amp; Initials</th>
                </tr>
              </thead>
              <tbody>
                ${TEMP_CHECKS.map(c => `
                  <tr style="height:28px;">
                    <td class="py-1.5 px-2 font-bold">${esc(c[0])}</td>
                    <td class="py-1.5 px-2">${c[1] === 'max' ? 'At or below ' + c[2] + '°F' : 'At or above ' + c[2] + '°F'}</td>
                    <td class="py-1.5 px-2 text-center font-bold">______ °F</td>
                    <td class="py-1.5 px-2 text-center">____:____</td>
                    <td class="py-1.5 px-2 text-center font-semibold">&#9744; PASS &nbsp; &#9744; FIX</td>
                    <td class="py-1.5 px-2"></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>

          <div>
            <div class="font-extrabold uppercase text-[11px] text-[#0a1628] mb-1">2. Daily Sanitation &amp; Closing Verification</div>
            <table class="w-full text-left border-collapse text-xs">
              <thead>
                <tr style="background-color:#0a1628;color:#ffffff;">
                  <th class="py-1.5 px-2 w-12 text-center">Done</th>
                  <th class="py-1.5 px-2">Sanitation / Closing Task</th>
                  <th class="py-1.5 px-2 w-28 text-center">Initials</th>
                </tr>
              </thead>
              <tbody>
                ${CLEANING_TASKS.map(task => `
                  <tr style="height:25px;">
                    <td class="py-1 px-2 text-center font-bold">&#9744;</td>
                    <td class="py-1 px-2 font-semibold">${esc(task)}</td>
                    <td class="py-1 px-2 text-center">________</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>

          <div class="grid grid-cols-2 gap-4 pt-2 text-xs font-bold text-black">
            <div class="border-b border-black pb-1">Sanitizer Test Strip PPM (50–100 Cl / 200 Quat): _________</div>
            <div class="border-b border-black pb-1">Kitchen Manager / Lead Sign-Off: _____________________</div>
          </div>
        </div>
      </div>
    </div>
  `);
}

export function showManualSafetyEntryModal(targetDate) {
  const ds = targetDate || localDateStr();
  const existing = (state.safetyLogs && state.safetyLogs[ds]) || { temps: {}, cleaning: {} };
  openModal(`Enter Manual / Past Safety Log — ${ds}`, `
    <form id="form-manual-safety-log" class="space-y-3 text-xs">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <label class="font-bold">Service Date
          <input type="date" name="logDate" value="${esc(ds)}" required class="kms-input w-full mt-1 text-xs" />
        </label>
        <label class="font-bold">Recorded By
          <input type="text" name="loggedBy" value="${esc(existing.logged_by || getActiveUser().name)}" required class="kms-input w-full mt-1 text-xs" />
        </label>
      </div>
      <div class="border border-[var(--line)] rounded-lg overflow-hidden">
        <table class="w-full text-left border-collapse text-xs">
          <thead>
            <tr class="bg-[#0a1628] text-white uppercase text-[10px]">
              <th class="py-1.5 px-2">Checkpoint</th>
              <th class="py-1.5 px-2">Limit</th>
              <th class="py-1.5 px-2 text-center">Temp (°F)</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[var(--line)]">
            ${TEMP_CHECKS.map((c, i) => {
              const v = (existing.temps || {})[i];
              return `
                <tr>
                  <td class="py-1.5 px-2 font-bold">${esc(c[0])}</td>
                  <td class="py-1.5 px-2 opacity-75">${c[1] === 'max' ? '≤' : '≥'} ${c[2]}°F</td>
                  <td class="py-1.5 px-2 text-center">
                    <input type="number" step="0.5" name="temp_${i}" value="${v !== undefined && v !== null ? v : ''}" placeholder="°F" class="kms-input w-24 text-center font-bold text-xs" />
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
      <div class="space-y-1.5">
        <div class="font-bold uppercase text-[11px] opacity-75">Sanitation Tasks Completed</div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
          ${CLEANING_TASKS.map((t, i) => `
            <label class="flex items-center gap-2 p-2 rounded border border-[var(--line)] cursor-pointer">
              <input type="checkbox" name="clean_${i}" ${(existing.cleaning || {})[i] ? 'checked' : ''} />
              <span>${esc(t)}</span>
            </label>
          `).join('')}
        </div>
      </div>
      <button type="submit" class="kms-btn-ok w-full py-2 text-xs font-bold">Save Manual Safety Log</button>
    </form>
  `);
}

export function renderSafety(main) {
  const showRareHotHold = Boolean(state && state._showRareHotHold);
  const seenLabels = new Set();
  const baseChecks = (typeof TEMP_CHECKS !== 'undefined' && Array.isArray(TEMP_CHECKS) ? TEMP_CHECKS : [
    ['Walk-in cooler', 'max', 41, false],
    ['Walk-in freezer', 'max', 0, false],
    ['Kitchen cooler', 'max', 41, false],
    ['Kitchen freezer', 'max', 0, false],
    ['Steam table well', 'min', 135, false],
    ['Hot hold (rarely used)', 'min', 135, true]
  ]).filter(row => {
    const lbl = String((row && row[0]) || '').trim();
    if (!lbl) return false;
    const key = lbl.toLowerCase().replace(/\s*\(rarely used\)/i, '').replace(/main entr[eé]e\s*\(hot hold\)/i, 'hot hold');
    if (seenLabels.has(key)) return false;
    seenLabels.add(key);
    const isRare = Boolean(row && row[3]) || /rarely used|hot hold|hot hole/i.test(lbl);
    if (isRare && !showRareHotHold) return false;
    return true;
  });
  const realToday = localDateStr();
  const today = state.selectedSafetyDate || realToday;
  const period = state._safetyPeriod || 'daily'; // daily | weekly | monthly | yearly
  const refDate = state._safetyRefDate || today;
  const log = state.safetyLogs[today] || { temps: {}, cleaning: {} };
  const completedTemps = TEMP_CHECKS.filter((_, i) => {
    const v = (log.temps || {})[i];
    return v !== undefined && v !== null && v !== '';
  }).length;
  const completedClean = CLEANING_TASKS.filter((_, i) => Boolean((log.cleaning || {})[i])).length;

  let periodContentHtml = '';

  if (period === 'daily') {
    periodContentHtml = `
      <!-- Daily Temperature Log -->
      <div class="kms-card p-4 space-y-2.5 print-keep">
        <div class="flex items-center justify-between border-b border-[var(--line)] pb-1.5">
          <h3 class="text-sm font-extrabold uppercase tracking-wider text-[#1b365d]">1. Daily Equipment &amp; Food Temperature Checkpoints</h3>
          <span class="text-[11px] opacity-70">Record °F before &amp; during service</span>
        </div>
        <div class="overflow-x-auto border border-[var(--line)] rounded-lg">
          <table class="w-full text-left border-collapse text-xs">
            <thead>
              <tr class="bg-[#1b365d] text-white uppercase text-[10px]">
                <th class="py-1.5 px-2.5">Checkpoint</th>
                <th class="py-1.5 px-2.5">Critical Limit</th>
                <th class="py-1.5 px-2.5 text-center w-28">Recorded °F</th>
                <th class="py-1.5 px-2.5 text-center w-28">Status</th>
                <th class="py-1.5 px-2.5">Corrective Action / Initials</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[var(--line)]">
              ${TEMP_CHECKS.map((c, i) => {
                const v = (log.temps || {})[i];
                const has = v !== undefined && v !== null && v !== '';
                const ok = !has ? true : (c[1] === 'max' ? Number(v) <= c[2] : Number(v) >= c[2]);
                return `
                  <tr class="${!ok ? 'bg-red-50/70' : ''}">
                    <td class="py-2 px-2.5 font-bold">${esc(c[0])}</td>
                    <td class="py-2 px-2.5 opacity-80">${c[1] === 'max' ? 'At or below ' + c[2] + '°F' : 'At or above ' + c[2] + '°F'}</td>
                    <td class="py-2 px-2.5 text-center">
                      <input type="number" step="0.5" data-temp-idx="${i}" value="${has ? v : ''}" placeholder="°F" class="kms-input w-20 text-center font-bold text-xs no-print" />
                      <span class="hidden print:inline font-bold">${has ? v + '°F' : '______°F'}</span>
                    </td>
                    <td class="py-2 px-2.5 text-center">
                      <span class="tag ${!has ? 'tag-LOW' : ok ? 'tag-OK' : 'tag-OUT'} no-print">${!has ? 'PENDING' : ok ? 'PASS' : 'FIX NOW'}</span>
                      <span class="hidden print:inline font-semibold">${!has ? 'PASS / FIX' : ok ? 'PASS' : 'FIX'}</span>
                    </td>
                    <td class="py-2 px-2.5 opacity-70 font-mono text-[11px]">${has ? esc(log.logged_by || '') : '_______________________'}</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Daily Cleaning & Sanitation Checklist -->
      <div class="kms-card p-4 space-y-2.5 print-keep">
        <div class="flex items-center justify-between border-b border-[var(--line)] pb-1.5">
          <h3 class="text-sm font-extrabold uppercase tracking-wider text-[#1b365d]">2. Daily Sanitation &amp; Closing Verification</h3>
          <span class="text-[11px] opacity-70">Check off as completed</span>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-2">
          ${CLEANING_TASKS.map((t, i) => {
            const done = Boolean((log.cleaning || {})[i]);
            return `
              <label class="flex items-center justify-between gap-2 p-2.5 rounded-lg border ${done ? 'border-emerald-500 bg-emerald-50/40' : 'border-[var(--line)]'} text-xs cursor-pointer print-keep">
                <span class="flex items-center gap-2 font-semibold">
                  <input type="checkbox" data-clean-idx="${i}" ${done ? 'checked' : ''} />
                  <span>${esc(t)}</span>
                </span>
                <span class="text-[10px] font-bold uppercase ${done ? 'text-emerald-700' : 'opacity-50'}">${done ? 'DONE' : 'OPEN'}</span>
              </label>
            `;
          }).join('')}
        </div>
      </div>
    `;
  } else if (period === 'weekly') {
    const mon = getWeekMonday(refDate);
    const serviceDays = [0, 1, 2, 4].map(off => addDays(mon, off)); // Mon, Tue, Wed, Fri
    periodContentHtml = `
      <div class="kms-card p-4 space-y-2.5 print-keep">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-1.5">
          <h3 class="text-sm font-extrabold uppercase tracking-wider text-[#1b365d]">Weekly HACCP Temperature &amp; Sanitation Summary (${dLabel(mon)} – ${dLabel(addDays(mon, 4))})</h3>
          <span class="text-[11px] opacity-75">Mon / Tue / Wed / Fri Serving Days</span>
        </div>
        <div class="overflow-x-auto border border-[var(--line)] rounded-lg">
          <table class="w-full text-left border-collapse text-xs">
            <thead>
              <tr class="bg-[#1b365d] text-white uppercase text-[10px]">
                <th class="py-1.5 px-2.5">Checkpoint / Limit</th>
                ${serviceDays.map(ds => `<th class="py-1.5 px-2 text-center">${dLabel(ds)}</th>`).join('')}
              </tr>
            </thead>
            <tbody class="divide-y divide-[var(--line)]">
              ${TEMP_CHECKS.map((c, i) => `
                <tr>
                  <td class="py-2 px-2.5 font-bold">${esc(c[0])} <span class="font-normal opacity-70">(${c[1] === 'max' ? '≤' : '≥'}${c[2]}°F)</span></td>
                  ${serviceDays.map(ds => {
                    const dayLog = (state.safetyLogs && state.safetyLogs[ds]) || { temps: {} };
                    const ev = evalTemp(c, (dayLog.temps || {})[i]);
                    return `<td class="py-2 px-2 text-center font-bold ${ev.has ? (ev.ok ? 'text-emerald-700' : 'text-red-700 bg-red-50') : 'opacity-60'}">${ev.txt}</td>`;
                  }).join('')}
                </tr>
              `).join('')}
              <tr class="bg-slate-50 font-bold">
                <td class="py-2 px-2.5">Daily Sanitation Tasks</td>
                ${serviceDays.map(ds => {
                  const dayLog = (state.safetyLogs && state.safetyLogs[ds]) || { cleaning: {} };
                  const cDone = CLEANING_TASKS.filter((_, idx) => Boolean((dayLog.cleaning || {})[idx])).length;
                  return `<td class="py-2 px-2 text-center">${cDone}/${CLEANING_TASKS.length}</td>`;
                }).join('')}
              </tr>
              <tr>
                <td class="py-2 px-2.5 font-bold">Verified By</td>
                ${serviceDays.map(ds => {
                  const dayLog = (state.safetyLogs && state.safetyLogs[ds]) || {};
                  return `<td class="py-2 px-2 text-center text-[11px]">${esc(dayLog.logged_by || '________')}</td>`;
                }).join('')}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    `;
  } else if (period === 'monthly') {
    const ym = refDate.slice(0, 7);
    const [yr, mo] = ym.split('-').map(Number);
    const lastDay = new Date(yr, mo, 0).getDate();
    const monthServiceDays = allMonTueWedFriBetween(`${ym}-01`, `${ym}-${String(lastDay).padStart(2, '0')}`);
    periodContentHtml = `
      <div class="kms-card p-4 space-y-2.5 print-keep">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-1.5">
          <h3 class="text-sm font-extrabold uppercase tracking-wider text-[#1b365d]">Monthly HACCP Compliance Log — ${esc(ym)} (${monthServiceDays.length} Service Days)</h3>
          <span class="text-[11px] opacity-75">Walk-In Cooler · Walk-In Freezer · Kitchen Cooler · Hot Hold · Sanitation</span>
        </div>
        <div class="overflow-x-auto border border-[var(--line)] rounded-lg">
          <table class="w-full text-left border-collapse text-xs">
            <thead>
              <tr class="bg-[#1b365d] text-white uppercase text-[10px]">
                <th class="py-1.5 px-2">Date</th>
                <th class="py-1.5 px-2 text-center">W-In Cooler</th>
                <th class="py-1.5 px-2 text-center">W-In Freezer</th>
                <th class="py-1.5 px-2 text-center">Kit. Cooler</th>
                <th class="py-1.5 px-2 text-center">Hot Hold</th>
                <th class="py-1.5 px-2 text-center">Sanitation</th>
                <th class="py-1.5 px-2">Initials</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[var(--line)]">
              ${monthServiceDays.map(ds => {
                const dLog = (state.safetyLogs && state.safetyLogs[ds]) || { temps: {}, cleaning: {} };
                const t = dLog.temps || {};
                const cDone = CLEANING_TASKS.filter((_, idx) => Boolean((dLog.cleaning || {})[idx])).length;
                const cell = (idx) => {
                  const ev = evalTemp(TEMP_CHECKS[idx], t[idx]);
                  return `<td class="py-1 px-2 text-center font-semibold ${ev.has && !ev.ok ? 'text-red-700 font-bold' : ''}">${ev.txt}</td>`;
                };
                return `
                  <tr>
                    <td class="py-1 px-2 font-mono font-semibold">${esc(ds)}</td>
                    ${cell(0)}${cell(1)}${cell(2)}${cell(4)}
                    <td class="py-1 px-2 text-center">${cDone}/${CLEANING_TASKS.length}</td>
                    <td class="py-1 px-2">${esc(dLog.logged_by || '______')}</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  } else {
    const yr = refDate.slice(0, 4);
    const months = Array.from({ length: 12 }, (_, idx) => `${yr}-${String(idx + 1).padStart(2, '0')}`);
    periodContentHtml = `
      <div class="kms-card p-4 space-y-2.5 print-keep">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-1.5">
          <h3 class="text-sm font-extrabold uppercase tracking-wider text-[#1b365d]">Annual Food Safety &amp; HACCP Audit Summary — ${esc(yr)}</h3>
          <span class="text-[11px] opacity-75">Health Inspection &amp; Salvation Army Compliance Record</span>
        </div>
        <div class="overflow-x-auto border border-[var(--line)] rounded-lg">
          <table class="w-full text-left border-collapse text-xs">
            <thead>
              <tr class="bg-[#1b365d] text-white uppercase text-[10px]">
                <th class="py-1.5 px-2.5">Month</th>
                <th class="py-1.5 px-2.5 text-center">Scheduled Service Days</th>
                <th class="py-1.5 px-2.5 text-center">Days Logged</th>
                <th class="py-1.5 px-2.5 text-center">Temp Checks</th>
                <th class="py-1.5 px-2.5 text-center">Pass Rate</th>
                <th class="py-1.5 px-2.5 text-center">Flagged Excursions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[var(--line)]">
              ${months.map(ym => {
                const [yNum, mNum] = ym.split('-').map(Number);
                const lastD = new Date(yNum, mNum, 0).getDate();
                const sDays = allMonTueWedFriBetween(`${ym}-01`, `${ym}-${String(lastD).padStart(2, '0')}`);
                let loggedDays = 0, totalChecks = 0, passedChecks = 0, flagged = 0;
                sDays.forEach(ds => {
                  const dLog = state.safetyLogs && state.safetyLogs[ds];
                  if (!dLog || !dLog.temps) return;
                  let any = false;
                  TEMP_CHECKS.forEach((c, i) => {
                    const ev = evalTemp(c, dLog.temps[i]);
                    if (ev.has) {
                      any = true;
                      totalChecks++;
                      if (ev.ok) passedChecks++;
                      else flagged++;
                    }
                  });
                  if (any) loggedDays++;
                });
                const rate = totalChecks ? Math.round((passedChecks / totalChecks) * 100) + '%' : '—';
                return `
                  <tr>
                    <td class="py-1.5 px-2.5 font-bold">${esc(ym)}</td>
                    <td class="py-1.5 px-2.5 text-center">${sDays.length}</td>
                    <td class="py-1.5 px-2.5 text-center font-semibold">${loggedDays}</td>
                    <td class="py-1.5 px-2.5 text-center">${totalChecks}</td>
                    <td class="py-1.5 px-2.5 text-center font-bold ${flagged > 0 ? 'text-amber-700' : totalChecks ? 'text-emerald-700' : ''}">${rate}</td>
                    <td class="py-1.5 px-2.5 text-center font-bold ${flagged > 0 ? 'text-red-700' : ''}">${flagged}</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  
  const _lbl = (t) => typeof t === 'string' ? t : String(t.name || t.label || t.title || t.unit || '');
  const _kcIdx = TEMP_CHECKS.findIndex(t => /kitchen\s*cooler/i.test(_lbl(t)));
  const _kfIdx = TEMP_CHECKS.findIndex(t => /kitchen\s*freezer/i.test(_lbl(t)));
  const _allLogDates = Object.keys(state.safetyLogs || {})
    .filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d) && state.safetyLogs[d] && Object.values(state.safetyLogs[d].temps || {}).some(v => v !== '' && v !== null && v !== undefined))
    .sort((a, b) => b.localeCompare(a));
  const _availMonths = [...new Set(_allLogDates.map(d => d.slice(0, 7)))];
  const _histMonth = state._safetyHistMonth || 'ALL';
  const _filteredDates = _histMonth === 'ALL' ? _allLogDates : _allLogDates.filter(d => d.startsWith(_histMonth));
  const _cNotes = { '2026-06-08': 'Converted from 3°C / -4°C', '2026-06-09': 'Converted from 3°C / -3°C', '2026-06-10': 'Converted from 3.2°C / -2°C', '2026-06-11': 'Converted from 2.9°C / -3°C' };
  const _histRowsHtml = _filteredDates.map(d => {
    const tmap = (state.safetyLogs[d] && state.safetyLogs[d].temps) || {};
    const kc = _kcIdx >= 0 ? tmap[_kcIdx] : '';
    const kf = _kfIdx >= 0 ? tmap[_kfIdx] : '';
    const kcNum = kc !== '' && kc !== undefined && kc !== null ? Number(kc) : null;
    const kfNum = kf !== '' && kf !== undefined && kf !== null ? Number(kf) : null;
    const kcBadge = kcNum === null ? '<span class="opacity-50">—</span>' : (kcNum <= 41
      ? '<span class="font-bold text-emerald-800">' + kcNum + '°F</span> <span class="tag tag-OK ml-1">OK</span>'
      : '<span class="font-bold text-red-700">' + kcNum + '°F</span> <span class="tag tag-OUT ml-1">&gt;41°F</span>');
    const kfBadge = kfNum === null ? '<span class="opacity-50">—</span>' : (kfNum <= 0
      ? '<span class="font-bold text-emerald-800">' + kfNum + '°F</span> <span class="tag tag-OK ml-1">OK</span>'
      : '<span class="font-bold text-amber-800">' + kfNum + '°F</span> <span class="tag tag-LOW ml-1">&gt;0°F</span>');
    return '<tr class="' + (d === today ? 'bg-blue-50/70' : '') + '">' +
      '<td class="py-1.5 px-2.5 font-semibold whitespace-nowrap">' + esc(dLabel(d)) + ' <span class="opacity-60 font-normal">(' + esc(d) + ')</span></td>' +
      '<td class="py-1.5 px-2.5 whitespace-nowrap">' + kcBadge + '</td>' +
      '<td class="py-1.5 px-2.5 whitespace-nowrap">' + kfBadge + '</td>' +
      '<td class="py-1.5 px-2.5 text-[11px] opacity-75">' + esc(_cNotes[d] || '') + '</td>' +
      '<td class="py-1.5 px-2.5 text-right no-print"><button type="button" data-safety-open-date="' + esc(d) + '" class="kms-btn-alt px-2 py-1 text-[11px]">View Day</button></td>' +
    '</tr>';
  }).join('');
  const safetyHistoryHtml = '<div id="safety-temp-history-card" class="kms-card p-4 space-y-3">' +
    '<div class="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-2">' +
      '<div>' +
        '<h3 class="text-sm font-extrabold uppercase tracking-wider text-[#1b365d]">Kitchen Cooler &amp; Freezer Temperature Log History (2026)</h3>' +
        '<p class="text-xs opacity-70">' + _filteredDates.length + ' logged day(s) shown &bull; All readings standardized in °F (Cooler ≤41°F, Freezer ≤0°F)</p>' +
      '</div>' +
      '<div class="flex flex-wrap gap-1.5 no-print">' +
        '<button type="button" data-safety-hist-month="ALL" class="px-2.5 py-1 rounded-lg text-xs font-bold border ' + (_histMonth === 'ALL' ? 'bg-[#1b365d] text-white border-[#1b365d]' : 'kms-btn-alt border-[var(--line)]') + '">All (' + _allLogDates.length + ')</button>' +
        _availMonths.map(ym => '<button type="button" data-safety-hist-month="' + ym + '" class="px-2.5 py-1 rounded-lg text-xs font-bold border ' + (_histMonth === ym ? 'bg-[#1b365d] text-white border-[#1b365d]' : 'kms-btn-alt border-[var(--line)]') + '">' + ym + '</button>').join('') +
      '</div>' +
    '</div>' +
    '<div class="overflow-x-auto border border-[var(--line)] rounded-lg">' +
      '<table class="w-full text-left border-collapse text-xs">' +
        '<thead><tr class="bg-[#1b365d] text-white uppercase text-[10px]">' +
          '<th class="py-2 px-2.5">Date</th>' +
          '<th class="py-2 px-2.5">Kitchen Cooler (≤41°F)</th>' +
          '<th class="py-2 px-2.5">Kitchen Freezer (≤0°F)</th>' +
          '<th class="py-2 px-2.5">Notes</th>' +
          '<th class="py-2 px-2.5 text-right no-print">Action</th>' +
        '</tr></thead>' +
        '<tbody class="divide-y divide-[var(--line)]">' + (_histRowsHtml || '<tr><td colspan="5" class="py-4 text-center opacity-70">No temperature logs recorded for this filter.</td></tr>') + '</tbody>' +
      '</table>' +
    '</div>' +
  '</div>';

  main.innerHTML = `
    <div class="space-y-4">
      <!-- SA Header Banner -->
      <div class="rounded-xl border-2 border-[#1b365d] overflow-hidden shadow-sm">
        <div class="sa-hero-banner px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-sm">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-lg bg-[#b3122b] text-white flex items-center justify-center font-black text-base shadow shrink-0">SA</div>
            <div>
              <div class="text-[10px] font-bold uppercase tracking-widest text-amber-300">The Salvation Army &bull; Butler, PA &bull; ServSafe HACCP Log</div>
              <h2 class="text-base sm:text-lg font-black tracking-tight">${period.toUpperCase()} Temperature &amp; Sanitation Log — ${dLabel(refDate)}</h2>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-1.5 no-print">
            <button type="button" id="btn-print-blank-safety" class="px-3 py-1.5 rounded-lg bg-white text-[#1b365d] text-xs font-extrabold shadow hover:bg-slate-100">Print Blank Manual Sheet</button>
            <button type="button" id="btn-enter-manual-safety" class="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold">+ Enter Manual / Past Log</button>
            <button type="button" onclick="document.body.classList.remove('printing-modal'); window.print();" class="px-3.5 py-1.5 rounded-lg bg-[#b3122b] text-white text-xs font-extrabold shadow hover:opacity-95">Print ${period.charAt(0).toUpperCase() + period.slice(1)} Log (Letter)</button>
          </div>
        </div>
        <div class="p-3 kms-card rounded-none border-0 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div class="flex flex-wrap items-center gap-1.5 no-print">
            <span class="font-bold opacity-75">Log Period:</span>
            ${[['daily', 'Daily'], ['weekly', 'Weekly'], ['monthly', 'Monthly'], ['yearly', 'Yearly']].map(([k, lbl]) => `
              <button type="button" data-safety-period="${k}" class="px-2.5 py-1 rounded-lg font-bold border ${period === k ? 'bg-[#1b365d] text-white border-[#1b365d]' : 'border-[var(--line)] kms-btn-alt'}">${lbl}</button>
            `).join('')}
            <input type="date" id="safety-ref-date" value="${esc(refDate)}" class="kms-input text-xs ml-1" />
          </div>
          <span class="font-bold">Today: ${completedTemps}/${TEMP_CHECKS.length} Temps &bull; ${completedClean}/${CLEANING_TASKS.length} Sanitation</span>
        </div>
      </div>

      ${periodContentHtml}

      <!-- Sign-Off Footer -->
      <div class="kms-card p-3.5 text-xs grid grid-cols-2 sm:grid-cols-4 gap-3 print-keep">
        <div class="border-b border-slate-400 pb-1 font-semibold">Period: ${esc(period.toUpperCase())} (${esc(refDate)})</div>
        <div class="border-b border-slate-400 pb-1 font-semibold">Sanitizer PPM (50–100 Cl / 200 Quat):</div>
        <div class="border-b border-slate-400 pb-1 font-semibold">Logged By: ${esc(log.logged_by || '')}</div>
        <div class="border-b border-slate-400 pb-1 font-semibold">Kitchen Manager Review:</div>
      </div>
    
  ${safetyHistoryHtml}
</div>
  `;
}
