// js/views/storage.js — Master Storage & Expiration Log (What's Saved, Where It Is, How It's Tagged & When It Expires)
import { LOCATIONS, SHELF_PRESETS, localDateStr, dLabel, esc } from '../utils.js';
import { state, isMgmtOrHigher } from '../state.js';

function parseTagMeta(t) {
  const raw = String(t.notes || '');
  const tagM = raw.match(/Tag:\s*([A-Za-z0-9_-]+)/i);
  const contM = raw.match(/Container:\s*([^|]+)/i);
  const srcM = raw.match(/Source:\s*([^|]+)/i);
  const fallback = 'TAG-' + String(t.prep_date || '').slice(5, 10).replace('-', '') + '-' + String(t.id || '').slice(-2).toUpperCase();
  return {
    tagCode: tagM ? tagM[1].trim() : fallback,
    container: contM ? contM[1].trim() : '',
    source: srcM ? srcM[1].trim() : raw.replace(/Tag:\s*[A-Za-z0-9_-]+\s*\|?/i, '').replace(/Container:\s*[^|]+\|?/i, '').trim()
  };
}

export function renderStorage(main) {
  const today = localDateStr();
  const isMgr = isMgmtOrHigher();
  const allTags = Array.isArray(state.storageTags) ? state.storageTags : [];

  const daysUntil = (useBy) => {
    if (!useBy) return 99;
    return Math.round((new Date(useBy + 'T12:00:00') - new Date(today + 'T12:00:00')) / 86400000);
  };

  const activeAll = allTags
    .filter(t => t && t.status === 'STORED')
    .sort((a, b) => String(a.use_by_date || '').localeCompare(String(b.use_by_date || '')));

  const closedRecent = allTags
    .filter(t => t && t.status !== 'STORED')
    .sort((a, b) => String(b.closed_at || b.prep_date || '').localeCompare(String(a.closed_at || a.prep_date || '')))
    .slice(0, 12);

  const expiredItems = activeAll.filter(t => daysUntil(t.use_by_date) < 0);
  const urgentItems = activeAll.filter(t => { const d = daysUntil(t.use_by_date); return d === 0 || d === 1; });
  const freshItems = activeAll.filter(t => daysUntil(t.use_by_date) >= 2);
  const todayCount = activeAll.filter(t => t.prep_date === today).length;

  const pill = state._storagePill || 'ALL';
  const searchQ = (state._storageSearch || '').trim().toLowerCase();

  const matchesPill = (t) => {
    if (pill === 'WALKIN') return /walk-ins*cooler/i.test(String(t.zone || ''));
    if (pill === 'KCOOLER') return /kitchens*cooler/i.test(String(t.zone || ''));
    if (pill === 'FREEZER') return /freezer/i.test(String(t.zone || ''));
    if (pill === 'LEFTOVER') return t.tag_category !== 'SALAD_BAR';
    if (pill === 'SALAD') return t.tag_category === 'SALAD_BAR';
    return true;
  };

  const filtered = activeAll.filter(t => {
    if (!matchesPill(t)) return false;
    if (!searchQ) return true;
    return [t.item_name, t.zone, t.qty_label, t.notes, t.tagged_by, t.use_by_date].join(' ').toLowerCase().includes(searchQ);
  });

  const PILLS = [
    ['ALL', `All Active (${activeAll.length})`],
    ['LEFTOVER', `Cooked Leftovers (${activeAll.filter(t => t.tag_category !== 'SALAD_BAR').length})`],
    ['SALAD', `Salad Bar (${activeAll.filter(t => t.tag_category === 'SALAD_BAR').length})`],
    ['WALKIN', 'Walk-In Cooler'],
    ['KCOOLER', 'Kitchen Cooler'],
    ['FREEZER', 'Freezers']
  ];

  main.innerHTML = `
    <div id="kms-storage-log-root" class="space-y-4">
      <!-- Branded Header -->
      <div class="rounded-xl border-2 border-[#1b365d] overflow-hidden shadow-sm">
        <div class="sa-hero-banner px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-sm">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-lg bg-[#b3122b] text-white flex items-center justify-center font-black text-base shadow shrink-0">SA</div>
            <div>
              <div class="text-[10px] font-bold uppercase tracking-widest text-amber-300">The Salvation Army &bull; Butler, PA &bull; Storage &amp; Expiration Log</div>
              <h2 class="text-base sm:text-lg font-black tracking-tight">What&rsquo;s in Storage, Where It Is &amp; When It Expires</h2>
              <div class="text-xs text-white/85 mt-0.5">Sorted earliest-expiring first (FIFO) &bull; Tap <strong>Used</strong> when served or <strong>Toss</strong> if discarded.</div>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-2 no-print">
            <button type="button" id="btn-storage-print-labels" class="px-3.5 py-2 rounded-lg bg-[#b3122b] hover:bg-[#991b1b] text-white text-xs font-extrabold shadow">${todayCount > 0 ? `Print Today&rsquo;s Labels (${todayCount})` : `Print Active Labels (${activeAll.length})`}</button>
            <button type="button" onclick="document.body.classList.remove('printing-modal'); window.print();" class="px-3.5 py-2 rounded-lg bg-white text-[#1b365d] text-xs font-extrabold shadow hover:bg-slate-100">Print Log (Letter)</button>
          </div>
        </div>
      </div>

      <!-- One-Click Expired Cleanup Banner (Shows ONLY when expired items exist) -->
      ${expiredItems.length ? `
      <div class="p-3.5 rounded-xl border-2 border-[#b3122b] bg-red-50 flex flex-wrap items-center justify-between gap-3 text-xs no-print">
        <div class="text-red-950">
          <strong class="text-sm">Action Needed: ${expiredItems.length} item${expiredItems.length === 1 ? '' : 's'} past Use-By date.</strong>
          <div class="mt-0.5">Discard from storage immediately per ServSafe 7-Day Rule: ${expiredItems.slice(0, 4).map(t => esc(t.item_name)).join(', ')}${expiredItems.length > 4 ? '…' : ''}.</div>
        </div>
        <button type="button" id="btn-storage-toss-expired" class="px-3.5 py-2 rounded-lg bg-[#b3122b] hover:bg-[#991b1b] text-white text-xs font-extrabold shadow shrink-0">Mark All Expired as Tossed</button>
      </div>` : ''}

      <!-- 3 Clear Status Cards -->
      <div class="grid grid-cols-3 gap-3">
        <div class="kms-card p-3.5 border-t-4 border-t-[#b3122b]">
          <div class="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">Expired &mdash; Toss Now</div>
          <div class="text-2xl font-black ${expiredItems.length ? 'text-[#b3122b]' : 'text-slate-400'} mt-0.5">${expiredItems.length}</div>
        </div>
        <div class="kms-card p-3.5 border-t-4 border-t-amber-500">
          <div class="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">Use First (Today / Tomorrow)</div>
          <div class="text-2xl font-black ${urgentItems.length ? 'text-amber-700' : 'text-slate-400'} mt-0.5">${urgentItems.length}</div>
        </div>
        <div class="kms-card p-3.5 border-t-4 border-t-emerald-600">
          <div class="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">Fresh in Storage (2+ Days)</div>
          <div class="text-2xl font-black text-emerald-700 mt-0.5">${freshItems.length}</div>
        </div>
      </div>

      <!-- Single-Row Filter Pills & Search -->
      <div class="kms-card p-3 flex flex-wrap items-center justify-between gap-2 text-xs no-print">
        <div class="flex flex-wrap items-center gap-1.5">
          ${PILLS.map(([k, lbl]) => `<button type="button" data-storage-pill="${k}" class="px-2.5 py-1.5 rounded-lg text-xs font-bold border ${pill === k ? 'bg-[#1b365d] text-white border-[#1b365d]' : 'kms-btn-alt border-[var(--line)]'}">${lbl}</button>`).join('')}
        </div>
        <input id="storage-log-search" type="text" value="${esc(state._storageSearch || '')}" placeholder="Search food, tag #, or shelf..." class="kms-input w-full sm:w-56 text-xs py-1.5" />
      </div>

      <!-- Clean Master Active Storage Table -->
      <div class="kms-card p-4 space-y-2.5">
        <div class="flex items-center justify-between border-b border-[var(--line)] pb-1.5">
          <h3 class="text-sm font-extrabold uppercase tracking-wider text-[#1b365d]">Active Containers in Storage (${filtered.length})</h3>
          <span class="text-[11px] text-slate-500 font-semibold">Earliest expiration at top</span>
        </div>

        ${filtered.length ? `
        <div class="overflow-x-auto border border-[var(--line)] rounded-lg">
          <table class="w-full text-left border-collapse text-xs">
            <thead>
              <tr class="bg-[#1b365d] text-white uppercase text-[10px]">
                <th class="py-2 px-3">Tag # &amp; Food Item</th>
                <th class="py-2 px-3">Where It Is</th>
                <th class="py-2 px-3">Tagged</th>
                <th class="py-2 px-3">Expires</th>
                <th class="py-2 px-3 text-right no-print">Done</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[var(--line)]">
              ${filtered.map(t => {
                const diff = daysUntil(t.use_by_date);
                const cls = diff < 0 ? 'OUT' : (diff <= 1 ? 'LOW' : 'OK');
                const badge = diff < 0 ? 'EXPIRED — TOSS' : (diff === 0 ? 'USE TODAY' : (diff === 1 ? '1 day left' : `${diff} days left`));
                const meta = parseTagMeta(t);
                return `
                  <tr class="tag-row-card ${diff < 0 ? 'bg-red-50/70' : (diff === 0 ? 'bg-amber-50/60' : 'hover:bg-slate-50/70')}">
                    <td class="py-2.5 px-3">
                      <div class="flex flex-wrap items-center gap-1.5">
                        <span class="font-mono text-[10px] font-black px-1.5 py-0.5 rounded bg-blue-50 text-[#1b365d] border border-blue-200">${esc(meta.tagCode)}</span>
                        <span class="font-extrabold text-slate-900">${esc(t.item_name)}</span>
                      </div>
                      ${t.qty_label ? `<div class="text-[11px] font-bold text-emerald-800 mt-0.5">${esc(t.qty_label)}</div>` : ''}
                    </td>
                    <td class="py-2.5 px-3 whitespace-nowrap">
                      <div class="font-extrabold text-[#1b365d]">${esc(t.zone || 'Walk-In Cooler')}</div>
                      ${meta.container ? `<div class="text-[11px] text-slate-600">${esc(meta.container)}</div>` : ''}
                    </td>
                    <td class="py-2.5 px-3 text-[11px] text-slate-700 whitespace-nowrap">
                      <div>${esc(dLabel(t.prep_date))}${t.prep_time ? ` &bull; ${esc(t.prep_time)}` : ''}</div>
                      <div class="text-[10px] text-slate-500">${t.tagged_by ? esc(t.tagged_by) : 'Staff'}${t.temp_f != null && t.temp_f !== '' ? ` &bull; ${esc(t.temp_f)}°F` : ''}</div>
                    </td>
                    <td class="py-2.5 px-3 whitespace-nowrap">
                      <div class="flex items-center gap-2">
                        <span class="font-black ${diff < 0 ? 'text-red-700' : (diff <= 1 ? 'text-amber-800' : 'text-slate-900')}">${esc(dLabel(t.use_by_date))}</span>
                        <span class="tag tag-${cls}">${badge}</span>
                      </div>
                    </td>
                    <td class="py-2.5 px-3 text-right no-print whitespace-nowrap">
                      <div class="inline-flex items-center gap-1.5">
                        <button type="button" data-tag-act="${esc(t.id)}:USED" class="kms-btn-ok px-2.5 py-1 text-xs font-bold">Used</button>
                        <button type="button" data-tag-act="${esc(t.id)}:DISCARDED" class="kms-btn-alt px-2.5 py-1 text-xs font-bold">Toss</button>
                        <button type="button" data-print-single-tag="${esc(t.id)}" class="px-2 py-1 rounded border border-[#1b365d]/30 text-[#1b365d] hover:bg-blue-50 font-bold text-[11px]">Label</button>
                        ${isMgr ? `<button type="button" data-del-tag="${esc(t.id)}" class="text-red-600 hover:underline font-semibold px-1 py-1 text-xs">&times;</button>` : ''}
                      </div>
                    </td>
                  </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>` : '<p class="text-xs text-slate-500 py-3">No active containers match this filter. Leftovers saved during After-Lunch Closeout appear here automatically.</p>'}
      </div>

      <!-- Collapsed Manual Add Form (if needed outside Closeout) -->
      <details class="kms-card p-4 no-print">
      <summary class="text-xs font-extrabold uppercase tracking-wider text-[#1b365d] cursor-pointer">+ Manually Add a Storage or Salad Bar Tag</summary>
      <div class="mt-3 space-y-3">
        <form id="form-add-tag" class="kms-card p-4 space-y-3 no-print">
        <h3 class="text-sm font-bold">Add Date-Label for Leftovers &amp; Salad Bar (&gt;24 Hours)</h3>
        <div class="flex flex-wrap gap-1.5">
          ${SHELF_PRESETS.map((p, idx) => `<button type="button" data-tag-preset="${idx}" class="kms-btn-alt px-2.5 py-1 text-xs">${esc(p.label)}</button>`).join('')}
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
          <input name="itemName" required placeholder="What is it?" class="kms-input text-sm lg:col-span-2" />
          <input name="qtyLabel" placeholder="Amount (e.g. 2 pans)" class="kms-input text-sm" />
          <select name="tagCategory" class="kms-input text-sm">
            <option value="LEFTOVER">Meal Leftover</option>
            <option value="SALAD_BAR">Daily Salad Bar</option>
          </select>
          <select name="days" class="kms-input text-sm">
            <option value="7">Cooked Entree (7 days)</option>
            <option value="4">Dairy / Deli Salad (4 days)</option>
            <option value="3">Cut Greens / Fruit (3 days)</option>
            <option value="90">Freezer (90 days)</option>
          </select>
        </div>
        <div class="flex flex-wrap gap-2 items-center">
          <select name="zone" class="kms-input text-sm">${LOCATIONS.map(l => `<option>${esc(l)}</option>`).join('')}</select>
          <button type="submit" class="kms-btn-primary px-4 py-2 text-sm">Add &amp; Date-Label</button>
        </div>
      </form>
      </div>
    </details>

      <!-- Collapsed Recently Used / Tossed Audit Trail -->
      ${closedRecent.length ? `
      <details class="kms-card p-4 no-print">
        <summary class="text-xs font-extrabold uppercase tracking-wider text-slate-600 cursor-pointer">Recently Used or Tossed (${closedRecent.length})</summary>
        <div class="overflow-x-auto border border-[var(--line)] rounded-lg mt-2.5">
          <table class="w-full text-left border-collapse text-xs">
            <thead>
              <tr class="bg-slate-100 text-[10px] uppercase text-slate-700">
                <th class="py-1.5 px-2.5">Item</th>
                <th class="py-1.5 px-2.5">Location</th>
                <th class="py-1.5 px-2.5">Prepped &rarr; Expired</th>
                <th class="py-1.5 px-2.5 text-center">Outcome</th>
                <th class="py-1.5 px-2.5">By</th>
                <th class="py-1.5 px-2.5 text-right no-print">Undo</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[var(--line)]">
              ${closedRecent.map(t => `
                <tr class="text-slate-600">
                  <td class="py-1.5 px-2.5 font-semibold">${esc(t.item_name)}${t.qty_label ? ` (${esc(t.qty_label)})` : ''}</td>
                  <td class="py-1.5 px-2.5">${esc(t.zone || '')}</td>
                  <td class="py-1.5 px-2.5">${esc(dLabel(t.prep_date))} &rarr; ${esc(dLabel(t.use_by_date))}</td>
                  <td class="py-1.5 px-2.5 text-center"><span class="px-2 py-0.5 rounded text-[10px] font-bold ${t.status === 'USED' ? 'bg-emerald-100 text-emerald-900' : 'bg-red-100 text-red-900'}">${esc(t.status)}</span></td>
                  <td class="py-1.5 px-2.5 text-[11px]">${esc(t.closed_by || 'Staff')}</td>
                <td class="py-1.5 px-2.5 text-right no-print whitespace-nowrap"><button type="button" data-restore-tag="${esc(t.id)}" class="kms-btn-alt px-2.5 py-1 text-[11px] font-bold">Restore</button></td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </details>` : ''}
    </div>`;
}
