// js/views/eod_closeout.js — Dedicated End-of-Day (EOD) Closeout & Final Shift Checks Hub
import { TEMP_CHECKS, localDateStr, dLabel, esc, fmtNum } from '../utils.js';
import { state, getActiveUser, isStaffOrHigher, dedupeMenuPlanEntries } from '../state.js';

export function renderEodCloseout(main) {
  const today = localDateStr();
  const canEdit = typeof isStaffOrHigher === 'function' ? Boolean(isStaffOrHigher()) : true;
  const user = typeof getActiveUser === 'function' ? getActiveUser() : null;
  const staffName = (user && user.name) || 'Staff';

  const menuPlan = typeof dedupeMenuPlanEntries === 'function' ? dedupeMenuPlanEntries(Array.isArray(state.menuPlan) ? state.menuPlan : []) : (Array.isArray(state.menuPlan) ? state.menuPlan : []);
  const recipes = Array.isArray(state.recipes) ? state.recipes : [];
  const todayMp = menuPlan.find(m => m && m.service_date === today) || null;
  const todayRec = todayMp && todayMp.recipe_id ? recipes.find(r => r && r.id === todayMp.recipe_id) : null;
  const mealTitle = todayRec ? todayRec.name : ((todayMp && todayMp.custom_title) || (todayMp && todayMp.status === 'CLOSED' ? 'Closed — No Service' : 'Daily Hot Lunch'));

  const closeMeta = (todayMp && todayMp.prep_checked_items && todayMp.prep_checked_items._closeout) || null;
  const serviceClosedOut = Boolean(closeMeta || (todayMp && (todayMp.status === 'SERVED' || todayMp.status === 'CLOSED')));

  const todayLog = (state.safetyLogs && state.safetyLogs[today]) || { temps: {}, cleaning: {} };
  const totalTemps = Array.isArray(TEMP_CHECKS) && TEMP_CHECKS.length ? TEMP_CHECKS.length : 6;
  const tempsDone = Object.values(todayLog.temps || {}).filter(v => v !== null && v !== undefined && String(v).trim() !== '').length;
  const tempsComplete = tempsDone >= totalTemps;

  const activeTags = (state.storageTags || []).filter(t => t && t.status === 'STORED');
  const daysLeft = (useBy) => useBy ? Math.round((new Date(useBy + 'T12:00:00') - new Date(today + 'T12:00:00')) / 86400000) : 99;
  const expiredTags = activeTags.filter(t => daysLeft(t.use_by_date) < 0);
  const urgentTags = activeTags.filter(t => { const d = daysLeft(t.use_by_date); return d === 0 || d === 1; });
  const storageClear = expiredTags.length === 0;

  const dailyTasks = (state.checklists || []).filter(c => c && c.freq === 'daily');
  const doneTasks = dailyTasks.filter(c => Boolean(c.done)).length;
  const sanitationComplete = dailyTasks.length > 0 ? doneTasks >= dailyTasks.length : true;
  const eodSignedOff = Boolean(todayLog.eod_signed_off);
  const checksDone = [serviceClosedOut, tempsComplete, storageClear, sanitationComplete, eodSignedOff].filter(Boolean).length;
  const activeItems = (state.items || []).filter(i => i && !i.discontinued);

  const closeMetaSummary = closeMeta
    ? 'Cooked ' + closeMeta.cooked_portions + ' &bull; Served ' + closeMeta.served_portions + ' &bull; ' + closeMeta.leftover_portions + ' Left'
    : (todayMp && todayMp.served_portions != null ? 'Served ' + todayMp.served_portions : 'Close out lunch below');

  const step1Detail = closeMeta
    ? 'Recorded: <strong>' + closeMeta.cooked_portions + '</strong> cooked, <strong>' + closeMeta.served_portions + '</strong> served, <strong>' + closeMeta.leftover_portions + '</strong> leftover portion(s).'
    : 'Enter portions cooked and patrons served to deduct raw stock, Day-Dot leftovers, and update forecasts.';

  const signoffDetail = eodSignedOff
    ? '<span class="font-extrabold text-emerald-700">&#10003; Closeout recorded by ' + esc(todayLog.eod_signed_by || staffName) + '</span>' + (todayLog.eod_signed_at ? ' at ' + esc(todayLog.eod_signed_at) : '') + (todayLog.eod_auto_closed ? ' (Automatic 11:59 PM Closeout)' : (todayLog.eod_had_undone ? ' (Includes items signed off as Not Done)' : '')) + '.'
    : 'Signing off as <strong>' + esc(staffName) + '</strong> stamps today\'s EOD log (unfinished items are recorded as <strong>Not Done</strong>). Auto-closeout runs daily at <strong>11:59 PM</strong>.';

  const checklistRowsHtml = dailyTasks.length
    ? dailyTasks.map(t => {
        const isDone = Boolean(t.done);
        const stampText = isDone
          ? '&#10003; ' + esc(t.done_by || staffName) + (t.done_at ? ' &bull; ' + esc(t.done_at) : '')
          : (eodSignedOff ? '&times; Signed Off &mdash; Not Done' : '&times; Not Done');
        const cardCls = isDone ? 'border-emerald-300 bg-emerald-50/40' : 'border-amber-300/80 bg-amber-50/20';
        const curCls = (isDone || !canEdit) ? 'cursor-default' : 'cursor-pointer';
        const ctrlHtml = isDone
          ? '<span class="inline-flex items-center justify-center w-5 h-5 rounded bg-emerald-600 text-white font-black text-xs shrink-0" title="Completed &amp; locked">&#10003;</span>'
          : '<input type="checkbox" data-eod-chk-id="' + esc(t.id) + '" ' + (!canEdit ? 'disabled' : '') + ' class="w-4 h-4 accent-[#1b365d] shrink-0" title="Mark done now (once checked, locked here)" />';
        const titleCls = isDone ? 'font-semibold line-through opacity-75' : 'font-semibold';
        const badgeCls = isDone ? 'text-[10px] font-extrabold shrink-0 text-emerald-800' : 'text-[10px] font-extrabold shrink-0 text-[#b3122b]';
        return '<label class="flex items-center justify-between gap-3 p-2.5 rounded-lg border ' + cardCls + ' text-xs ' + curCls + '"><div class="flex items-center gap-2.5 min-w-0">' + ctrlHtml + '<span class="' + titleCls + '">' + esc(t.title) + '</span></div><span class="' + badgeCls + '">' + stampText + '</span></label>';
      }).join('')
    : '<p class="text-xs opacity-70">No daily checklist tasks configured.</p>';

  const datalistOptsHtml = activeItems.map(i => {
    const metaLabel = (i.sku ? i.sku + ' · ' : '') + (i.location || '') + ' (' + fmtNum(i.on_hand) + ' ' + (i.unit || '') + ')';
    return '<option value="' + esc(i.name) + '" label="' + esc(metaLabel) + '"></option>';
  }).join('');

  const step1BtnHtml = canEdit
    ? '<button type="button" data-mp-closeout="' + esc(today) + '" class="px-4 py-2 rounded-lg ' + (serviceClosedOut ? 'kms-btn-alt' : 'kms-btn-primary shadow') + ' text-xs font-extrabold no-print shrink-0">' + (serviceClosedOut ? 'Review / Update Closeout &#10003;' : 'Open Closeout: Stock & Leftovers') + '</button>'
    : '';

  const tossBtnHtml = (expiredTags.length && canEdit)
    ? '<button type="button" id="btn-storage-toss-expired" class="kms-btn-primary px-3 py-1.5 text-xs font-extrabold">Toss All Expired (' + expiredTags.length + ')</button>'
    : '';

  const step4FormHtml = canEdit
    ? '<form id="form-eod-writein-deduct" class="kms-card p-4 space-y-2.5 border-l-4 border-l-amber-500 no-print"><div class="flex flex-wrap items-center justify-between gap-2"><div><div class="text-[10px] font-extrabold uppercase tracking-wider text-amber-800">Step 4 &bull; Write-In Waste / "Crack" or Store-Use (Blank = No Waste)</div><div class="text-xs opacity-75">Type an item name/SKU, quantity, and category/reason (e.g. "Waste: Dropped" or "Store-Use: Prep"). Leave blank if there is no waste.</div></div><button type="button" id="btn-eod-no-waste" class="kms-btn-alt px-3 py-1.5 text-xs font-bold">No Waste Today</button></div><datalist id="kms-eod-stock-datalist">' + datalistOptsHtml + '</datalist><div class="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end text-xs"><label class="sm:col-span-4 font-bold">Stock Item (Write-In)<input name="itemQuery" type="text" list="kms-eod-stock-datalist" placeholder="Type item name or SKU..." class="kms-input w-full mt-1 text-xs py-1.5" /></label><label class="sm:col-span-2 font-bold">Qty<input name="qty" type="number" step="0.5" min="0" placeholder="0 (none)" class="kms-input w-full mt-1 text-xs font-bold text-center py-1.5" /></label><label class="sm:col-span-4 font-bold">Category &amp; Reason (Write-In)<input name="categoryReason" type="text" placeholder="e.g. Waste: Dropped / Crack or Store-Use: Prep" class="kms-input w-full mt-1 text-xs py-1.5" /></label><div class="sm:col-span-2"><button type="submit" class="kms-btn-navy w-full py-1.5 text-xs font-extrabold">Record Entry</button></div></div></form>'
    : '';

  const signoffPrimaryLabel = eodSignedOff ? 'Update Sign-Off' : (doneTasks < dailyTasks.length ? 'Sign Off (Mark Remaining Not Done)' : 'Sign Off EOD Closeout');
  const step5FooterHtml = canEdit
    ? '<div class="pt-3 border-t border-[var(--line)] flex flex-wrap items-center justify-between gap-3 no-print"><div class="text-xs opacity-85">' + signoffDetail + '</div><div class="flex flex-wrap items-center gap-2"><button type="button" id="btn-eod-signoff" class="kms-btn-navy px-4 py-2 text-xs font-extrabold">' + signoffPrimaryLabel + '</button><button type="button" id="btn-eod-signoff-lock" class="kms-btn-primary px-4 py-2 text-xs font-extrabold">Sign Off &amp; Lock Screen</button></div></div>'
    : '';

  const readyBadgeCls = checksDone === 5 ? 'px-2.5 py-1 rounded-full text-xs font-extrabold bg-emerald-500 text-white' : 'px-2.5 py-1 rounded-full text-xs font-extrabold bg-white/15 text-amber-200 border border-white/25';
  const s1CardCls = serviceClosedOut ? 'kms-card p-3.5 border-t-4 border-t-emerald-600' : 'kms-card p-3.5 border-t-4 border-t-[#b3122b]';
  const s1ValCls = serviceClosedOut ? 'text-base font-black text-emerald-700 mt-0.5' : 'text-base font-black text-[#b3122b] mt-0.5';
  const s2CardCls = tempsComplete ? 'kms-card p-3.5 border-t-4 border-t-emerald-600' : 'kms-card p-3.5 border-t-4 border-t-amber-500';
  const s2ValCls = tempsComplete ? 'text-base font-black text-emerald-700 mt-0.5' : 'text-base font-black text-amber-700 mt-0.5';
  const s3CardCls = storageClear ? 'kms-card p-3.5 border-t-4 border-t-emerald-600' : 'kms-card p-3.5 border-t-4 border-t-[#b3122b]';
  const s5CardCls = eodSignedOff ? 'kms-card p-3.5 border-t-4 border-t-emerald-600' : 'kms-card p-3.5 border-t-4 border-t-amber-500';
  const s5ValCls = eodSignedOff ? 'text-base font-black text-emerald-700 mt-0.5' : 'text-base font-black text-amber-700 mt-0.5';
  const step1BoxCls = serviceClosedOut ? 'kms-card p-4 flex flex-wrap items-center justify-between gap-3 border-l-4 border-l-emerald-600' : 'kms-card p-4 flex flex-wrap items-center justify-between gap-3 border-l-4 border-l-[#b3122b]';
  const step2BoxCls = tempsComplete ? 'kms-card p-4 flex flex-col justify-between gap-3 border-l-4 border-l-emerald-600' : 'kms-card p-4 flex flex-col justify-between gap-3 border-l-4 border-l-amber-500';
  const step3BoxCls = storageClear ? 'kms-card p-4 flex flex-col justify-between gap-3 border-l-4 border-l-emerald-600' : 'kms-card p-4 flex flex-col justify-between gap-3 border-l-4 border-l-[#b3122b]';

  main.innerHTML = '<div id="kms-eod-hub-root" class="space-y-4">' +
    '<div class="rounded-xl border-2 border-[#1b365d] overflow-hidden shadow-sm"><div class="sa-hero-banner px-4 py-3 flex flex-wrap items-center justify-between gap-3"><div class="flex items-center gap-3 min-w-0"><div class="w-10 h-10 rounded-lg bg-[#b3122b] text-white flex items-center justify-center font-black text-base shadow shrink-0">SA</div><div class="min-w-0"><div class="text-[10px] font-bold uppercase tracking-widest text-amber-300">The Salvation Army &bull; Butler, PA &bull; End-of-Day Closeout</div><h2 class="text-base sm:text-lg font-black tracking-tight leading-tight">EOD Closeout &amp; Final Shift Checks &mdash; ' + esc(dLabel(today)) + '</h2><div class="text-xs text-white/85 mt-0.5">Complete steps after lunch and before 2:30 PM lock-up; auto-closes daily at 11:59 PM.</div></div></div><div class="flex flex-wrap items-center gap-2 no-print"><span class="' + readyBadgeCls + '">' + checksDone + ' / 5 Ready</span><button type="button" onclick="document.body.classList.remove(\'printing-modal\'); window.print();" class="px-3.5 py-1.5 rounded-lg bg-white text-[#1b365d] text-xs font-extrabold shadow hover:bg-slate-100">Print EOD Sheet</button></div></div></div>' +
    '<div class="grid grid-cols-2 lg:grid-cols-4 gap-3">' +
      '<div class="' + s1CardCls + '"><div class="text-[10px] font-extrabold uppercase tracking-wider opacity-70">1. Service &amp; Stock</div><div class="' + s1ValCls + '">' + (serviceClosedOut ? '&#10003; Logged' : 'Pending') + '</div><div class="text-[11px] opacity-75 mt-0.5">' + closeMetaSummary + '</div></div>' +
      '<div class="' + s2CardCls + '"><div class="text-[10px] font-extrabold uppercase tracking-wider opacity-70">2. Temps &amp; Cooling</div><div class="' + s2ValCls + '">' + tempsDone + ' / ' + totalTemps + ' <span class="text-xs font-bold opacity-70">logged</span></div><div class="text-[11px] opacity-75 mt-0.5">' + (tempsComplete ? 'All checks recorded' : 'Verify cooler/hot hold &amp; cooling') + '</div></div>' +
      '<div class="' + s3CardCls + '"><div class="text-[10px] font-extrabold uppercase tracking-wider opacity-70">3. Storage &amp; Day-Dots</div><div class="text-base font-black text-[#1b365d] mt-0.5">' + activeTags.length + ' Active <span class="text-xs font-bold ' + (expiredTags.length ? 'text-[#b3122b]' : 'opacity-65') + '">(' + expiredTags.length + ' exp)</span></div><div class="text-[11px] opacity-75 mt-0.5">' + (urgentTags.length ? urgentTags.length + ' use today/tomorrow' : 'No expired containers') + '</div></div>' +
      '<div class="' + s5CardCls + '"><div class="text-[10px] font-extrabold uppercase tracking-wider opacity-70">5. Sanitation &amp; Sign-Off</div><div class="' + s5ValCls + '">' + (eodSignedOff ? '&#10003; Signed Off' : doneTasks + '/' + dailyTasks.length + ' Tasks') + '</div><div class="text-[11px] opacity-75 mt-0.5 truncate">' + (eodSignedOff ? esc(todayLog.eod_signed_by || staffName) + (todayLog.eod_signed_at ? ' &bull; ' + esc(todayLog.eod_signed_at) : '') : 'Complete before 2:30 PM') + '</div></div>' +
    '</div>' +
    '<div class="' + step1BoxCls + '"><div class="space-y-0.5 min-w-0"><div class="text-[10px] font-extrabold uppercase tracking-wider text-[#1b365d]">Step 1 &bull; Cooked Stock Deduction, Leftovers &amp; Attendance</div><div class="text-sm font-black">' + esc(mealTitle) + '</div><div class="text-xs opacity-75">' + step1Detail + '</div></div>' + step1BtnHtml + '</div>' +
    '<div class="grid grid-cols-1 md:grid-cols-2 gap-3">' +
      '<div class="' + step2BoxCls + '"><div><div class="text-[10px] font-extrabold uppercase tracking-wider text-[#1b365d]">Step 2 &bull; Daily Temps &amp; 2-Stage Cooling</div><div class="text-xs opacity-80 mt-1"><strong>' + tempsDone + ' of ' + totalTemps + '</strong> temperature checks logged today. Verify hot leftovers cool <strong>135&deg;F &rarr; 70&deg;F (2h)</strong> and <strong>&le;41&deg;F (6h total)</strong>.</div></div><div class="flex items-center justify-between gap-2 no-print"><span class="tag ' + (tempsComplete ? 'tag-OK' : 'tag-LOW') + '">' + (tempsComplete ? 'Temps Complete' : 'Needs Check') + '</span><button type="button" id="btn-eod-go-safety" class="kms-btn-alt px-3 py-1.5 text-xs font-bold">Open Temps &amp; Cleaning &rarr;</button></div></div>' +
      '<div class="' + step3BoxCls + '"><div><div class="text-[10px] font-extrabold uppercase tracking-wider text-[#1b365d]">Step 3 &bull; Cooler / Freezer Storage &amp; Expirations</div><div class="text-xs opacity-80 mt-1"><strong>' + activeTags.length + '</strong> active container(s) &bull; <span class="' + (expiredTags.length ? 'text-[#b3122b] font-extrabold' : 'text-emerald-700 font-bold') + '">' + expiredTags.length + ' expired</span> &bull; <span class="font-bold text-amber-800">' + urgentTags.length + ' use today/tomorrow</span></div></div><div class="flex flex-wrap items-center justify-end gap-2 no-print">' + tossBtnHtml + '<button type="button" id="btn-eod-go-storage" class="kms-btn-alt px-3 py-1.5 text-xs font-bold">Open Storage Log &rarr;</button></div></div>' +
    '</div>' +
    step4FormHtml +
    '<div class="kms-card p-4 space-y-3 border-l-4 border-l-[#1b365d]"><div class="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-2"><div><div class="text-[10px] font-extrabold uppercase tracking-wider text-[#1b365d]">Step 5 &bull; Final Sanitation, Not-Done Sign-Off &amp; 11:59 PM Auto Closeout</div><h3 class="text-sm font-black">Daily Closeout Checklist (' + doneTasks + '/' + dailyTasks.length + ' Done)</h3><p class="text-[11px] opacity-75">Checked items are timestamped and locked from alteration; unfinished items show <strong>&times;</strong> and can be completed now or signed off as <strong>Not Done</strong>. Auto-closes daily at <strong>11:59 PM</strong>.</p></div><button type="button" id="btn-eod-go-checklists" class="kms-btn-alt px-3 py-1.5 text-xs font-bold no-print">Weekly / Monthly Checklists &rarr;</button></div><div class="grid grid-cols-1 md:grid-cols-2 gap-2">' + checklistRowsHtml + '</div>' + step5FooterHtml + '</div>' +
  '</div>';
}
