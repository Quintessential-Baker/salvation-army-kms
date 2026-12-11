// js/views/orders.js — Section 3: Weekly & Monthly Menu-Driven Ordering Pipeline
import { localDateStr, addDays, serviceDaysBetween, esc } from '../utils.js';
import { state, getActiveUser, isMgmtOrHigher, isStaffOrHigher, normalizeRole, VENDOR_CATALOG, getCatalogMetaForItem, committedAndNetAvailable, computeAccurateOrderSuggestions, syncAdaptivePars } from '../state.js';

export function renderOrders(main) {
  const hz = Number(state._orderHorizon || 7);
  const vFilter = state._orderVendor || 'ALL';
  const days = serviceDaysBetween(localDateStr(), addDays(localDateStr(), hz === 1 ? 4 : hz));
  const useDays = hz === 1 ? days.slice(0, 1) : days;
  const me = getActiveUser();
  const isMgr = isMgmtOrHigher(me);
  const canEditReq = isStaffOrHigher(me);
  const approvers = (state.users || []).filter(u => u.active !== false && ['ADMIN', 'MANAGER'].includes(normalizeRole(u.role)));
  try { syncAdaptivePars(hz); } catch (_) {}
  const suggestions = computeAccurateOrderSuggestions(hz).filter(s => vFilter === 'ALL' || s.vendor === vFilter);

  const jbCount = suggestions.filter(s => s.vendor === 'Jordan Banana').length;
  const mdCount = suggestions.filter(s => s.vendor === 'Marberger Dairy').length;
  const pos = state.purchaseOrders || [];
  const requestedPOs = pos.filter(p => p.status === 'requested');
  const orderedPOs = pos.filter(p => p.status === 'ordered');
  const closedPOs = pos.filter(p => p.status === 'closed').slice(0, 5);
  const renderPOCard = (po) => {
    const lines = po.lines || [];
    const total = lines.reduce((s, l) => s + Number(l.qty || 0) * Number(l.unit_price || 0), 0);
    const placed = po.status === 'ordered';
    return `<div class="kms-card p-4 space-y-3 border-l-4 ${placed ? 'border-l-emerald-600' : 'border-l-amber-500'}">
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-2">
        <div>
          <div class="flex flex-wrap items-center gap-2">
            <span class="font-extrabold text-sm">${esc(po.po_number || po.id)}</span>
            <span class="text-xs font-bold px-2 py-0.5 rounded bg-black/10">${esc(po.vendor)}</span>
            <span class="text-[11px] font-extrabold uppercase px-2 py-0.5 rounded ${placed ? 'bg-emerald-600 text-white' : 'bg-amber-500 text-black'}">${placed ? 'Stage 3 · Placed with Vendor' : 'Stage 2 · Request for Purchase'}</span>${(!placed && po.assigned_approver_name) ? `<span class="text-[11px] font-bold px-2 py-0.5 rounded bg-sky-100 text-sky-900 border border-sky-300">Routed to: ${esc(po.assigned_approver_name)}</span>` : ''}
          </div>
          <p class="text-xs opacity-75 mt-1">Created ${esc(po.created_at || '')} by ${esc(po.created_by || 'Staff')}${isMgr ? ` · Est. PO Total: <strong>${total.toFixed(2)}</strong> <span class="opacity-75">(editable unit prices)</span>` : ''}</p>
        </div>
        <div class="flex flex-wrap lg:flex-nowrap items-center gap-1 shrink-0">
          ${((!placed && canEditReq) || (placed && isMgr)) ? `<button type="button" data-po-edit="${esc(po.id)}" class="kms-btn-alt px-2 py-1 text-[11px] font-bold whitespace-nowrap">${placed ? 'Edit PO' : 'Edit'}</button>` : ''}
          ${!placed ? `
            <div class="flex items-center gap-1 bg-black/5 px-1 py-0.5 rounded-lg border border-[var(--line)]">
              <select id="po-approver-sel-${esc(po.id)}" class="kms-input text-[11px] py-0.5 max-w-[160px] truncate">
                <option value="">Select Approver...</option>
                ${approvers.map(ap => `<option value="${esc(ap.id)}" ${String(po.assigned_approver_id || '') === String(ap.id) ? 'selected' : ''}>${esc(ap.name)} (${esc(ap.role)})${ap.email ? ' — ' + esc(ap.email) : ' (in-app only)'}</option>`).join('')}
              </select>
              <button type="button" data-po-email="${esc(po.id)}" class="kms-btn-alt px-2 py-0.5 text-[11px] font-bold whitespace-nowrap">Email</button>
            </div>
          ` : ''}
          ${(!placed && isMgr) ? `<button type="button" data-ord-approve="${esc(po.id)}" class="kms-btn-primary px-2.5 py-1 text-[11px] font-bold whitespace-nowrap">Approve &amp; Place</button>` : ''}
          ${placed ? `<button type="button" data-ord-recv="${esc(po.id)}" class="kms-btn-primary px-2.5 py-1 text-[11px] font-bold whitespace-nowrap">Invoice Check-In →</button>` : ''}
          <button type="button" data-ord-copy="${esc(po.id)}" class="kms-btn-alt px-2 py-1 text-[11px] whitespace-nowrap">Copy</button>
          ${((!placed && canEditReq) || isMgr) ? `<button type="button" data-ord-del="${esc(po.id)}" class="kms-btn-alt px-2 py-1 text-[11px] text-red-600 whitespace-nowrap">Delete</button>` : ''}
        </div>
      </div>
      <div class="overflow-x-auto"><table class="w-full text-xs border-collapse">
        <thead><tr class="border-b border-[var(--line)] text-left opacity-70"><th class="py-1 pr-2">SKU</th><th class="py-1 pr-2">Category</th><th class="py-1 pr-2">Item</th><th class="py-1 pr-2 text-right">Order Qty</th><th class="py-1 pr-2 text-right">Stock Gain</th>${isMgr ? `<th class="py-1 pr-2 text-right">Unit Price ($)</th><th class="py-1 text-right">Ext. Total</th>` : ''}</tr></thead>
        <tbody>${lines.map((ln, lnIdx) => `<tr class="border-b border-[var(--line)]/40"><td class="py-1.5 pr-2 font-mono text-[11px] opacity-75">${esc(ln.sku || '—')}</td><td class="py-1.5 pr-2 opacity-75">${esc(ln.category || '—')}</td><td class="py-1.5 pr-2 font-semibold">${esc(ln.name)}</td><td class="py-1.5 pr-2 text-right font-bold">${(!placed && canEditReq && !ln.isFee) ? `<div class="inline-flex items-center gap-1"><input type="number" step="0.5" min="0" value="${ln.qty}" data-po-qty="${esc(po.id)}:${lnIdx}" class="kms-input w-16 text-xs text-right font-bold" /><span>${esc(ln.unit)}</span><button type="button" data-po-rm-line="${esc(po.id)}:${lnIdx}" title="Remove item from request" class="ml-1 px-1.5 py-0.5 rounded text-red-600 hover:bg-red-50 font-black">×</button></div>` : `${ln.qty} ${esc(ln.unit)}`}</td><td class="py-1.5 pr-2 text-right opacity-75">${ln.isFee ? '—' : '+' + (Number(ln.qty || 0) * Number(ln.packQty || 1)) + ' ' + esc(ln.baseUnit || ln.unit)}</td>${isMgr ? `<td class="py-1.5 pr-2 text-right"><input type="number" step="0.01" min="0" value="${Number(ln.unit_price || 0).toFixed(2)}" data-po-price="${esc(po.id)}:${lnIdx}" title="${ln.isWholesaleEst ? 'Standard Wholesale Benchmark (edit to save real price)' : 'Saved Unit Price (editable)'}" class="kms-input w-20 text-xs text-right font-semibold" />${ln.isWholesaleEst ? `<div class="text-[9px] text-amber-600 font-bold">Est. Wholesale</div>` : ''}</td><td class="py-1.5 text-right font-bold">${(Number(ln.qty || 0) * Number(ln.unit_price || 0)).toFixed(2)}</td>` : ''}</tr>`).join('')}</tbody>
      </table></div>
    </div>`;
  };

  main.innerHTML = `
    <div class="space-y-4">
      <!-- Unified Salvation Army Hero Banner + Inline Filters -->
      <div class="rounded-xl border-2 border-[#1b365d] overflow-hidden shadow-sm">
        <div class="sa-hero-banner px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-3 min-w-0">
            <div class="w-10 h-10 rounded-lg bg-[#b3122b] text-white flex items-center justify-center font-black text-base shadow shrink-0">SA</div>
            <div class="min-w-0">
              <div class="text-[10px] font-bold uppercase tracking-widest text-amber-300">The Salvation Army &bull; Butler, PA &bull; Purchasing &amp; Vendor Orders</div>
              <h2 class="text-base sm:text-lg font-black tracking-tight leading-tight">Orders &amp; Purchase Requests</h2>
              <div class="text-xs text-white/85 mt-0.5">Suggest &rarr; Request &rarr; Approve &amp; Place &rarr; Check-In</div>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-2 no-print">
            <select id="order-vendor" class="px-2.5 py-1.5 rounded-lg bg-white text-slate-900 text-xs font-bold border border-slate-300">
              <option value="ALL" ${vFilter === 'ALL' ? 'selected' : ''}>All Vendors</option>
              <option value="Jordan Banana" ${vFilter === 'Jordan Banana' ? 'selected' : ''}>Jordan Banana</option>
              <option value="Marberger Dairy" ${vFilter === 'Marberger Dairy' ? 'selected' : ''}>Marberger Dairy</option>
            </select>
            <select id="order-hz" class="px-2.5 py-1.5 rounded-lg bg-white text-slate-900 text-xs font-bold border border-slate-300">
              <option value="1" ${hz === 1 ? 'selected' : ''}>Next Service Day</option>
              <option value="7" ${hz === 7 ? 'selected' : ''}>Weekly (7-Day)</option>
              <option value="30" ${hz === 30 ? 'selected' : ''}>Monthly (30-Day)</option>
            </select>
            <button type="button" onclick="document.body.classList.remove('printing-modal'); window.print();" class="px-3 py-1.5 rounded-lg bg-white text-[#1b365d] text-xs font-extrabold shadow hover:bg-slate-100">Print</button>
          </div>
        </div>
      </div>

      <!-- Compact Single-Row Quick Add From Vendor Catalog -->
      <div class="kms-card p-3.5 no-print">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
          <div class="text-xs font-extrabold uppercase tracking-wider text-[#1b365d]">Quick Add From Vendor Catalog</div>
          <div class="text-[11px] opacity-70">Jordan Banana items auto-consolidate into one PO with the standard delivery fee.</div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end text-xs">
          <label class="sm:col-span-5 font-semibold">Catalog Item
            <select id="ord-cat-idx" class="kms-input w-full mt-1 text-xs py-1.5">
              ${(VENDOR_CATALOG || []).map((c, idx) => `<option value="${idx}">[${esc(c.sku)}] ${esc(c.name)}${isMgr ? ` — $${Number(c.casePrice || 0).toFixed(2)}/${esc(c.orderUnit || 'cs')}` : ''} (${esc(c.packQty || 1)} ${esc(c.baseUnit || 'ea')})</option>`).join('')}
            </select>
          </label>
          <label class="sm:col-span-3 font-semibold">Order Mode
            <select id="ord-cat-mode" class="kms-input w-full mt-1 text-xs py-1.5">
              <option value="case">Full Case / Bulk</option>
              <option value="single">Single / Broken-Case (ea)</option>
            </select>
          </label>
          <label class="sm:col-span-2 font-semibold">Qty
            <input type="number" id="ord-cat-qty" step="0.5" min="0.5" value="1" class="kms-input w-full mt-1 text-xs text-center font-bold py-1.5" />
          </label>
          <div class="sm:col-span-2">
            <button type="button" id="btn-ord-cat-add" class="kms-btn-primary w-full py-1.5 px-3 text-xs font-extrabold">+ Add to PO</button>
          </div>
        </div>
      </div>

      <!-- Suggested Order Table (Clean, Full-Width, No Cramped Inner Scroll Box) -->
      <div class="kms-card p-4 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-sm font-black text-[#1b365d]">Suggested Order Items (${suggestions.length})</h3>
            <p class="text-[11px] opacity-75">Adaptive learning: only suggests items needed for upcoming ${hz === 30 ? '30-day' : (hz === 7 ? '7-day' : 'next-day')} menus or verified 30-day kitchen usage (unused items are excluded).</p>
          </div>
          <div class="flex flex-wrap items-center gap-2 no-print">
            ${jbCount > 0 ? `<button type="button" id="btn-req-all-jb" class="kms-btn-primary px-3 py-1.5 text-xs font-extrabold">+ Request All Jordan Banana (${jbCount})</button>` : ''}
            ${mdCount > 0 ? `<button type="button" id="btn-req-all-md" class="kms-btn-navy px-3 py-1.5 text-xs font-extrabold">+ Request All Marberger (${mdCount})</button>` : ''}
          </div>
        </div>

        ${suggestions.length === 0
          ? '<div class="p-4 rounded-lg border border-dashed border-[var(--line)] text-center text-xs opacity-75">All stock levels cover the selected order window. Use Quick Add above for any special-order items.</div>'
          : `<div class="overflow-x-auto rounded-lg border border-[var(--line)]">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr>
                    <th class="py-2 px-3">Item &amp; SKU</th>
                    <th class="py-2 px-3">Vendor</th>
                    <th class="py-2 px-3">On Hand / Menu / Par</th>
                    <th class="py-2 px-3 text-right">Suggested</th>
                    <th class="py-2 px-3 text-right no-print">Action</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-[var(--line)]">
                  ${suggestions.map(sg => `
                    <tr>
                      <td class="py-2 px-3">
                        <div class="font-bold">${esc(sg.name)}</div>
                        <span class="font-mono text-[10px] opacity-70">${esc(sg.sku)}</span>
                      </td>
                      <td class="py-2 px-3 whitespace-nowrap opacity-85">${esc(sg.vendor)}</td>
                      <td class="py-2 px-3 text-[11px] opacity-85 whitespace-nowrap">
                        On Hand: <strong>${sg.onHand}</strong>${sg.inTransit ? ` <span class="text-emerald-700 font-bold">(+${sg.inTransit} ord)</span>` : ''}
                        &bull; Menu: <strong>${Number(sg.committed || 0).toFixed(2).replace(/\.00$/, '')}</strong>
                        &bull; Adaptive Target: <strong>${sg.parTarget} ${esc(sg.baseUnit || '')}</strong>${sg.reason ? ` <span class="ml-1 px-1.5 py-0.5 rounded bg-[#1b365d]/10 text-[#1b365d] text-[10px] font-bold">${esc(sg.reason)}</span>` : ''}
                      </td>
                      <td class="py-2 px-3 text-right whitespace-nowrap font-bold">
                        ${sg.orderQty} ${esc(sg.unit || '')}${isMgr && Number(sg.unitPrice || 0) > 0 ? ` <span class="font-normal opacity-75">($${(Number(sg.orderQty || 0) * Number(sg.unitPrice || 0)).toFixed(2)})</span>` : ''}
                      </td>
                      <td class="py-2 px-3 text-right whitespace-nowrap no-print">
                        <button type="button" data-add-sug-id="${esc(sg.itemId)}" class="kms-btn-alt px-2.5 py-1 text-[11px] font-bold">+ Request</button>
                      </td>
                    </tr>`).join('')}
                </tbody>
              </table>
            </div>`}
      </div>

      <!-- Purchase Order Pipeline: Pending Approval & Ordered / In Transit -->
      <div class="${(requestedPOs.length || orderedPOs.length) ? 'space-y-4' : 'grid grid-cols-1 md:grid-cols-2 gap-3'}">
        <div class="space-y-2">
          <div class="flex items-center justify-between">
            <h3 class="text-xs font-extrabold uppercase tracking-wider text-[#1b365d]">Pending Approval (${requestedPOs.length})</h3>
          </div>
          ${requestedPOs.length === 0
            ? '<div class="kms-card p-3.5 text-xs opacity-70">No purchase requests waiting for approval.</div>'
            : requestedPOs.map(renderPOCard).join('')}
        </div>

        <div class="space-y-2">
          <div class="flex items-center justify-between">
            <h3 class="text-xs font-extrabold uppercase tracking-wider text-[#1b365d]">Approved &amp; On Order (${orderedPOs.length})</h3>
          </div>
          ${orderedPOs.length === 0
            ? '<div class="kms-card p-3.5 text-xs opacity-70">No placed vendor orders currently awaiting delivery.</div>'
            : orderedPOs.map(renderPOCard).join('')}
        </div>
      </div>

      ${closedPOs.length ? `<div class="text-[11px] opacity-70 px-1">Recently closed invoices: ${closedPOs.map(p => esc(p.po_number || p.id)).join(', ')}</div>` : ''}
    </div>`;
}
