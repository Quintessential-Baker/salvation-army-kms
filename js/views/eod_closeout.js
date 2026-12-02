// js/views/eod_closeout.js — Dedicated End-of-Day (EOD) Closeout & Final Shift Checks Hub
import { localDateStr, dLabel, esc, fmtNum } from '../utils.js';
import { state, saveState, getActiveUser, isStaffOrHigher, logActivity, dedupeMenuPlanEntries } from '../state.js';

export function renderEodCloseout(main) {
  const today = localDateStr();
  const canEdit = typeof isStaffOrHigher === 'function' ? isStaffOrHigher() : true;
  const user = typeof getActiveUser === 'function' ? getActiveUser() : null;
  const staffName = (user && user.name) || 'Staff';

  const menuPlan = dedupeMenuPlanEntries(Array.isArray(state.menuPlan) ? state.menuPlan : []);
  const recipes = Array.isArray(state.recipes) ? state.recipes : [];
  const todayMp = menuPlan.find(m => m.service_date === today) || null;
  const todayRec = todayMp && todayMp.recipe_id ? recipes.find(r => r.id === todayMp.recipe_id) : null;
  const mealTitle = todayRec
    ? todayRec.name
    : ((todayMp && todayMp.custom_title) || (todayMp && todayMp.status === 'CLOSED' ? 'Closed — No Service' : 'Daily Hot Lunch'));

  const closeMeta = (todayMp && todayMp.prep_checked_items && todayMp.prep_checked_items._closeout) || null;
  const serviceClosedOut = Boolean(closeMeta || (todayMp && todayMp.status === 'SERVED'));

  const activeTags = (state.storageTags || []).filter(t => t && t.status === 'STORED');
  const daysLeft = (useBy) => useBy ? Math.round((new Date(useBy + 'T12:00:00') - new Date(today + 'T12:00:00')) / 86400000) : 99;
  const expiredTags = activeTags.filter(t => daysLeft(t.use_by_date) < 0);
  const urgentTags = activeTags.filter(t => { const d = daysLeft(t.use_by_date); return d === 0 || d === 1; });

  const dailyTasks = (state.checklists || []).filter(c => c && c.freq === 'daily');
  const doneTasks = dailyTasks.filter(c => Boolean(c.done)).length;

  const todayLog = (state.safetyLogs && state.safetyLogs[today]) || {};
  const eodSignedOff = Boolean(todayLog.eod_signed_off);

  const activeItems = (state.items || []).filter(i => i && !i.discontinued);

  main.innerHTML = `
    <div id="kms-eod-hub-root" class="space-y-4">
      <div class="rounded-xl border-2 border-[#1b365d] overflow-hidden shadow-sm">
        <div class="sa-hero-banner px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-sm">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-lg bg-[#b3122b] text-white flex items-center justify-center font-black text-base shadow shrink-0">SA</div>
            <div>
              <div class="text-[10px] font-bold uppercase tracking-widest text-amber-300">The Salvation Army &bull; Butler, PA &bull; End-of-Day Closeout</div>
              <h2 class="text-base sm:text-lg font-black tracking-tight">EOD Closeout &amp; Final Shift Checks &mdash; ${esc(dLabel(today))}</h2>
              <div class="text-xs text-white/85 mt-0.5">Everything needed after lunch &amp; before 2:30 PM departure in one simple checklist.</div>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-2 no-print">
            <button type="button" onclick="document.body.classList.remove('printing-modal'); window.print();" class="px-3.5 py-2 rounded-lg bg-white text-[#1b365d] text-xs font-extrabold shadow hover:bg-slate-100">Print EOD Sheet (Letter)</button>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div class="kms-card p-3.5 border-t-4 ${serviceClosedOut ? 'border-t-emerald-600' : 'border-t-[#b3122b]'}">
          <div class="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">1. Service &amp; Stock</div>
          <div class="text-base font-black ${serviceClosedOut ? 'text-emerald-700' : 'text-[#b3122b]'} mt-0.5">${serviceClosedOut ? '✓ Logged' : 'Pending'}</div>
          <div class="text-[11px] text-slate-600 mt-0.5">${closeMeta ? `Cooked ${closeMeta.cooked_portions} &bull; Served ${closeMeta.served_portions} &bull; ${closeMeta.leftover_portions} Left` : (todayMp && todayMp.served_portions != null ? `Served ${todayMp.served_portions}` : 'Tap below to close out')}</div>
        </div>

        <div class="kms-card p-3.5 border-t-4 ${expiredTags.length ? 'border-t-[#b3122b]' : 'border-t-[#1b365d]'}">
          <div class="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">2. Storage &amp; Expiration</div>
          <div class="text-base font-black text-[#1b365d] mt-0.5">${activeTags.length} Active <span class="text-xs font-bold text-slate-500">(${expiredTags.length} exp)</span></div>
          <div class="text-[11px] text-slate-600 mt-0.5">${urgentTags.length ? `${urgentTags.length} to use today/tomorrow` : 'All Day-Dots checked'}</div>
        </div>

        <div class="kms-card p-3.5 border-t-4 border-t-[#1b365d]">
          <div class="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">3. Daily Sanitation</div>
          <div class="text-base font-black text-[#1b365d] mt-0.5">${doneTasks} / ${dailyTasks.length} <span class="text-xs font-bold text-slate-500">done</span></div>
          <div class="text-[11px] text-slate-600 mt-0.5">Wash, sanitize, sweep, mop &amp; trash</div>
        </div>

        <div class="kms-card p-3.5 border-t-4 ${eodSignedOff ? 'border-t-emerald-600' : 'border-t-amber-500'}">
          <div class="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">4. Shift Sign-Off</div>
          <div class="text-base font-black ${eodSignedOff ? 'text-emerald-700' : 'text-amber-700'} mt-0.5">${eodSignedOff ? '✓ Signed Off' : 'Open Shift'}</div>
          <div class="text-[11px] text-slate-600 mt-0.5 truncate">${eodSignedOff ? `By ${esc(todayLog.eod_signed_by || staffName)}${todayLog.eod_signed_at ? ` at ${esc(todayLog.eod_signed_at)}` : ''}` : 'Complete before 2:30 PM'}</div>
        </div>
      </div>

      <div class="kms-card p-4 flex flex-wrap items-center justify-between gap-3 border-l-4 ${serviceClosedOut ? 'border-l-emerald-600' : 'border-l-[#b3122b]'}">
        <div class="space-y-0.5">
          <div class="text-[10px] font-extrabold uppercase tracking-wider text-[#1b365d]">Step 1 &bull; Cooked Inventory, Leftovers &amp; Attendance</div>
          <div class="text-sm font-black text-slate-900">${esc(mealTitle)}</div>
          <div class="text-xs text-slate-600">
            ${closeMeta
              ? `Recorded: <strong>${closeMeta.cooked_portions}</strong> cooked, <strong>${closeMeta.served_portions}</strong> served, <strong>${closeMeta.leftover_portions}</strong> leftover portion(s).`
              : 'Enter portions cooked and patrons served to deduct raw stock, tag leftovers, and update forecasts.'}
          </div>
        </div>
        ${canEdit ? `
        <button type="button" data-mp-closeout="${esc(today)}" class="px-4 py-2 rounded-lg ${serviceClosedOut ? 'bg-emerald-100 hover:bg-emerald-200 text-emerald-950 border border-emerald-300' : 'bg-[#b3122b] hover:bg-[#991b1b] text-white shadow'} text-xs font-extrabold no-print">
          ${serviceClosedOut ? 'Review / Update Closeout ✓' : 'Open Closeout: Stock & Leftovers'}
        </button>` : ''}
      </div>

      <div class="kms-card p-4 space-y-2.5 border-l-4 border-l-[#1b365d]">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div class="text-[10px] font-extrabold uppercase tracking-wider text-[#1b365d]">Step 2 &bull; Cooler / Freezer Storage &amp; Expiration Check</div>
            <div class="text-xs text-slate-700 mt-0.5">
              <strong>${activeTags.length}</strong> active container(s) in storage &bull;
              <span class="${expiredTags.length ? 'text-[#b3122b] font-extrabold' : 'text-emerald-700 font-bold'}">${expiredTags.length} expired</span> &bull;
              <span class="font-bold text-amber-800">${urgentTags.length} use today/tomorrow</span>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-2 no-print">
            ${expiredTags.length && canEdit ? '<button type="button" id="btn-storage-toss-expired" class="px-3 py-1.5 rounded-lg bg-[#b3122b] hover:bg-[#991b1b] text-white text-xs font-extrabold">Toss All Expired (' + expiredTags.length + ')</button>' : ''}
            <button type="button" id="btn-eod-go-storage" class="kms-btn-alt px-3 py-1.5 text-xs font-bold">Open Storage Log &rarr;</button>
          </div>
        </div>
      </div>

      ${canEdit ? `
      <form id="form-eod-quick-deduct" class="kms-card p-4 space-y-2.5 border-l-4 border-l-amber-500 no-print">
        <div>
          <div class="text-[10px] font-extrabold uppercase tracking-wider text-amber-800">Step 3 &bull; Log Dropped / Spoiled ("Crack") or Extra Pull (Optional)</div>
          <div class="text-xs text-slate-600">Use only for accidental spills/drops or extra items not already deducted in Step 1.</div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end">
          <label class="sm:col-span-2 text-[11px] font-bold text-slate-700">Type
            <select name="txType" class="kms-input w-full mt-1 text-xs font-bold py-1.5">
              <option value="WASTE">Waste / Crack</option>
              <option value="STORE_USE">Extra Store-Use</option>
            </select>
          </label>
          <label class="sm:col-span-4 text-[11px] font-bold text-slate-700">Stock Item
            <select name="itemId" class="kms-input w-full mt-1 text-xs py-1.5">
              ${activeItems.map(i => `<option value="${esc(i.id)}">${esc(i.name)} (${fmtNum(i.on_hand)} ${esc(i.unit || '')})</option>`).join('')}
            </select>
          </label>
          <label class="sm:col-span-2 text-[11px] font-bold text-slate-700">Qty
            <input name="qty" type="number" step="0.5" min="0.5" required placeholder="1" class="kms-input w-full mt-1 text-xs font-bold text-center py-1.5" />
          </label>
          <label class="sm:col-span-2 text-[11px] font-bold text-slate-700">Reason
            <select name="reason" class="kms-input w-full mt-1 text-xs py-1.5">
              <option>Dropped / Crack</option>
              <option>Expired / Spoiled</option>
              <option>Salad Bar / Extra Pull</option>
              <option>Overcooked</option>
            </select>
          </label>
          <div class="sm:col-span-2">
            <button type="submit" class="kms-btn-navy w-full py-1.5 text-xs font-extrabold">Log &amp; Deduct</button>
          </div>
        </div>
      </form>` : ''}

      <div class="kms-card p-4 space-y-3 border-l-4 border-l-[#1b365d]">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-2">
          <div>
            <div class="text-[10px] font-extrabold uppercase tracking-wider text-[#1b365d]">Step 4 &bull; Final Sanitation &amp; 2:30 PM Shift Sign-Off</div>
            <h3 class="text-sm font-black text-slate-900">Daily Closeout Checklist (${doneTasks}/${dailyTasks.length})</h3>
          </div>
          <button type="button" id="btn-eod-go-checklists" class="kms-btn-alt px-3 py-1.5 text-xs font-bold no-print">Weekly / Monthly Checklists &rarr;</button>
        </div>

        <div class="space-y-1.5">
          ${dailyTasks.map(t => `
            <label class="flex items-center justify-between gap-3 p-2.5 rounded-lg border ${t.done ? 'border-emerald-300 bg-emerald-50/40' : 'border-[var(--line)] bg-white'} text-xs cursor-pointer">
              <div class="flex items-center gap-2.5">
                <input type="checkbox" data-eod-chk-id="${esc(t.id)}" ${t.done ? 'checked' : ''} ${!canEdit ? 'disabled' : ''} class="w-4 h-4 accent-[#1b365d]" />
                <span class="font-semibold ${t.done ? 'line-through text-slate-500' : 'text-slate-900'}">${esc(t.title)}</span>
              </div>
              <span class="text-[10px] font-bold text-slate-500 shrink-0">${t.done && t.done_by ? `✓ ${esc(t.done_by)}` : esc(t.category || 'Daily')}</span>
            </label>
          `).join('') || '<p class="text-xs text-slate-500">No daily checklist tasks configured.</p>'}
        </div>

        ${canEdit ? `
        <div class="pt-3 border-t border-[var(--line)] flex flex-wrap items-center justify-between gap-3 no-print">
          <div class="text-xs text-slate-700">
            ${eodSignedOff
              ? `<span class="font-extrabold text-emerald-800">✓ Shift signed off by ${esc(todayLog.eod_signed_by || staffName)}</span>${todayLog.eod_signed_at ? ` at ${esc(todayLog.eod_signed_at)}` : ''}.`
              : `Signing off as <strong>${esc(staffName)}</strong> stamps today's closeout log.`}
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button type="button" id="btn-eod-signoff" class="px-4 py-2 rounded-lg bg-[#1b365d] hover:bg-[#14294a] text-white text-xs font-extrabold shadow">
              ${eodSignedOff ? 'Update Sign-Off' : 'Sign Off EOD Closeout'}
            </button>
            <button type="button" id="btn-eod-signoff-lock" class="px-4 py-2 rounded-lg bg-[#b3122b] hover:bg-[#991b1b] text-white text-xs font-extrabold shadow">
              Sign Off &amp; Lock Screen
            </button>
          </div>
        </div>` : ''}
      </div>
    </div>`;
}
