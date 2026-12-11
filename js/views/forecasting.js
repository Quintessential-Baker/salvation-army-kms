// js/views/forecasting.js — Patrons Served History & Attendance Forecasting Charts
import { localDateStr, addDays, dLabel, serviceDaysBetween, esc } from '../utils.js';
import { state, getForecastMetrics, forecastWeekday, predictedPortions } from '../state.js';

let forecastChart = null;

export function destroyForecastChart() {
  if (forecastChart) {
    try { forecastChart.destroy(); } catch (_) {}
    forecastChart = null;
  }
}

export function renderForecasting(main) {
  destroyForecastChart();
  const today = localDateStr();
  const fc = typeof getForecastMetrics === 'function'
    ? getForecastMetrics()
    : { avgRecent: 35, avgOverall: 35, circFactor: () => 1, mealFactor: () => 1 };

  const hz = state.horizon || 'days';
  const whatIfMeal = state._fcMealFilter || '';
  const whatIfCirc = state._fcCircFilter || 'Normal Day';
  const circMult = typeof fc.circFactor === 'function' ? Number(fc.circFactor(whatIfCirc) || 1) : 1;
  const mealMult = whatIfMeal && typeof fc.mealFactor === 'function' ? Number(fc.mealFactor(whatIfMeal) || 1) : 1;

  // Historical served entries from menuPlan
  const servedHistory = (state.menuPlan || [])
    .filter(m => m && m.status !== 'CLOSED' && Number(m.served_portions || 0) > 0)
    .sort((a, b) => String(b.service_date || '').localeCompare(String(a.service_date || '')));

  const avgRecent = Math.round(fc.avgRecent || 35);
  const avgOverall = Math.round(fc.avgOverall || avgRecent || 35);
  const nextOpenDay = serviceDaysBetween(today, addDays(today, 14)).find(ds => {
    const mp = (state.menuPlan || []).find(m => m.service_date === ds);
    return !mp || mp.status !== 'CLOSED';
  }) || today;
  const nextMealEntry = (state.menuPlan || []).find(m => m.service_date === nextOpenDay);
  const nextMealRec = nextMealEntry && nextMealEntry.recipe_id
    ? (state.recipes || []).find(r => r.id === nextMealEntry.recipe_id)
    : null;
  const nextMealTitle = (nextMealRec && nextMealRec.name) || (nextMealEntry && nextMealEntry.custom_title) || 'Scheduled Meal';
  const nextPlannedPortions = Math.max(10, Math.round(
    (nextMealEntry && nextMealEntry.planned_portions) || predictedPortions(nextOpenDay) || avgRecent
  ));

  // Build horizon projection rows
  let projRows = [];
  if (hz === 'days') {
    const days = serviceDaysBetween(today, addDays(today, 14)).slice(0, 7);
    projRows = days.map(d => {
      const pred = Math.max(10, Math.round(forecastWeekday(d, whatIfMeal, whatIfCirc) || avgRecent));
      const prep = Math.max(10, Math.ceil((pred * 1.05) / 5) * 5);
      return { label: dLabel(d), ds: d, predicted: pred, prep };
    });
  } else if (hz === 'weeks') {
    for (let i = 1; i <= 8; i++) {
      const p = Math.round(avgRecent * 4 * mealMult * circMult);
      projRows.push({ label: 'Week +' + i, ds: '', predicted: p, prep: Math.round(p * 1.05) });
    }
  } else {
    const mNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const curM = new Date().getMonth();
    for (let i = 1; i <= 12; i++) {
      const p = Math.round(avgRecent * 17 * mealMult * circMult);
      projRows.push({ label: mNames[(curM + i) % 12], ds: '', predicted: p, prep: Math.round(p * 1.05) });
    }
  }

  // Fit & busiest day metrics
  const recent20 = servedHistory.slice(0, 20);
  const diffs = recent20
    .filter(m => Number(m.planned_portions || 0) > 0)
    .map(m => Math.abs(Number(m.served_portions || 0) - Number(m.planned_portions || 0)));
  const avgDiff = diffs.length ? (diffs.reduce((a, b) => a + b, 0) / diffs.length).toFixed(1) : '0.0';
  const fitPct = Math.max(40, Math.min(99, Math.round(100 - (Number(avgDiff) / Math.max(1, avgRecent)) * 100)));

  const dowTotals = { 1: [], 2: [], 3: [], 5: [] };
  servedHistory.forEach(m => {
    const dow = new Date(String(m.service_date) + 'T12:00:00').getDay();
    if (dowTotals[dow]) dowTotals[dow].push(Number(m.served_portions || 0));
  });
  const dowNames = { 1: 'Mon', 2: 'Tue', 3: 'Wed', 5: 'Fri' };
  let busiestLabel = 'Fri';
  let busiestAvg = avgRecent;
  Object.entries(dowTotals).forEach(([dow, arr]) => {
    if (!arr.length) return;
    const mean = Math.round(arr.reduce((a, b) => a + b, 0) / arr.length);
    if (mean >= busiestAvg) {
      busiestAvg = mean;
      busiestLabel = dowNames[dow] || 'Fri';
    }
  });
  const busiestDeltaPct = avgRecent > 0 ? Math.round(((busiestAvg - avgRecent) / avgRecent) * 100) : 0;

  main.innerHTML = `
    <div class="space-y-4">
      <div class="rounded-xl border-2 border-[#1b365d] overflow-hidden shadow-sm">
        <div class="sa-hero-banner px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-sm">
          <div class="flex items-center gap-3 min-w-0">
            <div class="w-10 h-10 rounded-lg bg-[#b3122b] text-white flex items-center justify-center font-black text-base shadow shrink-0">SA</div>
            <div class="min-w-0">
              <div class="text-[10px] font-bold uppercase tracking-widest text-amber-300">The Salvation Army &bull; Butler, PA &bull; Attendance &amp; Portion Forecasting</div>
              <h2 class="text-base sm:text-lg font-black tracking-tight leading-tight">Patrons Served &amp; Planned Portion Forecast</h2>
              <div class="text-xs text-white/85 mt-0.5">Compare planned portions vs. actual served history logged in EOD Closeout and preview upcoming demand.</div>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-1.5 no-print">
            <button type="button" onclick="window.print()" class="px-3 py-1.5 rounded-lg bg-white text-[#1b365d] text-xs font-extrabold shadow hover:bg-slate-100">Print Forecast (Letter)</button>
          </div>
        </div>
      </div>

      <!-- 4 Summary KPI Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div class="kms-card p-3.5 space-y-1">
          <div class="text-xs font-bold text-[#1b365d]">Recent Daily Average</div>
          <div class="text-2xl font-black tabular-nums">${avgRecent.toFixed(1)} <span class="text-xs font-semibold opacity-70">patrons/day</span></div>
          <div class="text-[11px] opacity-75">${servedHistory.length} logged open services &bull; Overall ${avgOverall.toFixed(1)}/day</div>
        </div>
        <div class="kms-card p-3.5 space-y-1">
          <div class="text-xs font-bold text-[#1b365d]">Next Open Service Plan</div>
          <div class="text-2xl font-black tabular-nums">${nextPlannedPortions} <span class="text-xs font-semibold opacity-70">portions</span></div>
          <div class="text-[11px] opacity-75">${esc(dLabel(nextOpenDay))} &bull; ${esc(nextMealTitle)}</div>
        </div>
        <div class="kms-card p-3.5 space-y-1">
          <div class="text-xs font-bold text-[#1b365d]">Planned vs. Actual Fit</div>
          <div class="text-2xl font-black tabular-nums">${fitPct}% <span class="text-xs font-semibold opacity-70">(&plusmn;${avgDiff} meals)</span></div>
          <div class="text-[11px] opacity-75">Avg difference across last ${recent20.length} days</div>
        </div>
        <div class="kms-card p-3.5 space-y-1">
          <div class="text-xs font-bold text-[#1b365d]">Busiest Service Day</div>
          <div class="text-2xl font-black tabular-nums">${esc(busiestLabel)} <span class="text-sm font-bold opacity-80">~${busiestAvg}/day</span></div>
          <div class="text-[11px] opacity-75">${busiestDeltaPct >= 0 ? '+' : ''}${busiestDeltaPct}% vs. daily average</div>
        </div>
      </div>

      <!-- Horizon Switcher & Forecast Graph Card -->
      <div class="kms-card p-4 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2 no-print">
          <div>
            <h3 class="text-sm font-black text-[#1b365d]">Forecast &amp; Attendance Trend Graph</h3>
            <p class="text-[11px] opacity-75">Visualizes projected portions &amp; recommended prep across your selected horizon alongside recent actual served counts.</p>
          </div>
          <div class="flex flex-wrap items-center gap-1.5">
            ${[['days', 'Next 7 Service Days'], ['weeks', 'Next 8 Weeks'], ['months', 'Next 12 Months']].map(([k, lbl]) => `
              <button type="button" data-fc-hz="${k}" class="px-3 py-1 rounded-lg text-xs font-bold border ${hz === k ? 'bg-[#1b365d] text-white border-[#1b365d]' : 'kms-btn-alt'}">${esc(lbl)}</button>
            `).join('')}
          </div>
        </div>

        <div class="relative h-64 w-full">
          <canvas id="kms-forecast-chart"></canvas>
        </div>

        <div class="overflow-x-auto border border-[var(--line)] rounded-lg">
          <table class="w-full text-left border-collapse text-xs">
            <thead>
              <tr class="bg-[#1b365d] text-white uppercase text-[10px]">
                <th class="py-1.5 px-2.5">Period / Service Day</th>
                <th class="py-1.5 px-2.5 text-right">Forecasted Portions</th>
                <th class="py-1.5 px-2.5 text-right">Recommended Prep</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[var(--line)]">
              ${projRows.map(r => `
                <tr>
                  <td class="py-1.5 px-2.5 font-semibold">${esc(r.label)}</td>
                  <td class="py-1.5 px-2.5 text-right font-bold tabular-nums">${r.predicted}</td>
                  <td class="py-1.5 px-2.5 text-right font-black text-[#1b365d] tabular-nums">${r.prep}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Patrons Served History Log -->
      <div class="kms-card p-4 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-sm font-black text-[#1b365d]">Patrons Served History (Logged via EOD Closeout)</h3>
            <p class="text-[11px] opacity-75">Historical meal turnout recorded during End-of-Day Closeout.</p>
          </div>
          <span class="text-xs font-bold opacity-75">${servedHistory.length} recorded service${servedHistory.length === 1 ? '' : 's'}</span>
        </div>

        ${servedHistory.length === 0
          ? '<p class="text-xs opacity-70 py-3">No served attendance entries logged yet. Complete an EOD Closeout to record actual patrons served.</p>'
          : `
            <div class="overflow-x-auto border border-[var(--line)] rounded-lg">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="bg-[#1b365d] text-white uppercase text-[10px]">
                    <th class="py-1.5 px-2.5">Service Date</th>
                    <th class="py-1.5 px-2.5">Meal</th>
                    <th class="py-1.5 px-2.5 text-right">Planned</th>
                    <th class="py-1.5 px-2.5 text-right">Actual Served</th>
                    <th class="py-1.5 px-2.5">Condition / Notes</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-[var(--line)]">
                  ${servedHistory.slice(0, 30).map(m => {
                    const rObj = m.recipe_id ? (state.recipes || []).find(r => r.id === m.recipe_id) : null;
                    const title = (rObj && rObj.name) || m.custom_title || 'Meal Service';
                    return `
                      <tr>
                        <td class="py-1.5 px-2.5 font-semibold whitespace-nowrap">${esc(dLabel(m.service_date))}</td>
                        <td class="py-1.5 px-2.5 font-bold">${esc(title)}</td>
                        <td class="py-1.5 px-2.5 text-right tabular-nums">${Number(m.planned_portions || 0) || '—'}</td>
                        <td class="py-1.5 px-2.5 text-right font-black text-emerald-700 tabular-nums">${Number(m.served_portions || 0)}</td>
                        <td class="py-1.5 px-2.5 opacity-80">${esc([m.circumstance, m.note].filter(Boolean).join(' · ') || '—')}</td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          `
        }
      </div>
    </div>
  `;

  // Render Chart.js graph if available
  const canvas = document.getElementById('kms-forecast-chart');
  if (canvas && typeof window.Chart === 'function') {
    const recentHist = [...servedHistory].slice(0, 10).reverse();
    const histMap = {};
    recentHist.forEach(h => { histMap[dLabel(h.service_date)] = Number(h.served_portions || 0); });

    const labels = projRows.map(r => r.label);
    const predData = projRows.map(r => r.predicted);
    const prepData = projRows.map(r => r.prep);
    const actualSeries = labels.map(lbl => (Object.prototype.hasOwnProperty.call(histMap, lbl) ? histMap[lbl] : null));

    forecastChart = new window.Chart(canvas.getContext('2d'), {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Forecasted Portions',
            data: predData,
            borderColor: '#1b365d',
            backgroundColor: 'rgba(27, 54, 93, 0.12)',
            borderWidth: 2.5,
            tension: 0.25,
            fill: true
          },
          {
            label: 'Recommended Prep',
            data: prepData,
            borderColor: '#b3122b',
            backgroundColor: 'rgba(179, 18, 43, 0.08)',
            borderWidth: 2,
            borderDash: [5, 4],
            tension: 0.25,
            fill: false
          },
          {
            label: 'Recent Actual Served',
            data: actualSeries,
            borderColor: '#047857',
            backgroundColor: '#047857',
            borderWidth: 2,
            spanGaps: true,
            pointRadius: 4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'top' } },
        scales: { y: { beginAtZero: true } }
      }
    });
  }
}

if (!window.__kmsForecastHorizonWired) {
  window.__kmsForecastHorizonWired = true;
  document.addEventListener('click', (e) => {
    const btn = e.target && e.target.closest && e.target.closest('[data-fc-hz]');
    if (!btn) return;
    state.horizon = btn.getAttribute('data-fc-hz') || 'days';
    if (typeof render === 'function') render();
  });
}
