import { state, getActiveUser, isMgmtOrHigher } from '../state.js';

export function renderHelp(main) {
  if (!main) return;
  const user = (typeof getActiveUser === 'function' ? getActiveUser() : null) || state.currentUser || { id: 'guest', name: 'Guest', role: 'VOLUNTEER' };
  const role = String(user.role || 'VOLUNTEER').toUpperCase();
  const canManage = (typeof isMgmtOrHigher === 'function' ? isMgmtOrHigher(user) : false) || role === 'ADMIN' || role === 'MANAGER';

  main.innerHTML = `
    <div id="kms-help-root" class="space-y-4">
      <!-- Header -->
      <div class="kms-card p-4 border-l-4 border-l-[#1b365d] flex flex-wrap items-center justify-between gap-3">
        <div>
          <div class="text-[11px] font-extrabold uppercase tracking-wider text-[#b3122b]">The Salvation Army · Butler, PA</div>
          <h2 class="text-lg font-extrabold text-[#1b365d]">Kitchen Training Center &amp; SOPs</h2>
          <p class="text-xs opacity-75">Signed in as <strong>${user.name || user.username || 'User'}</strong> (${role}). Only modules relevant to your role or assigned to your account are shown.</p>
        </div>
        <div class="flex flex-wrap gap-2">
          <button type="button" id="tc-open-popup-btn" class="kms-btn-navy px-3 py-1.5 text-xs">Review Pending Training</button>
          <button type="button" onclick="document.getElementById('btn-start-tour')?.click()" class="kms-btn-alt px-3 py-1.5 text-xs">Guided App Tour</button>
        </div>
      </div>

      <!-- Sub-Navigation Tabs -->
      <div class="flex flex-wrap gap-2">
        <button type="button" class="tc-subtab px-3 py-1.5 rounded-lg text-xs font-bold bg-[#1b365d] text-white" data-tc-tab="my-training">My Training &amp; SOPs</button>
        ${canManage ? `
          <button type="button" class="tc-subtab px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 text-slate-800" data-tc-tab="manage-accounts">Train / Retrain Accounts</button>
          <button type="button" class="tc-subtab px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 text-slate-800" data-tc-tab="manage-modules">Add / Edit Modules</button>
          <button type="button" class="tc-subtab px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 text-slate-800" data-tc-tab="audit-log">Completion Log</button>
        ` : ''}
      </div>

      <!-- TAB 1: My Training & SOPs (Role-Filtered) -->
      <div id="tc-panel-my-training" class="tc-panel space-y-3">
        <div id="tc-my-modules-grid" class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs"></div>
      </div>

      ${canManage ? `
      <!-- TAB 2: Per-Account Train / Retrain Matrix -->
      <div id="tc-panel-manage-accounts" class="tc-panel hidden space-y-3">
        <div class="kms-card p-4 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 class="text-sm font-extrabold text-[#1b365d]">Assign Training &amp; Retraining by Account</h3>
              <p class="text-xs opacity-75">Assign a specific module or full retraining to any account. It will pop up automatically on their next login until completed.</p>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <select id="tc-assign-mod-select" class="kms-input text-xs"></select>
              <button type="button" id="tc-retrain-all-btn" class="kms-btn-primary px-3 py-1.5 text-xs">Retrain All Matching Roles</button>
            </div>
          </div>
          <div id="tc-account-matrix" class="overflow-x-auto"></div>
        </div>
      </div>

      <!-- TAB 3: Add / Edit Training Modules -->
      <div id="tc-panel-manage-modules" class="tc-panel hidden space-y-3">
        <div class="kms-card p-4 space-y-3">
          <div class="flex items-center justify-between">
            <h3 id="tc-editor-heading" class="text-sm font-extrabold text-[#1b365d]">Add or Edit Training / Policy Module</h3>
            <button type="button" id="tc-editor-reset" class="text-xs font-bold underline opacity-75">Clear Form</button>
          </div>
          <input type="hidden" id="tc-edit-id" value="" />
          <div class="grid grid-cols-1 md:grid-cols-4 gap-2 text-xs">
            <input id="tc-in-title" type="text" placeholder="Module Title" class="kms-input text-xs md:col-span-2" />
            <input id="tc-in-version" type="text" value="v1.0" placeholder="Version (e.g., v1.1)" class="kms-input text-xs" />
            <select id="tc-in-role" class="kms-input text-xs">
              <option value="ALL">All Roles</option>
              <option value="VOLUNTEER">Volunteers</option>
              <option value="STAFF">Staff</option>
              <option value="MANAGER">Managers &amp; Admins</option>
            </select>
          </div>
          <textarea id="tc-in-body" rows="3" placeholder="Clear, plain-language SOP or policy rules..." class="kms-input w-full text-xs"></textarea>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
            <input id="tc-in-question" type="text" placeholder="Quick Check Question (optional)" class="kms-input text-xs" />
            <input id="tc-in-options" type="text" placeholder="Options separated by | (e.g., 41-135°F | 32-100°F)" class="kms-input text-xs" />
            <input id="tc-in-answer" type="number" min="0" value="0" placeholder="Correct option index (0 = first)" class="kms-input text-xs" />
          </div>
          <div class="flex flex-wrap items-center gap-3 text-xs">
            <label class="flex items-center gap-1.5 font-semibold cursor-pointer">
              <input type="checkbox" id="tc-in-bump" checked />
              <span>Require acknowledgment on next login when saved</span>
            </label>
            <button type="button" id="tc-save-mod-btn" class="kms-btn-navy px-4 py-1.5 text-xs">Save Module</button>
          </div>
          <div class="pt-3 border-t border-[var(--line)]">
            <div class="text-xs font-bold text-[#1b365d] mb-2">Existing Modules</div>
            <div id="tc-manage-modules-list" class="space-y-2 text-xs"></div>
          </div>
        </div>
      </div>

      <!-- TAB 4: Completion & Acknowledgment Audit Log -->
      <div id="tc-panel-audit-log" class="tc-panel hidden space-y-3">
        <div class="kms-card p-4 space-y-2">
          <h3 class="text-sm font-extrabold text-[#1b365d]">Training Completion &amp; Acknowledgment Audit Log</h3>
          <div id="tc-audit-log-list" class="space-y-1.5 text-xs max-h-96 overflow-y-auto"></div>
        </div>
      </div>
      ` : ''}
    </div>
  `;

  if (typeof window.__hydrateTrainingCenter === 'function') {
    window.__hydrateTrainingCenter();
  }
}

// Compatibility exports for remaining imports (banners intentionally empty)
export function renderPageGuideBanner() { return ''; }
export function tourState() { return ''; }
export function getRoleTourSteps() { return []; }
export function lastDiagnosticReport() { return ''; }
export function runSystemDiagnostics() { return ''; }
export function showDiagnosticModal() { return ''; }
export function runTourStepDemo() { return []; }
export function restoreTourDemoSandbox() { return ''; }
