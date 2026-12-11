// js/views/report.js — Management Executive, Funding & Donation Reports

import { TEMP_CHECKS, localDateStr, addDays, serviceDaysBetween, esc } from '../utils.js';
import {
  state, getActiveUser, isMgmtOrHigher, getEffectiveUnitPrice, computeAccurateOrderSuggestions, itemStatus, itemNeed, getForecastMetrics, forecastWeekday
} from '../state.js';

export function renderReport(main) {
  const canSeePrices = isMgmtOrHigher(getActiveUser());
  if (!isMgmtOrHigher()) {
    main.innerHTML = `
      <div class="kms-card p-6 max-w-lg mx-auto text-center space-y-2">
        <div class="tag tag-OUT inline-block">MANAGEMENT ONLY</div>
        <h2 class="text-base font-bold">Restricted Executive &amp; Funding Reports</h2>
        <p class="text-xs opacity-75">This section contains financial, donation, and management reports and is restricted to Management accounts.</p>
      </div>
    `;
    return;
  }

  const today = localDateStr();
  const rm = state.reportMonth || today.slice(0, 7);
  const rangeMode = state.reportRange || 'month';
  const months = [];
  for (let i = 0; i < 12; i++) {
    const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - i);
    months.push(localDateStr(d).slice(0, 7));
  }

  let startStr = rm + '-01';
  let endStr = rm + '-31';
  let periodLabel = `Month: ${rm}`;
  if (rangeMode === '30d') { startStr = addDays(today, -29); endStr = today; periodLabel = `Last 30 Days (${startStr} to ${today})`; }
  else if (rangeMode === '90d') { startStr = addDays(today, -89); endStr = today; periodLabel = `Last 90 Days (${startStr} to ${today})`; }
  else if (rangeMode === 'ytd') { startStr = today.slice(0, 4) + '-01-01'; endStr = today; periodLabel = `Year-to-Date (${today.slice(0, 4)})`; }
  else if (rangeMode === '365d') { startStr = addDays(today, -364); endStr = today; periodLabel = `Last 12 Months (${startStr} to ${today})`; }

  const inPeriod = (ds) => { const s = String(ds || '').slice(0, 10); return s >= startStr && s <= endStr; };

  const servedDays = state.menuPlan.filter(m => m.status === 'SERVED' && inPeriod(m.service_date));
  const meals = servedDays.reduce((s, m) => s + (m.served_portions || 0), 0);
  const avgPerDay = servedDays.length ? (meals / servedDays.length) : 0;

  const recvs = state.transactions.filter(t => t.tx_type === 'RECEIVE' && inPeriod(t.tx_date));
  const donatedRecvs = recvs.filter(t => /donat|food bank/i.test(t.source || ''));
  const purchasedRecvs = recvs.filter(t => !/donat|food bank/i.test(t.source || ''));
  const getPoPeriodDate = (p) => String(
    p.received_date || p.approved_date || p.approved_at || p.requested_date || p.created_at || p.updated_at || ''
  ).slice(0, 10);

  const calcPoTotal = (p) => {
    const vt = Number(p.verified_total || 0);
    if (vt > 0) return vt;
    const noteMatch = String(p.notes || '').match(/Verified Total:\s*\$([\d,]+(?:\.\d+)?)/i);
    if (noteMatch) {
      const parsed = parseFloat(noteMatch[1].replace(/,/g, ''));
      if (parsed > 0) return parsed;
    }
    return (p.lines || []).reduce((ls, l) => {
      const q = Number(l.received ?? l.qty ?? 0);
      if (q <= 0) return ls;
      let up = Number(l.unit_price || l.price || 0);
      if (up <= 0 && !l.isFee) {
        const it = state.items.find(i => i.id === l.item_id);
        if (it) up = getEffectiveUnitPrice(it).price * Number(l.packQty || 1);
      }
      return ls + (q * up);
    }, 0);
  };

  const closedPeriodPOs = (state.purchaseOrders || []).filter(p => p && p.status === 'closed' && inPeriod(getPoPeriodDate(p)));
  const orderedPeriodPOs = (state.purchaseOrders || []).filter(p => p && ['ordered', 'approved', 'APPROVED_ORDERED'].includes(p.status) && inPeriod(getPoPeriodDate(p)));

  const poSpend = closedPeriodPOs.reduce((s, p) => s + calcPoTotal(p), 0);
  const orderedSpend = orderedPeriodPOs.reduce((s, p) => s + calcPoTotal(p), 0);

  const txLineSpend = (t) => {
    if (Number(t.cost || 0) > 0) return Number(t.cost);
    const item = state.items.find(i => i.id === t.item_id);
    const unitP = item ? getEffectiveUnitPrice(item).price : 0;
    return Number(t.qty || 0) * unitP;
  };
  const txSpend = purchasedRecvs.reduce((s, t) => s + txLineSpend(t), 0);

  const spend = poSpend > 0 ? poSpend : (txSpend > 0 ? txSpend : orderedSpend);

  const sumVendorPOs = (list, rx) => list.filter(p => rx.test(String(p.vendor || ''))).reduce((s, p) => s + calcPoTotal(p), 0);
  const sumVendorTx = (rx) => purchasedRecvs.filter(t => rx.test(String(t.source || ''))).reduce((s, t) => s + txLineSpend(t), 0);

  const jbSpend = poSpend > 0
    ? sumVendorPOs(closedPeriodPOs, /jordan/i)
    : (txSpend > 0 ? sumVendorTx(/jordan/i) : sumVendorPOs(orderedPeriodPOs, /jordan/i));
  const mdSpend = poSpend > 0
    ? sumVendorPOs(closedPeriodPOs, /marb/i)
    : (txSpend > 0 ? sumVendorTx(/marb/i) : sumVendorPOs(orderedPeriodPOs, /marb/i));

  const costPerMeal = meals > 0 && spend > 0 ? (spend / meals) : 0;

  const waste = state.transactions.filter(t => t.tx_type === 'WASTE' && inPeriod(t.tx_date)); const wasteDollars = waste.reduce((s, t) => s + Number(t.cost_impact || 0), 0);
  const savedLeftovers = (state.storageTags || []).filter(t => t.status === 'USED' && inPeriod(t.prep_date)).length;

  let checks = 0, fails = 0;
  Object.keys(state.safetyLogs || {}).filter(d => inPeriod(d)).forEach(d => {
    const t = state.safetyLogs[d].temps || {};
    TEMP_CHECKS.forEach((c, i) => {
      if (t[i] === undefined || t[i] === null || t[i] === '') return;
      checks++;
      if (c[1] === 'max' ? Number(t[i]) > c[2] : Number(t[i]) < c[2]) fails++;
    });
  });
  const safetyPct = checks ? Math.round(((checks - fails) / checks) * 100) : null;

  const activeItems = state.items.filter(x => !x.discontinued);
  const stockValue = activeItems.reduce((s, x) => s + (x.on_hand || 0) * getEffectiveUnitPrice(x).price, 0);
  const lowItems = computeAccurateOrderSuggestions(30).map(s => {
    const x = activeItems.find(it => it.id === s.itemId) || { id: s.itemId, name: s.name, vendor: s.vendor, on_hand: s.onHand, par: s.parTarget, unit: s.baseUnit };
    const needCases = s.orderQty;
    const estCost = Math.round(needCases * Number(s.unitPrice || 0) * 100) / 100;
    return { item: x, needCases, estCost, orderUnit: s.unit };
  }).sort((a, b) => b.needCases - a.needCases);
  const restockCost = lowItems.reduce((s, r) => s + r.estCost, 0);
  const parHealthPct = activeItems.length ? Math.round(((activeItems.length - lowItems.length) / activeItems.length) * 100) : 100;

  const fc = getForecastMetrics();
  const proj30Meals = Math.round(fc.avgRecent * 17);
  const proj90Meals = Math.round(fc.avgRecent * 51);
  const proj365Meals = Math.round(fc.avgRecent * 204);
  const benchPerMeal = costPerMeal > 0 ? costPerMeal : 3.25;
  const usingBench = costPerMeal <= 0;
  const proj30Budget = Math.round(proj30Meals * benchPerMeal);
  const proj90Budget = Math.round(proj90Meals * benchPerMeal);
  const proj365Budget = Math.round(proj365Meals * benchPerMeal);
  const next7Days = serviceDaysBetween(today, addDays(today, 14)).slice(0, 7);
  const next7Meals = next7Days.reduce((s, d) => s + forecastWeekday(d), 0);
  const peakDow = Object.entries(fc.dowFactor || {}).sort((a, b) => b[1] - a[1])[0];

  const suggestions = [];
  if (lowItems.length > 0) {
    suggestions.push(`<strong>Restock Funding / Purchase Request:</strong> ${lowItems.length} staple item(s) are below Par (${lowItems.reduce((s, r) => s + r.needCases, 0)} whole cases needed${restockCost > 0 ? ', est. $' + restockCost.toFixed(2) : ''}). Prioritize: ${lowItems.slice(0, 4).map(r => esc(r.item.name) + ' (' + r.needCases + ' cs)').join(', ')}.`);
  } else {
    suggestions.push('<strong>Inventory Readiness:</strong> 100% of active inventory items are at or above Par Level.');
  }
  if (donatedRecvs.length > 0 || purchasedRecvs.length > 0) {
    suggestions.push(`<strong>Donation Leverage:</strong> ${donatedRecvs.length} Food Bank / Donor check-in(s) and ${purchasedRecvs.length} vendor purchase(s) recorded in this period. Targeting in-kind donations for top-turn items (${lowItems.slice(0, 3).map(r => esc(r.item.name)).join(', ') || 'canned proteins & dry pasta'}) directly lowers cash cost per meal.`);
  }
  if (fc.avgRecent > 0) {
    suggestions.push(`<strong>Demand &amp; Staffing Outlook:</strong> Recent trend averages <strong>${fc.avgRecent.toFixed(1)} patrons/day</strong> (${proj90Meals.toLocaleString()} meals next quarter)${peakDow ? `; highest-turnout day is <strong>${peakDow[0]}</strong> (${Math.round((peakDow[1] - 1) * 100) >= 0 ? '+' : ''}${Math.round((peakDow[1] - 1) * 100)}% vs. avg)` : ''}. Plan prep &amp; volunteer coverage accordingly.`);
  }
  if (fails > 0) {
    suggestions.push(`<strong>Food Safety Action:</strong> ${fails} temperature check(s) were flagged out of range in this period — review equipment calibration and corrective actions before leadership audit.`);
  } else if (checks > 0) {
    suggestions.push(`<strong>Food Safety Compliance:</strong> 100% pass rate across ${checks} logged HACCP temperature check(s).`);
  }
  if (waste.length > 3) {
    suggestions.push(`<strong>Waste Reduction Opportunity:</strong> ${waste.length} waste entries logged — tighten FIFO rotation in Storage &amp; Date Labels and shift surplus to Leftovers Service.`);
  }

  const fundingBrief = [
    `THE SALVATION ARMY COMMUNITY MEALS (BUTLER, PA) — FUNDING & OPERATIONS BRIEF (${periodLabel})`,
    `• Community Impact: ${meals.toLocaleString()} hot lunches served across ${servedDays.length} open service day(s) (avg ${avgPerDay.toFixed(1)} patrons/day).`,
    `• Financial & Donation Snapshot: $${spend.toFixed(2)} vendor spend recorded (${costPerMeal > 0 ? '$' + costPerMeal.toFixed(2) + '/meal' : 'est. $3.25/meal benchmark'}), supplemented by ${donatedRecvs.length} in-kind/food bank deliveries. Current inventory value: $${stockValue.toFixed(2)} (${parHealthPct}% items at/above Par).`,
    `• Forecasted Need: Projecting ${proj30Meals.toLocaleString()} meals next 30 days (~$${proj30Budget.toLocaleString()}), ${proj90Meals.toLocaleString()} meals next 90 days (~$${proj90Budget.toLocaleString()}), and ${proj365Meals.toLocaleString()} meals annually (~$${proj365Budget.toLocaleString()}).`,
    `• Immediate Restock / Donation Priorities (${lowItems.length} items below Par${restockCost > 0 ? ', est. $' + restockCost.toFixed(2) : ''}): ${lowItems.slice(0, 6).map(r => r.item.name + ' (' + r.needCases + ' cases)').join('; ') || 'All items at Par'}.`,
    `• Compliance & Stewardship: ${safetyPct !== null ? safetyPct + '% HACCP temp pass rate (' + checks + ' checks)' : 'HACCP active'}, ${savedLeftovers} leftover container(s) safely reused via FIFO.`
  ].join('\\n');

  
  // === EXEC_SPEND_BREAKDOWN_TABLE ===
  const spendBreakdownHtml = (() => {
    const _showPrices = typeof canSeePrices !== 'undefined' ? canSeePrices : true;
    if (!_showPrices) return '';

    const _poDate = (p) => String(
      p.received_date || p.approved_date || p.approved_at || p.requested_date || p.created_at || p.updated_at || ''
    ).slice(0, 10);

    const _poAmt = (p) => {
      const vt = Number(p.verified_total || 0);
      if (vt > 0) return vt;
      const m = String(p.notes || '').match(/Verified Total:\s*\$([\d,]+(?:\.\d+)?)/i);
      if (m) {
        const parsed = parseFloat(m[1].replace(/,/g, ''));
        if (parsed > 0) return parsed;
      }
      return (p.lines || []).reduce((sum, l) => {
        const q = Number(l.received ?? l.qty ?? 0);
        if (q <= 0) return sum;
        let up = Number(l.unit_price || l.price || 0);
        if (up <= 0 && !l.isFee) {
          const it = (state.items || []).find(i => i.id === l.item_id);
          if (it) {
            const baseP = typeof getEffectiveUnitPrice === 'function' ? getEffectiveUnitPrice(it).price : Number(it.unit_price || 0);
            up = baseP * Number(l.packQty || 1);
          }
        }
        return sum + (q * up);
      }, 0);
    };

    const _allPOs = (state.purchaseOrders || []).filter(p => p && inPeriod(_poDate(p)));
    const _closedPOs = _allPOs.filter(p => p.status === 'closed');
    const _placedPOs = _allPOs.filter(p => ['ordered', 'approved', 'APPROVED_ORDERED'].includes(p.status));
    const _reqPOs = _allPOs.filter(p => p.status === 'requested');

    const _closedTotal = _closedPOs.reduce((s, p) => s + _poAmt(p), 0);
    const _placedTotal = _placedPOs.reduce((s, p) => s + _poAmt(p), 0);
    const _reqTotal = _reqPOs.reduce((s, p) => s + _poAmt(p), 0);

    const _directTxAmt = (purchasedRecvs || []).reduce((s, t) => {
      if (Number(t.cost || 0) > 0) return s + Number(t.cost);
      const it = (state.items || []).find(i => i.id === t.item_id);
      const up = it ? (typeof getEffectiveUnitPrice === 'function' ? getEffectiveUnitPrice(it).price : Number(it.unit_price || 0)) : 0;
      return s + (Number(t.qty || 0) * up);
    }, 0);

    const _plannedDays = (state.menuPlan || []).filter(m => m && m.status !== 'CLOSED' && inPeriod(m.service_date));
    const _plannedMeals = _plannedDays.reduce((s, m) => s + Number(m.served_portions || m.planned_portions || 0), 0);
    const _estServedSpend = Math.round(meals * 3.25 * 100) / 100;
    const _estPlannedSpend = Math.round(_plannedMeals * 3.25 * 100) / 100;

    const _committedPOs = [..._closedPOs, ..._placedPOs];
    const _jbTotal = _committedPOs.filter(p => /jordan/i.test(String(p.vendor || ''))).reduce((s, p) => s + _poAmt(p), 0);
    const _mdTotal = _committedPOs.filter(p => /marb/i.test(String(p.vendor || ''))).reduce((s, p) => s + _poAmt(p), 0);

    const _rows = [];

    _closedPOs.forEach(p => {
      const amt = _poAmt(p);
      const ref = (p.po_number || p.id || 'PO') + (p.vendor_conf ? ' · Inv #' + p.vendor_conf : '');
      _rows.push(
        '<tr>' +
          '<td class="py-1.5 px-2.5 whitespace-nowrap">' + esc(_poDate(p) || '—') + '</td>' +
          '<td class="py-1.5 px-2.5 whitespace-nowrap"><span class="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-900">CLOSED INVOICE</span></td>' +
          '<td class="py-1.5 px-2.5 font-semibold">' + esc(p.vendor || 'Vendor') + ' <span class="opacity-70 font-normal">(' + esc(ref) + ')</span></td>' +
          '<td class="py-1.5 px-2.5 opacity-80">' + (p.lines || []).length + ' line(s) verified &amp; checked in</td>' +
          '<td class="py-1.5 px-2.5 text-right font-bold">$' + amt.toFixed(2) + '</td>' +
        '</tr>'
      );
    });

    _placedPOs.forEach(p => {
      const amt = _poAmt(p);
      _rows.push(
        '<tr>' +
          '<td class="py-1.5 px-2.5 whitespace-nowrap">' + esc(_poDate(p) || '—') + '</td>' +
          '<td class="py-1.5 px-2.5 whitespace-nowrap"><span class="px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-900">PLACED PO</span></td>' +
          '<td class="py-1.5 px-2.5 font-semibold">' + esc(p.vendor || 'Vendor') + ' <span class="opacity-70 font-normal">(' + esc(p.po_number || p.id || 'PO') + ')</span></td>' +
          '<td class="py-1.5 px-2.5 opacity-80">' + (p.lines || []).length + ' line(s) awaiting delivery check-in</td>' +
          '<td class="py-1.5 px-2.5 text-right font-bold">$' + amt.toFixed(2) + '</td>' +
        '</tr>'
      );
    });

    _reqPOs.forEach(p => {
      const amt = _poAmt(p);
      _rows.push(
        '<tr class="opacity-80">' +
          '<td class="py-1.5 px-2.5 whitespace-nowrap">' + esc(_poDate(p) || '—') + '</td>' +
          '<td class="py-1.5 px-2.5 whitespace-nowrap"><span class="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-900">PENDING REQUEST</span></td>' +
          '<td class="py-1.5 px-2.5 font-semibold">' + esc(p.vendor || 'Vendor') + ' <span class="opacity-70 font-normal">(' + esc(p.po_number || p.id || 'PO') + ')</span></td>' +
          '<td class="py-1.5 px-2.5 opacity-80">' + (p.lines || []).length + ' line(s) awaiting approval (not in total)</td>' +
          '<td class="py-1.5 px-2.5 text-right font-semibold">$' + amt.toFixed(2) + '</td>' +
        '</tr>'
      );
    });

    if (_closedPOs.length === 0 && _directTxAmt > 0) {
      _rows.push(
        '<tr>' +
          '<td class="py-1.5 px-2.5 whitespace-nowrap">' + esc(startStr) + '</td>' +
          '<td class="py-1.5 px-2.5 whitespace-nowrap"><span class="px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-200 text-slate-900">DIRECT RECEIPT</span></td>' +
          '<td class="py-1.5 px-2.5 font-semibold">Direct Vendor Check-Ins</td>' +
          '<td class="py-1.5 px-2.5 opacity-80">' + (purchasedRecvs || []).length + ' purchased receipt line(s)</td>' +
          '<td class="py-1.5 px-2.5 text-right font-bold">$' + _directTxAmt.toFixed(2) + '</td>' +
        '</tr>'
      );
    }

    _rows.push(
      '<tr class="bg-slate-50/80">' +
        '<td class="py-1.5 px-2.5 whitespace-nowrap">' + esc(periodLabel) + '</td>' +
        '<td class="py-1.5 px-2.5 whitespace-nowrap"><span class="px-1.5 py-0.5 rounded text-[10px] font-bold bg-red-100 text-red-900">EST. MEAL SPEND</span></td>' +
        '<td class="py-1.5 px-2.5 font-semibold">Served Meals Benchmark</td>' +
        '<td class="py-1.5 px-2.5 opacity-80">' + meals.toLocaleString() + ' served meal(s) across ' + servedDays.length + ' open day(s) &times; $3.25/meal</td>' +
        '<td class="py-1.5 px-2.5 text-right font-bold">$' + _estServedSpend.toFixed(2) + '</td>' +
      '</tr>'
    );

    if (_plannedMeals > meals) {
      _rows.push(
        '<tr class="bg-slate-50/50">' +
          '<td class="py-1.5 px-2.5 whitespace-nowrap">' + esc(periodLabel) + '</td>' +
          '<td class="py-1.5 px-2.5 whitespace-nowrap"><span class="px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-200 text-slate-800">PLANNED BUDGET</span></td>' +
          '<td class="py-1.5 px-2.5 font-semibold">Scheduled Menu Benchmark</td>' +
          '<td class="py-1.5 px-2.5 opacity-80">' + _plannedMeals.toLocaleString() + ' planned meal(s) across ' + _plannedDays.length + ' scheduled day(s) &times; $3.25/meal</td>' +
          '<td class="py-1.5 px-2.5 text-right font-semibold">$' + _estPlannedSpend.toFixed(2) + '</td>' +
        '</tr>'
      );
    }

    const _actualPlusPlaced = (_closedTotal > 0 ? _closedTotal : _directTxAmt) + _placedTotal;

    return (
      '<div class="kms-card p-4 space-y-3 print-keep">' +
        '<div class="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-1.5">' +
          '<h3 class="text-sm font-extrabold uppercase tracking-wider text-[#1b365d]">4. Spend Breakdown: Closed Invoices, Placed POs &amp; Estimated Meal Spend</h3>' +
          '<span class="text-xs opacity-75">JB: <strong>$' + _jbTotal.toFixed(2) + '</strong> &bull; MD: <strong>$' + _mdTotal.toFixed(2) + '</strong>' + (_reqPOs.length ? ' &bull; Pending Requests: $' + _reqTotal.toFixed(2) : '') + '</span>' +
        '</div>' +
        '<div class="grid grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">' +
          '<div class="p-2.5 rounded-lg border border-[var(--line)] bg-emerald-50/40">' +
            '<div class="font-bold uppercase text-[10px] opacity-70">Closed Invoices</div>' +
            '<div class="text-base font-black text-emerald-800 mt-0.5">$' + _closedTotal.toFixed(2) + '</div>' +
            '<div class="opacity-75">' + _closedPOs.length + ' verified invoice(s)</div>' +
          '</div>' +
          '<div class="p-2.5 rounded-lg border border-[var(--line)] bg-blue-50/40">' +
            '<div class="font-bold uppercase text-[10px] opacity-70">Placed / Open POs</div>' +
            '<div class="text-base font-black text-[#1b365d] mt-0.5">$' + _placedTotal.toFixed(2) + '</div>' +
            '<div class="opacity-75">' + _placedPOs.length + ' awaiting delivery</div>' +
          '</div>' +
          '<div class="p-2.5 rounded-lg border border-[var(--line)] bg-slate-50">' +
            '<div class="font-bold uppercase text-[10px] opacity-70">Direct Check-Ins</div>' +
            '<div class="text-base font-black mt-0.5">$' + _directTxAmt.toFixed(2) + '</div>' +
            '<div class="opacity-75">' + (purchasedRecvs || []).length + ' receipt(s) &bull; ' + (donatedRecvs || []).length + ' donated</div>' +
          '</div>' +
          '<div class="p-2.5 rounded-lg border border-[var(--line)] bg-red-50/40">' +
            '<div class="font-bold uppercase text-[10px] opacity-70">Est. Meal Spend ($3.25)</div>' +
            '<div class="text-base font-black text-[#b3122b] mt-0.5">$' + (_estServedSpend > 0 ? _estServedSpend : _estPlannedSpend).toFixed(2) + '</div>' +
            '<div class="opacity-75">' + (_estServedSpend > 0 ? meals.toLocaleString() + ' served' : _plannedMeals.toLocaleString() + ' planned') + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="overflow-x-auto border border-[var(--line)] rounded-lg">' +
          '<table id="exec-report-spend-table" class="w-full text-left border-collapse text-xs">' +
            '<thead>' +
              '<tr class="bg-[#1b365d] text-white uppercase text-[10px]">' +
                '<th class="py-1.5 px-2.5">Date / Period</th>' +
                '<th class="py-1.5 px-2.5">Status / Type</th>' +
                '<th class="py-1.5 px-2.5">Vendor / Reference</th>' +
                '<th class="py-1.5 px-2.5">Details</th>' +
                '<th class="py-1.5 px-2.5 text-right">Amount</th>' +
              '</tr>' +
            '</thead>' +
            '<tbody class="divide-y divide-[var(--line)]">' + _rows.join('') + '</tbody>' +
            '<tfoot>' +
              '<tr class="bg-slate-100 font-extrabold border-t-2 border-[#1b365d]">' +
                '<td colspan="4" class="py-2 px-2.5 text-[#1b365d]">Total Verified Invoices &amp; Placed PO Commitments (' + esc(periodLabel) + ')</td>' +
                '<td class="py-2 px-2.5 text-right text-[#1b365d]">$' + _actualPlusPlaced.toFixed(2) + '</td>' +
              '</tr>' +
            '</tfoot>' +
          '</table>' +
        '</div>' +
      '</div>'
    );
  })();
  // === END_EXEC_SPEND_BREAKDOWN_TABLE ===

  main.innerHTML = `
    <div id="exec-report-root" class="exec-report-root space-y-4">
      <!-- SA Executive Header Banner -->
      <div class="rounded-xl border-2 border-[#1b365d] overflow-hidden shadow-sm">
        <div class="sa-hero-banner px-4 py-3 flex flex-col md:flex-row md:items-center md:justify-between items-center justify-between gap-3 shadow-sm">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-lg bg-[#b3122b] text-white flex items-center justify-center font-black text-base shadow shrink-0">SA</div>
            <div>
              <div class="text-[10px] font-bold uppercase tracking-widest text-amber-300">The Salvation Army &bull; Butler Worship &amp; Service Center &bull; Management Report</div>
              <h2 class="text-base sm:text-lg font-black tracking-tight">Executive, Funding &amp; Donation Report</h2>
          <div class="text-xs font-bold text-[#b3122b] mt-0.5">${esc(periodLabel)}</div>
            </div>
          </div>
          <div class="shrink-0 flex flex-wrap items-center gap-1.5 no-print">
            <button type="button" id="btn-copy-funding-brief" class="no-print px-3 py-1.5 rounded-lg bg-[#b3122b] hover:bg-[#910d22] text-white text-xs font-bold">Copy Funding Brief</button>
            <button type="button" id="btn-export-exec-csv" class="no-print px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-bold">Export CSV</button>
            <button type="button" id="btn-print-exec-report" onclick="document.body.classList.remove('printing-modal');" class="no-print px-3.5 py-1.5 rounded-lg bg-white text-[#1b365d] text-xs font-extrabold shadow hover:bg-slate-100">Print Report (Letter)</button>
          </div>
        </div>
        <div class="p-3 kms-card rounded-none border-0 flex flex-col gap-2 gap-2 text-xs no-print">
          <span class="opacity-80">313 West Cunningham St., Butler, PA &bull; Community Meals Program &bull; Generated ${esc(today)}</span>
          <div class="flex flex-wrap items-center gap-1.5 no-print">
            ${[['month', 'By Month'], ['30d', 'Last 30 Days'], ['90d', 'Last 90 Days'], ['ytd', 'Year-to-Date'], ['365d', 'Last 12 Months']].map(([k, lbl]) => `
              <button type="button" data-rep-range="${k}" class="no-print px-2.5 py-1 rounded-lg border font-semibold ${rangeMode === k ? 'bg-[#b3122b] text-white border-[#b3122b]' : 'border-[var(--line)] hover:bg-black/5'}">${lbl}</button>
            `).join('')}
            ${rangeMode === 'month' ? `<select id="rep-month" class="kms-input text-xs ml-1">${months.map(m => `<option ${m === rm ? 'selected' : ''}>${m}</option>`).join('')}</select>` : ''}
          </div>
        </div>
      </div>

      <!-- 4 Executive KPI Cards -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
        <div class="kms-card p-3.5 border-t-4 border-t-[#b3122b] print-keep">
          <div class="text-[11px] uppercase opacity-70 font-bold">Meals Served</div>
          <div class="text-2xl font-black text-[#b3122b] mt-0.5">${meals.toLocaleString()}</div>
          <div class="text-xs opacity-75 mt-0.5">${servedDays.length} service day(s) &bull; Avg ${avgPerDay.toFixed(1)}/day</div>
        </div>
        <div class="kms-card p-3.5 border-t-4 border-t-[#1b365d] print-keep">
          <div class="text-[11px] uppercase opacity-70 font-bold">Food Spend &amp; Donations</div>
          <div class="text-2xl font-black mt-0.5">${canSeePrices ? "$" + spend.toFixed(2) : donatedRecvs.length + " Drop(s)"}</div>
          <div class="text-xs opacity-75 mt-0.5">${canSeePrices ? ((costPerMeal > 0 ? "$" + costPerMeal.toFixed(2) + " / meal" : "Est. $3.25/meal") + " &bull; JB: $" + jbSpend.toFixed(2) + " / MD: $" + mdSpend.toFixed(2)) : (donatedRecvs.length + " donated drop(s) logged")}</div>
        </div>
        <div class="kms-card p-3.5 border-t-4 border-t-[#1b365d] print-keep">
          <div class="text-[11px] uppercase opacity-70 font-bold">Inventory &amp; Restock Gap</div>
          <div class="text-2xl font-black mt-0.5">${parHealthPct}% At Par</div>
          <div class="text-xs opacity-75 mt-0.5">${lowItems.length} item(s) below par level</div>
        </div>
        <div class="kms-card p-3.5 border-t-4 border-t-emerald-600 print-keep">
          <div class="text-[11px] uppercase opacity-70 font-bold">Safety &amp; Stewardship</div>
          <div class="text-2xl font-black text-emerald-700 mt-0.5">${safetyPct !== null ? safetyPct + '% Pass' : 'N/A'}</div>
          <div class="text-xs opacity-75 mt-0.5">${checks} temp check(s), ${fails} flagged &bull; ${waste.length} waste ${canSeePrices ? " ($" + wasteDollars.toFixed(2) + " est. wholesale)" : ""} / ${savedLeftovers} reused</div>
        </div>
      </div>

      <!-- Demand Forecasts & Funding Projections -->
      <div class="kms-card p-4 space-y-2.5 print-keep">
        <div class="flex flex-wrap justify-between items-center gap-2 border-b border-[var(--line)] pb-1.5">
          <div>
            <h3 class="text-sm font-extrabold uppercase tracking-wider text-[#1b365d]">1. Demand Forecasts &amp; Funding Projections</h3>
            <p class="text-xs opacity-75">Based on ${fc.openCount} recorded open service day(s) (recent trend: ${fc.avgRecent.toFixed(1)} patrons/day)${usingBench ? ' &bull; Using $3.25/meal benchmark where item prices are blank' : ''}.</p>
          </div>
        </div>
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
          <div class="p-3 rounded-lg border border-[var(--line)] bg-black/5">
            <div class="font-bold uppercase opacity-65">Next 7 Service Days</div>
            <div class="text-lg font-black mt-0.5">${next7Meals.toLocaleString()} meals</div>
            <div class="opacity-75">${canSeePrices ? "Est. food need: $" + Math.round(next7Meals * benchPerMeal).toLocaleString() : "7-day meal projection"}</div>
          </div>
          <div class="p-3 rounded-lg border border-[var(--line)] bg-black/5">
            <div class="font-bold uppercase opacity-65">Next 30 Days (Monthly)</div>
            <div class="text-lg font-black mt-0.5">${proj30Meals.toLocaleString()} meals</div>
            <div class="opacity-75">${canSeePrices ? "Est. budget: $" + proj30Budget.toLocaleString() : "30-day meal projection"}</div>
          </div>
          <div class="p-3 rounded-lg border border-[var(--line)] bg-black/5">
            <div class="font-bold uppercase opacity-65">Next 90 Days (Quarterly)</div>
            <div class="text-lg font-black mt-0.5">${proj90Meals.toLocaleString()} meals</div>
            <div class="opacity-75">${canSeePrices ? "Est. budget: $" + proj90Budget.toLocaleString() : "90-day meal projection"}</div>
          </div>
          <div class="p-3 rounded-lg border border-[var(--line)] bg-black/5">
            <div class="font-bold uppercase opacity-65">Annual Projection (12 Mo)</div>
            <div class="text-lg font-black text-[#b3122b] mt-0.5">${proj365Meals.toLocaleString()} meals</div>
            <div class="opacity-75">${canSeePrices ? "Est. annual budget: $" + proj365Budget.toLocaleString() : "12-month meal projection"}</div>
          </div>
        </div>
      </div>

      <!-- Executive Suggestions & Ready-to-Send Funding Brief -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="kms-card p-4 space-y-2 print-keep">
          <h3 class="text-sm font-extrabold uppercase tracking-wider text-[#1b365d] border-b border-[var(--line)] pb-1.5">2. Executive Suggestions &amp; Action Plan</h3>
          <ul class="space-y-1.5 text-xs leading-relaxed">
            ${suggestions.map(s => `<li class="p-2 rounded-lg border border-[var(--line)]">${s}</li>`).join('')}
          </ul>
        </div>

        <div class="kms-card p-4 space-y-2 print-keep">
          <div class="flex items-center justify-between gap-2 border-b border-[var(--line)] pb-1.5">
            <h3 class="text-sm font-extrabold uppercase tracking-wider text-[#1b365d]">3. Ready-to-Send Funding / Grant Brief</h3>
            <button type="button" id="btn-copy-funding-brief-2" class="kms-btn-alt px-2.5 py-1 text-xs no-print">Copy Text</button>
          </div>
          <textarea id="exec-funding-brief" rows="8" readonly class="no-print kms-input w-full text-xs font-mono leading-relaxed no-print">${esc(fundingBrief)}</textarea><div class="print-only-brief hidden whitespace-pre-wrap text-[9.5pt] leading-relaxed text-slate-900 border border-slate-300 rounded-lg p-3 bg-slate-50">${esc(fundingBrief)}</div>
          <div class="hidden print:block p-2.5 rounded-lg border border-slate-300 bg-slate-50 text-[10.5px] font-mono whitespace-pre-line leading-snug">${esc(fundingBrief)}</div>
        </div>
      </div>

      ${spendBreakdownHtml}

  <!-- Priority Restock & In-Kind Donation Needs -->
      <div class="kms-card p-4 space-y-2 print-keep">
        <h3 class="text-sm font-extrabold uppercase tracking-wider text-[#1b365d] border-b border-[var(--line)] pb-1.5">5. Priority Restock &amp; In-Kind Donation Needs (${lowItems.length} Items Below Par)</h3>
        ${!lowItems.length ? '<p class="text-xs opacity-70">All active items are at or above Par Level.</p>' : `
          <div class="overflow-x-auto border border-[var(--line)] rounded-lg">
            <table class="w-full text-left border-collapse text-xs">
              <thead>
                <tr class="bg-[#1b365d] text-white uppercase text-[10px]">
                  <th class="py-1.5 px-2.5">Item</th>
                  <th class="py-1.5 px-2.5">Vendor</th>
                  <th class="py-1.5 px-2.5">On Hand / Par</th>
                  <th class="py-1.5 px-2.5">Cases Needed</th>
                  ${canSeePrices ? "<th class='py-1.5 px-2.5 text-right'>Est. PO Cost</th>" : ""}
                </tr>
              </thead>
              <tbody class="divide-y divide-[var(--line)]">
                ${lowItems.slice(0, 20).map(r => `
                  <tr>
                    <td class="py-1.5 px-2.5 font-bold">${esc(r.item.name)}</td>
                    <td class="py-1.5 px-2.5 opacity-75">${esc(r.item.vendor || '')}</td>
                    <td class="py-1.5 px-2.5">${r.item.on_hand} / ${r.item.par} ${esc(r.item.unit)}</td>
                    <td class="py-1.5 px-2.5 font-bold text-[#b3122b]">${r.needCases} whole case(s)</td>
                    ${canSeePrices ? "<td class='py-1.5 px-2.5 text-right font-semibold'>" + (r.estCost > 0 ? "$" + r.estCost.toFixed(2) : "—") + "</td>" : ""}
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        `}
      </div>

      <!-- Leadership Sign-Off Footer -->
      <div class="kms-card p-3.5 text-xs grid grid-cols-3 gap-3 print-keep">
        <div class="border-b border-slate-400 pb-1 font-semibold">Prepared By:</div>
        <div class="border-b border-slate-400 pb-1 font-semibold">Corps Officer / Director Review:</div>
        <div class="border-b border-slate-400 pb-1 font-semibold">Date Approved:</div>
      </div>
    
    <div class="exec-report-print-footer print-only-block hidden mt-4 pt-3 border-t-2 border-[#1b365d] text-[9pt] text-slate-800">
      <div class="grid grid-cols-3 gap-6 mb-3">
        <div>
          <div class="border-b border-slate-500 h-6"></div>
          <div class="text-[8pt] font-bold uppercase tracking-wider text-slate-600 mt-1">Prepared By (Kitchen Manager)</div>
        </div>
        <div>
          <div class="border-b border-slate-500 h-6"></div>
          <div class="text-[8pt] font-bold uppercase tracking-wider text-slate-600 mt-1">Reviewed By (Corps Officer / Director)</div>
        </div>
        <div>
          <div class="border-b border-slate-500 h-6"></div>
          <div class="text-[8pt] font-bold uppercase tracking-wider text-slate-600 mt-1">Date Approved</div>
        </div>
      </div>
      <div class="flex items-center justify-between text-[8pt] text-slate-500">
        <span>The Salvation Army &bull; Butler Worship &amp; Service Center &bull; 313 West Cunningham St., Butler, PA</span>
        <span>Community Meals KMS &bull; Official Executive Summary</span>
      </div>
    </div>
  </div>
  `;
}
