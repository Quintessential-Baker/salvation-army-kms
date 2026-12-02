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
export const tourState = { active: false, stepIndex: 0, demoActive: false, demoNote: '', completedTabs: {} };
export function getRoleTourSteps() {
  const user = (typeof getActiveUser === 'function' ? getActiveUser() : null) || (typeof state !== 'undefined' && state.currentUser) || { role: 'VOLUNTEER' };
  const role = String(user.role || 'VOLUNTEER').toUpperCase();
  const isStaff = role === 'STAFF' || role === 'MANAGER' || role === 'ADMIN';
  const isMgr = role === 'MANAGER' || role === 'ADMIN';

  const allSteps = [
    {
      tab: 'dashboard',
      title: '1. Home Dashboard — Start Your Shift',
      summary: 'Check active announcements, low-stock flags, and expiring storage alerts before prep begins.',
      desc: 'Check active announcements, low-stock flags, and expiring storage alerts before prep begins.',
      body: 'Start every shift here to see holiday closures, vendor reminders, and urgent food-safety alerts.',
      tip: 'Mon/Tue/Wed/Fri lunch service runs 11:30 AM – 12:30 PM; Thursday is prep, inventory & admin.',
      roles: ['VOLUNTEER', 'STAFF', 'MANAGER', 'ADMIN']
    },
    {
      tab: 'menu',
      title: '2. Menu & Daily Service Sheet',
      summary: 'Review scheduled Mon/Tue/Wed/Fri hot lunches, target portions, and available leftovers.',
      desc: 'Review scheduled Mon/Tue/Wed/Fri hot lunches, target portions, and available leftovers.',
      body: 'Check upcoming meals, verify Leftovers Ready in Storage on leftover days, and print clean US Letter daily or weekly sheets.',
      tip: 'Use Print Menu Suite whenever you need a paper copy for the kitchen board.',
      roles: ['VOLUNTEER', 'STAFF', 'MANAGER', 'ADMIN']
    },
    {
      tab: 'prep',
      title: '3. Next-Day Prep & Thaw Pulls',
      summary: 'Pull proteins to thaw and stage ingredients grouped by storage zone using FIFO.',
      desc: 'Pull proteins to thaw and stage ingredients grouped by storage zone using FIFO.',
      body: 'Check off each zone pull and watch for red shortage alerts before service day.',
      tip: 'Always rotate oldest stock forward (First-In, First-Out).',
      roles: ['VOLUNTEER', 'STAFF', 'MANAGER', 'ADMIN']
    },
    {
      tab: 'recipes',
      title: '4. Recipes & 40–80 Portion Scaler',
      summary: 'Scale standardized kitchen recipes, review FDA Big 9 allergens, and print laminated cards.',
      desc: 'Scale standardized kitchen recipes, review FDA Big 9 allergens, and print laminated cards.',
      body: 'Adjust the serving slider to recalculate exact kitchen quantities automatically.',
      tip: 'Check allergen badges before plating or serving.',
      roles: ['VOLUNTEER', 'STAFF', 'MANAGER', 'ADMIN']
    },
    {
      tab: 'stock',
      title: '5. Living Stock & Par Levels',
      summary: 'View and update on-hand quantities across all 6 storage zones.',
      desc: 'View and update on-hand quantities across all 6 storage zones.',
      body: 'Filter by Cooler, Freezer, or Stockroom and use − / + for quick shelf adjustments.',
      tip: 'Cooked lunch deductions happen automatically in EOD Closeout.',
      roles: ['STAFF', 'MANAGER', 'ADMIN']
    },
    {
      tab: 'orders',
      title: '6. Orders & Purchase Requests',
      summary: 'Build Jordan Banana and Marberger Dairy orders from menu demand and par levels.',
      desc: 'Build Jordan Banana and Marberger Dairy orders from menu demand and par levels.',
      body: 'Filter by Vendor and Order Window, request shortages, or add catalog items directly to a PO.',
      tip: 'Submit monthly bulk orders by the 3rd Friday of each month.',
      roles: ['STAFF', 'MANAGER', 'ADMIN']
    },
    {
      tab: 'receive',
      title: '7. PO Check-In & In-Kind Donations',
      summary: 'Reconcile arriving deliveries against invoices and print IRS donation tax receipts.',
      desc: 'Reconcile arriving deliveries against invoices and print IRS donation tax receipts.',
      body: 'Case packs automatically convert into base kitchen units in Living Stock when checked in.',
      tip: 'Enter scale weight (lb) for catch-weight meats like Deli Ham or Pork Tenderloin.',
      roles: ['STAFF', 'MANAGER', 'ADMIN']
    },
    {
      tab: 'safety',
      title: '8. Daily Temps & Cleaning Log (HACCP)',
      summary: 'Record required cooler, freezer, hot-holding, and cooking temperatures plus sanitation.',
      desc: 'Record required cooler, freezer, hot-holding, and cooking temperatures plus sanitation.',
      body: 'Verify critical limits: Coolers ≤41°F, Freezers ≤0°F, Hot Hold ≥135°F, Cook/Reheat ≥165°F.',
      tip: 'Cool hot leftovers 135°F → 70°F in 2h and ≤41°F within 6h total.',
      roles: ['VOLUNTEER', 'STAFF', 'MANAGER', 'ADMIN']
    },
    {
      tab: 'storage',
      title: '9. Storage & Date Labels (FIFO Day-Dots)',
      summary: 'Track every leftover pan and salad bar container by 7-day ServSafe expiration date.',
      desc: 'Track every leftover pan and salad bar container by 7-day ServSafe expiration date.',
      body: 'Tap Used when served, Toss when discarded, or Restore if a container was tapped by mistake.',
      tip: 'Never mix fresh food into an older pan.',
      roles: ['VOLUNTEER', 'STAFF', 'MANAGER', 'ADMIN']
    },
    {
      tab: 'eod',
      title: '10. EOD Closeout — 5-Step Shift Sign-Off',
      summary: 'Complete post-lunch stock deduction, leftover tagging, temp checks, sanitation, and lock-up.',
      desc: 'Complete post-lunch stock deduction, leftover tagging, temp checks, sanitation, and lock-up.',
      body: 'Work top-to-bottom until the banner shows 5 / 5 Ready, then click Sign Off & Lock Screen.',
      tip: 'Always lock shared kitchen tablets before leaving at 2:30 PM.',
      roles: ['VOLUNTEER', 'STAFF', 'MANAGER', 'ADMIN']
    },
    {
      tab: 'report',
      title: '11. Executive, Waste & Grant Reports',
      summary: 'Review meal counts, donation values, waste metrics, and print leadership PDFs.',
      desc: 'Review meal counts, donation values, waste metrics, and print leadership PDFs.',
      body: 'Switch reporting windows (Month, 30/90 Days, YTD) and print clean US Letter summaries.',
      tip: 'Financial figures are visible only to Managers and Admins.',
      roles: ['MANAGER', 'ADMIN']
    },
    {
      tab: 'users',
      title: '12. Users, PINs & Announcements',
      summary: 'Manage staff/volunteer accounts, reset PINs, post shift notices, and review audit logs.',
      desc: 'Manage staff/volunteer accounts, reset PINs, post shift notices, and review audit logs.',
      body: 'Keep individual PINs current and schedule holiday or vendor reminders for the Home dashboard.',
      tip: 'Every team member should sign in under their own personal PIN.',
      roles: ['MANAGER', 'ADMIN']
    }
  ];

  return allSteps.filter(s => {
    if (isMgr) return true;
    if (isStaff) return s.roles.includes('STAFF');
    return s.roles.includes('VOLUNTEER');
  });
}
export function lastDiagnosticReport() { return ''; }
export function runSystemDiagnostics() { return ''; }
export function showDiagnosticModal() { return ''; }
export function runTourStepDemo() { return []; }
export function restoreTourDemoSandbox() { return ''; }
