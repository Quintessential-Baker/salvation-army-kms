// js/views/stock.js — Living Stock & Bulk Stock Manager

import { LOCATIONS, STOCK_UNITS, normStockUnit, esc } from '../utils.js';
import { state, isMgmtOrHigher, isStaffOrHigher, learnMessage, itemStatus, getCatalogMetaForItem } from '../state.js';

export function renderStock(main) {
  const q = (state._stockSearch || '').toLowerCase();
  const locFilter = state._stockLoc || 'ALL';
  const isMgr = typeof isMgmtOrHigher === 'function' ? Boolean(isMgmtOrHigher()) : false;
  const directEditUnlocked = Boolean(isMgr && state._stockDirectEditUnlocked);

  main.innerHTML = `
    <div class="space-y-4">
      <div class="rounded-xl border-2 border-[#1b365d] overflow-hidden shadow-sm">
        <div class="sa-hero-banner px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-sm">
          <div class="flex items-center gap-3 min-w-0">
            <div class="w-10 h-10 rounded-lg bg-[#b3122b] text-white flex items-center justify-center font-black text-base shadow shrink-0">SA</div>
            <div class="min-w-0">
              <div class="text-[10px] font-bold uppercase tracking-widest text-amber-300">The Salvation Army &bull; Butler, PA &bull; Read-Only Stock Ledger</div>
              <h2 class="text-base sm:text-lg font-black tracking-tight leading-tight">Living Stock &amp; Par Levels</h2>
              <div class="text-xs text-white/85 mt-0.5">${directEditUnlocked ? 'Direct edit mode unlocked for Manager/Admin.' : 'Read-only view: stock updates automatically via EOD Closeout, PO Check-In, Waste/Store-Use & Blind Audits.'}</div>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-1.5 no-print">
            <button type="button" onclick="document.body.classList.remove('printing-modal'); window.print();" class="px-3 py-1.5 rounded-lg bg-white text-[#1b365d] text-xs font-extrabold shadow hover:bg-slate-100">Print Stock Sheet</button>
            ${isMgr ? `<button type="button" id="btn-toggle-stock-edit" class="px-3 py-1.5 rounded-lg ${directEditUnlocked ? 'bg-amber-400 text-slate-950 font-extrabold' : 'bg-white/15 hover:bg-white/25 text-white font-bold'} text-xs">${directEditUnlocked ? 'Lock Read-Only' : 'Unlock Direct Edits'}</button>` : ''}
            ${directEditUnlocked ? `<button type="button" id="btn-add-item-modal" class="px-3 py-1.5 rounded-lg bg-[#b3122b] hover:bg-[#910d22] text-white text-xs font-bold">+ Add Item</button>` : ''}
          </div>
        </div>
      </div>

      <div class="kms-card p-3.5 no-print">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap gap-2 flex-1 min-w-[240px]">
            <input id="stock-search" type="text" value="${esc(state._stockSearch || '')}" placeholder="Search item name or SKU..." class="kms-input flex-1 min-w-[180px] text-xs" />
            <select id="stock-loc" class="kms-input text-xs">
              <option value="ALL">All Locations</option>
              ${LOCATIONS.map(l => `<option value="${esc(l)}" ${locFilter === l ? 'selected' : ''}>${esc(l)}</option>`).join('')}
            </select>
          </div>
          <span class="text-[11px] font-semibold opacity-75">Updated via EOD Closeout, PO Check-In, Waste/Store-Use &amp; Blind Audits</span>
        </div>
      </div>

      ${LOCATIONS.filter(L => locFilter === 'ALL' || locFilter === L).map(L => {
        const list = (state.items || []).filter(x => x && !x.discontinued && x.location === L && (!q || String(x.name || '').toLowerCase().includes(q) || String(x.sku || '').toLowerCase().includes(q)));
        if (!list.length) return '';
        return `
          <div class="space-y-2">
            <h3 class="text-sm font-bold uppercase tracking-wide pb-1 border-b-2 border-[#b3122b]">${esc(L)} (${list.length})</h3>
            ${list.map(x => {
              const st = typeof itemStatus === 'function' ? itemStatus(x) : 'OK';
              const curUnit = normStockUnit(x.unit);
              const unitOpts = Array.from(new Set([...STOCK_UNITS, curUnit]));
              const parVal = Number(x.par || 0);
              const onHandVal = Number(x.on_hand || 0);
              return `
                <div class="kms-card p-3 flex flex-wrap items-center justify-between gap-3 stock-row-card">
                  <div class="min-w-[200px] flex-1">
                    <div class="font-bold text-sm flex flex-wrap items-center gap-1.5">
                      <span>${esc(x.name)}</span>
                      ${x.sku ? `<span class="text-[11px] font-mono px-1.5 py-0.5 rounded bg-black/10">${esc(x.sku)}</span>` : ''}
                      <span class="tag tag-${st}">${esc(st)}</span>
                    </div>
                    <div class="text-xs opacity-75 flex flex-wrap items-center gap-2 mt-1">
                      <span>Zone: <strong>${esc(x.location || L)}</strong></span>
                      <span>&bull;</span>
                      <span>Cadence: <strong>${x.cadence === 'W' ? 'Weekly' : 'Monthly'}</strong></span>
                      <span>&bull;</span>
                      ${directEditUnlocked
                        ? `<label class="inline-flex items-center gap-1"><span>Par:</span><input type="number" step="0.01" min="0" value="${parVal}" data-item-field="${x.id}:par" class="kms-input w-16 text-xs text-center font-bold py-0.5" /></label>`
                        : `<span>Adaptive Par: <strong>${parVal} ${esc(curUnit)}</strong></span>`}
                      ${directEditUnlocked ? `
                        <select data-item-field="${x.id}:unit" class="kms-input text-xs font-semibold py-0.5">${unitOpts.map(u => `<option value="${esc(u)}" ${curUnit === u ? 'selected' : ''}>${esc(u)}</option>`).join('')}</select>
                        <button type="button" data-edit-item="${x.id}" class="kms-btn-alt px-2 py-0.5 text-[11px] no-print">Edit</button>
                      ` : ''}
                    </div>
                  </div>
                  <div class="text-right shrink-0">
                    ${directEditUnlocked
                      ? `<label class="inline-flex items-center gap-1.5 text-xs font-bold"><span>On Hand:</span><input type="number" step="0.5" min="0" value="${onHandVal}" data-item-field="${x.id}:on_hand" class="kms-input w-20 text-center font-black py-1" /><span>${esc(curUnit)}</span></label>`
                      : `<div class="text-base font-black text-[#1b365d] tabular-nums">${onHandVal} <span class="text-xs font-bold opacity-75">${esc(curUnit)}</span></div><div class="text-[10px] font-semibold uppercase tracking-wider opacity-60">Read-Only On Hand</div>`}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        `;
      }).join('')}
    </div>
  `;
}
