// js/views/storage.js — Master Storage, Day-Dot Tag & Expiration Log (FIFO & Salad Bar)
import { LOCATIONS, SHELF_PRESETS, localDateStr, dLabel, esc } from '../utils.js';
import { state, isMgmtOrHigher } from '../state.js';

function parseTagDetails(t) {
  const raw = String(t.notes || '');
  const tagMatch = raw.match(/Tag:\s*([A-Za-z0-9_-]+)/i);
  const contMatch = raw.match(/Container:\s*([^|]+)/i);
  const srcMatch = raw.match(/Source:\s*([^|]+)/i);
  const fallbackCode = 'TAG-' + String(t.prep_date || '').slice(5, 10).replace('-', '') + '-' + String(t.id || '').slice(-2).toUpperCase();
  return {
    tagCode: tagMatch ? tagMatch[1].trim() : fallbackCode,
    container: contMatch ? contMatch[1].trim() : '',
    source: srcMatch ? srcMatch[1].trim() : raw.replace(/Tag:\s*[A-Za-z0-9_-]+\s*\|?/i, '').replace(/Container:\s*[^|]+\|?/i, '').trim()
  };
}

export function renderStorage(main) {
  const today = localDateStr();
  const isMgr = isMgmtOrHigher();
  const allTags = Array.isArray(state.storageTags) ? state.storageTags : [];

  const activeAll = allTags
    .filter(t => t && t.status === 'STORED')
    .sort((a, b) => String(a.use_by_date || '').localeCompare(String(b.use_by_date || '')));

  const closedRecent = allTags
    .filter(t => t && t.status !== 'STORED')
    .sort((a, b) => String(b.closed_at || b.prep_date || '').localeCompare(String(a.closed_at || a.prep_date || '')))
    .slice(0, 15);

  const daysUntil = (useBy) => {
    if (!useBy) return 99;
    return Math.round((new Date(useBy + 'T12:00:00') - new Date(today + 'T12:00:00')) / 86400000);
  };

  const expiredCount = activeAll.filter(t => daysUntil(t.use_by_date) < 0).length;
  const urgentCount = activeAll.filter(t => { const d = daysUntil(t.use_by_date); return d === 0 || d === 1; }).length;
  const safeCount = activeAll.filter(t => daysUntil(t.use_by_date) >= 2).length;

  const zoneFilter = state._storageZoneFilter || 'ALL';
  const catFilter = state._storageCatFilter || 'ALL';
  const searchQ = (state._storageSearch || '').trim().toLowerCase();

  const matchesFilter = (t) => {
    if (zoneFilter !== 'ALL' && String(t.zone || '') !== zoneFilter) return false;
    if (catFilter === 'LEFTOVER' && t.tag_category === 'SALAD_BAR') return false;
    if (catFilter === 'SALAD_BAR' && t.tag_category !== 'SALAD_BAR') return false;
    if (searchQ) {
      const hay = [t.item_name, t.zone, t.qty_label, t.notes, t.tagged_by, t.use_by_date].join(' ').toLowerCase();
      if (!hay.includes(searchQ)) return false;
    }
    return true;
  };

  const filteredActive = activeAll.filter(matchesFilter);
  const activeLeft = filteredActive.filter(t => t.tag_category !== 'SALAD_BAR');
  const activeSalad = filteredActive.filter(t => t.tag_category === 'SALAD_BAR');

  const usedZones = [...new Set(['Walk-In Cooler', 'Kitchen Cooler', 'Walk-In Freezer', 'Kitchen Freezer', 'Kitchen Dry Goods', ...activeAll.map(t => t.zone).filter(Boolean)])];

  const renderStorageTable = (items, emptyMsg) => {
    if (!items.length) return `<p class="text-xs opacity-70 py-2">${emptyMsg}</p>`;
    return `
      <div class="overflow-x-auto border border-[var(--line)] rounded-lg">
        <table class="w-full text-left border-collapse text-xs">
          <thead>
            <tr class="bg-[#1b365d] text-white uppercase text-[10px]">
              <th class="py-2 px-2.5">Tag # &amp; Food Item</th>
              <th class="py-2 px-2.5">Where Stored</th>
              <th class="py-2 px-2.5">How It&rsquo;s Tagged</th>
              <th class="py-2 px-2.5">Expires (Use-By)</th>
              <th class="py-2 px-2.5 text-center">Status</th>
              <th class="py-2 px-2.5 text-right no-print">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[var(--line)]">
            ${items.map(t => {
              const diff = daysUntil(t.use_by_date);
              const cls = diff < 0 ? 'OUT' : diff <= 1 ? 'LOW' : 'OK';
              const badgeTxt = diff < 0 ? 'EXPIRED — TOSS' : diff === 0 ? 'USE TODAY' : (diff === 1 ? '1 day left' : `${diff} days left`);
              const meta = parseTagDetails(t);
              return `
                <tr class="tag-row-card ${diff < 0 ? 'bg-red-50/70' : (diff === 0 ? 'bg-amber-50/60' : '')}">
                  <td class="py-2 px-2.5">
                    <div class="flex flex-wrap items-center gap-1.5">
                      <span class="font-mono text-[10px] font-black px-1.5 py-0.5 rounded bg-slate-100 text-[#1b365d] border border-slate-300">${esc(meta.tagCode)}</span>
                      <span class="font-extrabold text-slate-900">${esc(t.item_name)}</span>
                    </div>
                    ${t.qty_label ? `<div class="text-[11px] font-semibold text-emerald-800 mt-0.5">${esc(t.qty_label)}</div>` : ''}
                  </td>
                  <td class="py-2 px-2.5">
                    <div class="font-bold text-[#1b365d]">${esc(t.zone || 'Walk-In Cooler')}</div>
                    ${meta.container ? `<div class="text-[11px] text-slate-600">${esc(meta.container)}</div>` : ''}
                  </td>
                  <td class="py-2 px-2.5 text-[11px] text-slate-700">
                    <div><strong>Prepped:</strong> ${esc(dLabel(t.prep_date))}${t.prep_time ? ` @ ${esc(t.prep_time)}` : ''}</div>
                    <div>
                      ${t.tagged_by ? `<strong>By:</strong> ${esc(t.tagged_by)}` : ''}
                      ${t.temp_f != null && t.temp_f !== '' ? ` &bull; <strong>Temp:</strong> ${esc(t.temp_f)}°F` : ''}
                    </div>
                    ${meta.source ? `<div class="text-[10px] text-slate-500 mt-0.5">${esc(meta.source)}</div>` : ''}
                  </td>
                  <td class="py-2 px-2.5 whitespace-nowrap">
                    <div class="font-black ${diff < 0 ? 'text-red-700' : (diff <= 1 ? 'text-amber-800' : 'text-slate-900')}">${esc(dLabel(t.use_by_date))}</div>
                    <div class="text-[10px] text-slate-500">${esc(t.use_by_date || '')}</div>
                  </td>
                  <td class="py-2 px-2.5 text-center whitespace-nowrap"><span class="tag tag-${cls}">${badgeTxt}</span></td>
                  <td class="py-2 px-2.5 text-right no-print whitespace-nowrap">
                    <div class="inline-flex flex-wrap gap-1">
                      <button type="button" data-tag-act="${esc(t.id)}:USED" class="kms-btn-ok px-2.5 py-1 text-xs">Used</button>
                      <button type="button" data-tag-act="${esc(t.id)}:DISCARDED" class="kms-btn-alt px-2.5 py-1 text-xs">Toss</button>
                      <button type="button" data-print-single-tag="${esc(t.id)}" class="px-2 py-1 rounded border border-[#1b365d]/30 text-[#1b365d] hover:bg-blue-50 font-bold text-[11px]">Label</button>
                      ${isMgr ? `<button type="button" data-del-tag="${esc(t.id)}" class="text-red-600 hover:underline font-semibold px-1.5 py-1 text-xs">Delete</button>` : ''}
                    </div>
                  </td>
                </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>`;
  };

  main.innerHTML = `
    <div id="kms-storage-log-root" class="space-y-4">
      <!-- SA Storage & Expiration Log Header -->
      <div class="rounded-xl border-2 border-[#1b365d] overflow-hidden shadow-sm">
        <div class="sa-hero-banner px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-sm">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-lg bg-[#b3122b] text-white flex items-center justify-center font-black text-base shadow shrink-0">SA</div>
            <div>
              <div class="text-[10px] font-bold uppercase tracking-widest text-amber-300">The Salvation Army &bull; Butler, PA &bull; Master Storage &amp; FIFO Log</div>
              <h2 class="text-base sm:text-lg font-black tracking-tight">What&rsquo;s in Storage, Where It Is &amp; When It Expires</h2>
              <div class="text-xs text-white/85 mt-0.5">All tagged leftovers &amp; salad bar containers sorted earliest-expiring first (ServSafe 7-Day Rule).</div>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-2 no-print">
            <button type="button" onclick="document.body.classList.remove('printing-modal'); window.print();" class="px-3.5 py-2 rounded-lg bg-white text-[#1b365d] text-xs font-extrabold shadow hover:bg-slate-100">Print Storage Log (Letter)</button>
          </div>
        </div>
      </div>

      <!-- 4-Card Expiration Overview -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div class="kms-card p-3.5 border-t-4 border-t-[#b3122b]">
          <div class="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">Expired &mdash; Toss Now</div>
          <div class="text-xl font-black ${expiredCount > 0 ? 'text-[#b3122b]' : 'text-slate-400'} mt-0.5">${expiredCount} <span class="text-xs font-bold text-slate-500">item${expiredCount === 1 ? '' : 's'}</span></div>
          <div class="text-[11px] text-slate-600 mt-0.5">Past Use-By date</div>
        </div>
        <div class="kms-card p-3.5 border-t-4 border-t-amber-500">
          <div class="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">Use Today / Tomorrow</div>
          <div class="text-xl font-black ${urgentCount > 0 ? 'text-amber-700' : 'text-slate-400'} mt-0.5">${urgentCount} <span class="text-xs font-bold text-slate-500">item${urgentCount === 1 ? '' : 's'}</span></div>
          <div class="text-[11px] text-slate-600 mt-0.5">Priority for next service</div>
        </div>
        <div class="kms-card p-3.5 border-t-4 border-t-emerald-600">
          <div class="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">Safe in Storage (2+ Days)</div>
          <div class="text-xl font-black text-emerald-700 mt-0.5">${safeCount} <span class="text-xs font-bold text-slate-500">item${safeCount === 1 ? '' : 's'}</span></div>
          <div class="text-[11px] text-slate-600 mt-0.5">Within safe shelf life</div>
        </div>
        <div class="kms-card p-3.5 border-t-4 border-t-[#1b365d]">
          <div class="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">Total Active Containers</div>
          <div class="text-xl font-black text-[#1b365d] mt-0.5">${activeAll.length} <span class="text-xs font-bold text-slate-500">tagged</span></div>
          <div class="text-[11px] text-slate-600 mt-0.5">Across all coolers &amp; freezers</div>
        </div>
      </div>

      <!-- Filter Bar: Location, Category & Search -->
      <div class="kms-card p-3.5 flex flex-wrap items-center gap-2 text-xs no-print">
        <input id="storage-log-search" type="text" value="${esc(state._storageSearch || '')}" placeholder="Search food, tag #, shelf, or meal..." class="kms-input flex-1 min-w-[180px] text-xs py-1.5" />
        <select id="storage-log-zone" class="kms-input text-xs font-bold py-1.5">
          <option value="ALL" ${zoneFilter === 'ALL' ? 'selected' : ''}>All Storage Locations (${activeAll.length})</option>
          ${usedZones.map(z => `<option value="${esc(z)}" ${zoneFilter === z ? 'selected' : ''}>${esc(z)} (${activeAll.filter(t => t.zone === z).length})</option>`).join('')}
        </select>
        <div class="flex items-center gap-1">
          ${[
            ['ALL', 'All'],
            ['LEFTOVER', 'Cooked Leftovers'],
            ['SALAD_BAR', 'Salad Bar']
          ].map(([k, lbl]) => `<button type="button" data-storage-cat="${k}" class="px-2.5 py-1.5 rounded-lg text-xs font-bold border ${catFilter === k ? 'bg-[#1b365d] text-white border-[#1b365d]' : 'kms-btn-alt border-[var(--line)]'}">${lbl}</button>`).join('')}
        </div>
      </div>

      <!-- Section 1: Cooked Leftovers & Prepped Food in Storage -->
      ${catFilter !== 'SALAD_BAR' ? `
      <div class="kms-card p-4 space-y-2.5">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-1.5">
          <div>
            <h3 class="text-sm font-extrabold uppercase tracking-wider text-[#1b365d]">1. Cooked Leftovers &amp; Stored Meals (${activeLeft.length})</h3>
            <p class="text-[11px] text-slate-500">Logged automatically during After-Lunch Closeout. Click <strong>Used</strong> when served on Leftovers day or <strong>Toss</strong> if discarded.</p>
          </div>
        </div>
        ${renderStorageTable(activeLeft, 'No active cooked leftovers in storage for this filter.')}
      </div>` : ''}

      <!-- Section 2: Salad Bar & Cold Prep Containers -->
      ${catFilter !== 'LEFTOVER' ? `
      <div class="kms-card p-4 space-y-2.5">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-1.5">
          <div>
            <h3 class="text-sm font-extrabold uppercase tracking-wider text-[#1b365d]">2. Daily Salad Bar &amp; Cold Prep (${activeSalad.length})</h3>
            <p class="text-[11px] text-slate-500">Track opened toppings, greens, dressings, and cold prep pans.</p>
          </div>
        </div>
        ${renderStorageTable(activeSalad, 'No active salad bar containers logged for this filter.')}
      </div>` : ''}

      <!-- Preserved Manual Entry Form -->
      <details class="kms-card p-4 no-print">
      <summary class="text-sm font-extrabold text-[#1b365d] cursor-pointer">+ Manually Add Date Label or Salad Bar Container</summary>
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

      <!-- Recently Closed Audit Log -->
      ${closedRecent.length ? `
      <details class="kms-card p-4 no-print">
        <summary class="text-xs font-extrabold uppercase tracking-wider text-slate-600 cursor-pointer">Recently Used or Discarded Containers (Last ${closedRecent.length})</summary>
        <div class="overflow-x-auto border border-[var(--line)] rounded-lg mt-2.5">
          <table class="w-full text-left border-collapse text-xs">
            <thead>
              <tr class="bg-slate-100 text-[10px] uppercase text-slate-700">
                <th class="py-1.5 px-2.5">Item</th>
                <th class="py-1.5 px-2.5">Location</th>
                <th class="py-1.5 px-2.5">Prepped &rarr; Use-By</th>
                <th class="py-1.5 px-2.5 text-center">Outcome</th>
                <th class="py-1.5 px-2.5">Closed By</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[var(--line)]">
              ${closedRecent.map(t => `
                <tr class="text-slate-600">
                  <td class="py-1.5 px-2.5 font-semibold">${esc(t.item_name)}${t.qty_label ? ` (${esc(t.qty_label)})` : ''}</td>
                  <td class="py-1.5 px-2.5">${esc(t.zone || '')}</td>
                  <td class="py-1.5 px-2.5">${esc(dLabel(t.prep_date))} &rarr; ${esc(dLabel(t.use_by_date))}</td>
                  <td class="py-1.5 px-2.5 text-center"><span class="px-2 py-0.5 rounded text-[10px] font-bold ${t.status === 'USED' ? 'bg-emerald-100 text-emerald-900' : 'bg-red-100 text-red-900'}">${esc(t.status)}</span></td>
                  <td class="py-1.5 px-2.5 text-[11px]">${esc(t.closed_by || 'Staff')}${t.closed_at ? ` · ${esc(t.closed_at)}` : ''}</td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </details>` : ''}
    </div>`;
}
