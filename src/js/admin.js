// Private Owner Portal — Pure Vanilla JavaScript (Zero React, Zero Hardcoded Secrets)
import {
  STATUS_OPTIONS,
  STORAGE_KEYS,
  escapeHtml,
  getRecentDays,
  getTodayKey,
  isOwnerSessionActive,
  readAnalytics,
  readEnquiries,
  readInventoryProducts,
  readOwnerAuth,
  saveEnquiries,
  saveOwnerCredentials,
  setOwnerSessionActive,
  verifyOwnerPasscode,
} from './tracking.js';
import {
  closeProductDrawer,
  exportInventoryCsv,
  renderInventoryView,
} from './inventory-ui.js';

const ui = {
  view: 'overview', // 'overview' | 'enquiries' | 'inventory' | 'traffic' | 'settings'
  rangeDays: 7, // 7 | 14 | 30
  statusFilter: 'All',
  sourceFilter: 'All',
  searchQuery: '',
  selectedEnquiryId: null,
  armedAction: null, // 'reset-auth' | 'clear-analytics' | 'clear-all' | 'delete:<id>'
};

const ICONS = {
  overview:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" class="w-[18px] h-[18px] shrink-0"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/></svg>',
  enquiries:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" class="w-[18px] h-[18px] shrink-0"><path stroke-linecap="round" stroke-linejoin="round" d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
  inventory:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" class="w-[18px] h-[18px] shrink-0"><path stroke-linecap="round" stroke-linejoin="round" d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path stroke-linecap="round" stroke-linejoin="round" d="m3.3 7 8.7 5 8.7-5M12 22V12"/></svg>',
  traffic:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" class="w-[18px] h-[18px] shrink-0"><path stroke-linecap="round" stroke-linejoin="round" d="M3 3v18h18M7 15l4-4 3 3 5-6"/></svg>',
  settings:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" class="w-[18px] h-[18px] shrink-0"><circle cx="12" cy="12" r="3"/><path stroke-linecap="round" stroke-linejoin="round" d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
  users:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" class="w-5 h-5"><path stroke-linecap="round" stroke-linejoin="round" d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path stroke-linecap="round" stroke-linejoin="round" d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  calendar:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" class="w-5 h-5"><rect x="3" y="4" width="18" height="18" rx="2"/><path stroke-linecap="round" d="M16 2v4M8 2v4M3 10h18"/></svg>',
  inbox:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" class="w-5 h-5"><path stroke-linecap="round" stroke-linejoin="round" d="M4 4h16l2 10v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6L4 4z"/><path stroke-linecap="round" stroke-linejoin="round" d="M2 14h6l2 3h4l2-3h6"/></svg>',
  percent:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" class="w-5 h-5"><path stroke-linecap="round" d="M19 5L5 19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/></svg>',
  whatsapp:
    '<svg viewBox="0 0 24 24" fill="currentColor" class="w-5 h-5"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.87 9.87 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm0 18.15h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.23 8.23 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.82 2.42a8.2 8.2 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.23 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.16.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.14.16-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.35-.76-1.85-.2-.48-.4-.42-.56-.43h-.47c-.17 0-.43.06-.66.31-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.57.12.17 1.75 2.67 4.24 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.1-.23-.16-.48-.29Z"/></svg>',
};

let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('admin-toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 2600);
}

function formatDateTime(iso) {
  try {
    return new Date(iso).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return String(iso || '');
  }
}

function formatShortDate(iso) {
  try {
    return new Date(iso).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
    });
  } catch {
    return '';
  }
}

function getInitials(name) {
  const parts = String(name || 'Owner').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'OW';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function buildReplyWhatsAppUrl(item) {
  const digits = String(item.mobile || '').replace(/\D/g, '');
  const phone = digits.length === 10 ? `91${digits}` : digits;
  const text = `Hello ${item.name}, thank you for contacting Sharma Auto Industries regarding ${item.product} (Qty: ${item.quantity}). Please let us know if you need pricing or sample dispatch details.`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

function statusPillClasses(status) {
  switch (status) {
    case 'New':
      return 'bg-[#FA9E04]/20 text-[#001F8B] border-[#FA9E04]';
    case 'Contacted':
      return 'bg-blue-50 text-[#0138A3] border-blue-200';
    case 'Quoted':
      return 'bg-indigo-50 text-indigo-800 border-indigo-200';
    case 'Closed':
      return 'bg-slate-100 text-slate-600 border-slate-300';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-300';
  }
}

function statusColorHex(status) {
  switch (status) {
    case 'New':
      return '#FA9E04';
    case 'Contacted':
      return '#0138A3';
    case 'Quoted':
      return '#4F46E5';
    case 'Closed':
      return '#64748B';
    default:
      return '#94A3B8';
  }
}

function exportCsv() {
  const list = readEnquiries();
  const headers = [
    'Enquiry ID',
    'Date',
    'Status',
    'Name',
    'Company',
    'Mobile',
    'City',
    'Product',
    'Quantity',
    'Message',
    'Source',
    'Manager Notes',
  ];
  const rows = list.map((item) =>
    [
      item.id,
      item.createdAt,
      item.status,
      item.name,
      item.company,
      item.mobile,
      item.city,
      item.product,
      item.quantity,
      item.message,
      item.source,
      item.notes || '',
    ]
      .map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`)
      .join(',')
  );
  const blob = new Blob([[headers.join(','), ...rows].join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `sharma-auto-enquiries-${getTodayKey()}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast(list.length ? `Exported ${list.length} enquiries to CSV` : 'Exported empty CSV template');
}

/* ---------- Owner Auth Gate (Setup / Sign In) ---------- */
function renderAuthGate() {
  const container = document.getElementById('auth-form-container');
  if (!container) return;

  const existingAuth = readOwnerAuth();
  if (!existingAuth) {
    // First-time Owner Setup (zero hardcoded secrets)
    container.innerHTML = `
      <div class="mb-6">
        <span class="inline-flex items-center px-2.5 py-1 rounded-md bg-[#FA9E04]/20 text-[#001F8B] text-[11px] font-bold uppercase tracking-wide mb-3">
          First-Time Setup
        </span>
        <h2 class="text-2xl font-bold text-[#001F8B] leading-tight">Create Owner Access</h2>
        <p class="text-sm text-slate-600 mt-1.5 leading-relaxed">
          Set up your private passcode so only you can open this dashboard on this browser.
        </p>
      </div>

      <form id="auth-setup-form" class="space-y-4" novalidate>
        <div>
          <label for="setup-name" class="block text-xs font-semibold text-[#1F2937] mb-1.5">Owner / Manager Name</label>
          <input id="setup-name" type="text" required autocomplete="name" placeholder="e.g. Rajesh Sharma" class="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0138A3] focus:border-[#0138A3]" />
        </div>
        <div>
          <label for="setup-pass" class="block text-xs font-semibold text-[#1F2937] mb-1.5">Create Password (min 6 characters)</label>
          <div class="relative">
            <input id="setup-pass" type="password" required minlength="6" autocomplete="new-password" placeholder="Enter a private password" class="w-full px-3.5 py-2.5 pr-16 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0138A3] focus:border-[#0138A3]" />
            <button type="button" data-toggle-pass="setup-pass" class="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#0138A3] hover:text-[#001F8B] px-1.5 py-1 cursor-pointer">Show</button>
          </div>
        </div>
        <div>
          <label for="setup-confirm" class="block text-xs font-semibold text-[#1F2937] mb-1.5">Confirm Password</label>
          <input id="setup-confirm" type="password" required autocomplete="new-password" placeholder="Re-enter password" class="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0138A3] focus:border-[#0138A3]" />
        </div>
        <p id="auth-error" class="hidden text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2"></p>
        <button type="submit" class="w-full bg-[#001F8B] hover:bg-[#0138A3] text-white font-semibold text-sm py-3 rounded-lg transition-colors cursor-pointer">
          Save &amp; Open Dashboard
        </button>
      </form>

      <p class="mt-5 text-[11px] text-slate-500 leading-relaxed">
        Security note: Cloud database setup was declined, so credentials are stored as a salted SHA-256 hash inside this browser only.
      </p>
    `;

    container.querySelector('#auth-setup-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = container.querySelector('#setup-name').value.trim();
      const pass = container.querySelector('#setup-pass').value;
      const confirm = container.querySelector('#setup-confirm').value;
      const err = container.querySelector('#auth-error');

      const showErr = (msg) => {
        err.textContent = msg;
        err.classList.remove('hidden');
      };

      if (!name) return showErr('Please enter your name.');
      if (pass.length < 6) return showErr('Password must be at least 6 characters long.');
      if (pass !== confirm) return showErr('Passwords do not match.');

      await saveOwnerCredentials(name, pass);
      setOwnerSessionActive(true);
      openAdminShell();
      showToast('Owner access created');
    });
  } else {
    // Sign In Mode
    container.innerHTML = `
      <div class="mb-6">
        <span class="inline-flex items-center px-2.5 py-1 rounded-md bg-[#F4F6FB] border border-slate-200 text-[#0138A3] text-[11px] font-bold uppercase tracking-wide mb-3">
          Owner Sign In
        </span>
        <h2 class="text-2xl font-bold text-[#001F8B] leading-tight">Welcome back, ${escapeHtml(existingAuth.ownerName)}</h2>
        <p class="text-sm text-slate-600 mt-1.5">Enter your password to unlock the Sharma Auto Industries Owner Portal.</p>
      </div>

      <form id="auth-login-form" class="space-y-4" novalidate>
        <div>
          <label for="login-pass" class="block text-xs font-semibold text-[#1F2937] mb-1.5">Owner Password</label>
          <div class="relative">
            <input id="login-pass" type="password" required autocomplete="current-password" placeholder="Enter your password" class="w-full px-3.5 py-2.5 pr-16 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0138A3] focus:border-[#0138A3]" />
            <button type="button" data-toggle-pass="login-pass" class="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#0138A3] hover:text-[#001F8B] px-1.5 py-1 cursor-pointer">Show</button>
          </div>
        </div>
        <p id="auth-error" class="hidden text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2"></p>
        <button type="submit" class="w-full bg-[#FA9E04] hover:bg-[#e28d00] text-[#001F8B] font-bold text-sm py-3 rounded-lg transition-colors cursor-pointer">
          Unlock Owner Portal
        </button>
      </form>

      <div class="mt-6 pt-5 border-t border-slate-200 flex items-center justify-between gap-3">
        <a href="/" class="text-xs font-medium text-slate-500 hover:text-[#001F8B]">&larr; Back to website</a>
        <button id="auth-reset-btn" type="button" class="text-xs font-semibold text-slate-500 hover:text-red-700 cursor-pointer">
          ${ui.armedAction === 'reset-auth' ? 'Confirm Reset Credentials' : 'Forgot password?'}
        </button>
      </div>
    `;

    container.querySelector('#auth-login-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const pass = container.querySelector('#login-pass').value;
      const err = container.querySelector('#auth-error');
      const ok = await verifyOwnerPasscode(pass);
      if (!ok) {
        err.textContent = 'Incorrect password. Please try again.';
        err.classList.remove('hidden');
        return;
      }
      ui.armedAction = null;
      setOwnerSessionActive(true);
      openAdminShell();
    });

    container.querySelector('#auth-reset-btn')?.addEventListener('click', () => {
      if (ui.armedAction !== 'reset-auth') {
        ui.armedAction = 'reset-auth';
        renderAuthGate();
        setTimeout(() => {
          if (ui.armedAction === 'reset-auth') {
            ui.armedAction = null;
            if (!isOwnerSessionActive()) renderAuthGate();
          }
        }, 4500);
        return;
      }
      ui.armedAction = null;
      localStorage.removeItem(STORAGE_KEYS.ownerAuth);
      renderAuthGate();
      showToast('Owner credentials cleared — set a new password');
    });
  }

  // Toggle password visibility
  container.querySelectorAll('[data-toggle-pass]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-toggle-pass');
      const input = document.getElementById(id);
      if (!input) return;
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      btn.textContent = show ? 'Hide' : 'Show';
    });
  });
}

/* ---------- Sidebar & Shell Navigation ---------- */
function renderSidebar() {
  const nav = document.getElementById('admin-nav');
  const auth = readOwnerAuth();
  const newCount = readEnquiries().filter((e) => e.status === 'New').length;
  const stockAlerts = readInventoryProducts().filter(
    (p) => p.stockStatus === 'Low Stock' || p.stockStatus === 'Out of Stock'
  ).length;

  const ownerName = auth?.ownerName || 'Owner';
  const nameEl = document.getElementById('owner-name-label');
  const initialsEl = document.getElementById('owner-initials');
  if (nameEl) nameEl.textContent = ownerName;
  if (initialsEl) initialsEl.textContent = getInitials(ownerName);

  if (!nav) return;

  const items = [
    { id: 'overview', label: 'Overview', icon: ICONS.overview },
    { id: 'enquiries', label: 'Enquiries', icon: ICONS.enquiries, badge: newCount },
    { id: 'inventory', label: 'Inventory', icon: ICONS.inventory, badge: stockAlerts },
    { id: 'traffic', label: 'Traffic & Products', icon: ICONS.traffic },
    { id: 'settings', label: 'Settings', icon: ICONS.settings },
  ];

  nav.innerHTML = items
    .map((item) => {
      const active = ui.view === item.id;
      return `
        <button
          type="button"
          data-nav-view="${item.id}"
          class="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
            active
              ? 'bg-[#FA9E04] text-[#001563] font-bold shadow-xs'
              : 'text-white/80 hover:bg-white/10 hover:text-white'
          }"
        >
          <span class="flex items-center gap-3 min-w-0">
            ${item.icon}
            <span class="truncate">${item.label}</span>
          </span>
          ${
            item.badge
              ? `<span class="px-2 py-0.5 text-[11px] font-bold rounded-full tabular-nums ${
                  active ? 'bg-[#001563] text-white' : 'bg-[#FA9E04] text-[#001563]'
                }">${item.badge}</span>`
              : ''
          }
        </button>
      `;
    })
    .join('');

  nav.querySelectorAll('[data-nav-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.view = btn.getAttribute('data-nav-view');
      ui.armedAction = null;
      closeMobileSidebar();
      renderShell();
    });
  });

  const meta = {
    overview: ['Overview', 'Business summary, traffic trend, and recent enquiries'],
    enquiries: ['Order & Enquiry Messages', 'Filter, update status, add notes, and reply on WhatsApp'],
    inventory: ['Products & Inventory', 'Add, edit, hide, remove products, and manage stock levels'],
    traffic: ['Traffic & Product Insights', 'Visitor trends, popular categories, and visit log'],
    settings: ['Portal Settings', 'Owner password, data export, and browser storage controls'],
  }[ui.view];

  const titleEl = document.getElementById('topbar-title');
  const subEl = document.getElementById('topbar-subtitle');
  if (titleEl && meta) titleEl.textContent = meta[0];
  if (subEl && meta) subEl.textContent = meta[1];
}

function buildDailyChartHtml(analytics, rangeDays) {
  const days = getRecentDays(rangeDays);
  const values = days.map((d) => Number(analytics.dailyVisits[d.key]) || 0);
  const maxVal = Math.max(1, ...values);
  const sum = values.reduce((a, b) => a + b, 0);

  const rangeBtns = [7, 14, 30]
    .map(
      (n) => `
      <button
        type="button"
        data-chart-range="${n}"
        class="px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
          rangeDays === n ? 'bg-[#001F8B] text-white' : 'text-slate-600 hover:bg-slate-100'
        }"
      >${n}D</button>
    `
    )
    .join('');

  const bars = days
    .map((d, i) => {
      const count = values[i];
      const pct = Math.round((count / maxVal) * 100);
      const showLabel = rangeDays <= 7 || i === 0 || i === days.length - 1 || i % Math.ceil(rangeDays / 6) === 0;
      return `
        <div class="group relative flex-1 flex flex-col items-center justify-end h-44 min-w-0">
          <div class="opacity-0 group-hover:opacity-100 pointer-events-none absolute -top-1 left-1/2 -translate-x-1/2 -translate-y-full z-10 bg-[#001563] text-white text-[11px] font-medium px-2.5 py-1 rounded-md shadow-md whitespace-nowrap transition-opacity">
            ${escapeHtml(d.fullLabel)}: <strong class="tabular-nums">${count}</strong>
          </div>
          <div class="w-full flex-1 flex items-end justify-center px-[1px] sm:px-0.5">
            <div
              class="w-full max-w-[34px] rounded-t-md transition-all duration-300 ${
                count === 0
                  ? 'bg-slate-200/70'
                  : d.isToday
                    ? 'bg-[#FA9E04] group-hover:bg-[#e28d00]'
                    : 'bg-[#0138A3] group-hover:bg-[#001F8B]'
              }"
              style="height: ${count === 0 ? 4 : Math.max(pct, 10)}%"
            ></div>
          </div>
          <span class="mt-2 text-[10px] sm:text-[11px] text-slate-500 whitespace-nowrap truncate max-w-full">
            ${showLabel ? escapeHtml(d.label) : '&nbsp;'}
          </span>
        </div>
      `;
    })
    .join('');

  return `
    <div class="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-xs">
      <div class="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h3 class="text-base font-bold text-[#001F8B]">Website Visits Trend</h3>
          <p class="text-xs text-slate-500 mt-0.5"><strong class="text-[#001F8B] tabular-nums">${sum}</strong> recorded visits in the last ${rangeDays} days</p>
        </div>
        <div class="inline-flex items-center gap-1 bg-[#F4F6FB] border border-slate-200 rounded-lg p-1">
          ${rangeBtns}
        </div>
      </div>
      <div class="flex items-end gap-1 sm:gap-1.5 pt-6 border-b border-slate-200/80 pb-1">
        ${bars}
      </div>
      <div class="flex items-center justify-between mt-3 text-[11px] text-slate-500">
        <span class="inline-flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-sm bg-[#0138A3]"></span>Previous days</span>
        <span class="inline-flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-sm bg-[#FA9E04]"></span>Today (${escapeHtml(getTodayKey())})</span>
      </div>
    </div>
  `;
}

function buildStorageNoticeHtml() {
  return `
    <div class="no-print mb-6 bg-white border border-slate-200 border-l-4 border-l-[#FA9E04] rounded-lg px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-700 shadow-xs">
      <p>
        <strong class="text-[#001F8B]">Private local mode:</strong> Cloud database setup was declined, so visitor counts and customer enquiries shown here come from this browser only.
      </p>
      <button type="button" data-goto-settings class="text-[#0138A3] hover:text-[#001F8B] font-semibold whitespace-nowrap cursor-pointer self-start sm:self-auto">
        Manage storage &rarr;
      </button>
    </div>
  `;
}

function buildPipelineHtml(enquiries) {
  const total = enquiries.length;
  const rows = STATUS_OPTIONS.map((status) => {
    const count = enquiries.filter((e) => e.status === status).length;
    const pct = total > 0 ? Math.round((count / total) * 100) : 0;
    return { status, count, pct, color: statusColorHex(status) };
  });

  const barSegments =
    total === 0
      ? '<div class="w-full h-full bg-slate-200"></div>'
      : rows
          .filter((r) => r.count > 0)
          .map(
            (r) =>
              `<div title="${r.status}: ${r.count}" style="width: ${r.pct}%; background-color: ${r.color};" class="h-full transition-all duration-300"></div>`
          )
          .join('');

  return `
    <div class="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-xs flex flex-col justify-between h-full">
      <div>
        <h3 class="text-base font-bold text-[#001F8B]">Enquiry Pipeline</h3>
        <p class="text-xs text-slate-500 mt-0.5"><strong class="text-[#001F8B] tabular-nums">${total}</strong> total recorded enquiries</p>

        <div class="mt-5 h-3 w-full rounded-full overflow-hidden flex bg-slate-100">
          ${barSegments}
        </div>

        <div class="mt-6 space-y-3.5">
          ${rows
            .map(
              (r) => `
              <div class="flex items-center justify-between gap-3 text-sm">
                <span class="flex items-center gap-2.5 text-[#1F2937] font-medium">
                  <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background-color: ${r.color};"></span>
                  <span>${r.status}</span>
                </span>
                <span class="flex items-center gap-2.5 tabular-nums">
                  <span class="font-bold text-[#001F8B]">${r.count}</span>
                  <span class="text-xs text-slate-400 w-9 text-right">${r.pct}%</span>
                </span>
              </div>
            `
            )
            .join('')}
        </div>
      </div>

      <button type="button" data-goto-enquiries class="mt-6 w-full py-2.5 px-4 rounded-lg bg-[#F4F6FB] hover:bg-[#001F8B] text-[#001F8B] hover:text-white text-xs font-semibold transition-colors cursor-pointer">
        Open All Enquiries &rarr;
      </button>
    </div>
  `;
}

function buildRankedListHtml(title, emptyText, obj) {
  const entries = Object.entries(obj || {}).sort((a, b) => Number(b[1]) - Number(a[1]));
  const maxVal = Math.max(1, ...entries.map(([, v]) => Number(v) || 0));

  return `
    <div class="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-xs h-full">
      <h3 class="text-base font-bold text-[#001F8B] mb-4">${escapeHtml(title)}</h3>
      ${
        entries.length === 0
          ? `<p class="text-sm text-slate-500 py-6 text-center bg-[#F4F6FB] rounded-lg border border-dashed border-slate-300">${escapeHtml(emptyText)}</p>`
          : `<div class="space-y-3.5">
              ${entries
                .slice(0, 6)
                .map(([name, count], idx) => {
                  const pct = Math.round((Number(count) / maxVal) * 100);
                  return `
                    <div class="space-y-1.5">
                      <div class="flex items-center justify-between gap-3 text-xs">
                        <span class="flex items-center gap-2 min-w-0">
                          <span class="text-[11px] font-bold text-slate-400 tabular-nums w-4 shrink-0">${idx + 1}</span>
                          <span class="font-medium text-[#1F2937] truncate" title="${escapeHtml(name)}">${escapeHtml(name)}</span>
                        </span>
                        <span class="font-bold text-[#001F8B] tabular-nums shrink-0">${count}</span>
                      </div>
                      <div class="h-2 rounded-full bg-[#F4F6FB] overflow-hidden">
                        <div class="h-full rounded-full ${idx === 0 ? 'bg-[#FA9E04]' : 'bg-[#0138A3]'}" style="width: ${pct}%"></div>
                      </div>
                    </div>
                  `;
                })
                .join('')}
            </div>`
      }
    </div>
  `;
}

/* ---------- Views ---------- */
function renderOverview(container) {
  const analytics = readAnalytics();
  const enquiries = readEnquiries();
  const todayVisits = Number(analytics.dailyVisits[getTodayKey()]) || 0;
  const newCount = enquiries.filter((e) => e.status === 'New').length;
  const convRate = analytics.totalVisits > 0 ? ((enquiries.length / analytics.totalVisits) * 100).toFixed(1) : '0.0';

  const kpis = [
    { label: 'Total Visits', value: analytics.totalVisits, sub: 'Unique browser sessions', icon: ICONS.users, accent: 'text-[#001F8B] bg-[#001F8B]/8' },
    { label: "Today's Visits", value: todayVisits, sub: getTodayKey(), icon: ICONS.calendar, accent: 'text-[#0138A3] bg-[#0138A3]/10' },
    { label: 'Order Enquiries', value: enquiries.length, sub: `${newCount} pending New`, icon: ICONS.inbox, accent: 'text-[#001F8B] bg-[#FA9E04]/25' },
    { label: 'Enquiry Rate', value: `${convRate}%`, sub: 'Enquiries per visit', icon: ICONS.percent, accent: 'text-[#0138A3] bg-[#0138A3]/10' },
    { label: 'WhatsApp Clicks', value: analytics.whatsappClicks, sub: `${analytics.productViews} photo inspections`, icon: ICONS.whatsapp, accent: 'text-[#001F8B] bg-[#FA9E04]/25' },
  ];

  const recentRows = enquiries
    .slice(0, 5)
    .map(
      (item) => `
      <tr data-open-enq="${escapeHtml(item.id)}" class="hover:bg-[#F4F6FB] transition-colors cursor-pointer">
        <td class="py-3 px-4 text-xs text-slate-500 tabular-nums whitespace-nowrap">${escapeHtml(formatShortDate(item.createdAt))}</td>
        <td class="py-3 px-4">
          <p class="text-sm font-bold text-[#001F8B] leading-snug">${escapeHtml(item.name)}</p>
          <p class="text-xs text-slate-500 truncate max-w-[180px]">${escapeHtml(item.company || item.city || item.mobile)}</p>
        </td>
        <td class="py-3 px-4 text-xs">
          <p class="font-semibold text-[#1F2937] truncate max-w-[200px]">${escapeHtml(item.product)}</p>
          <p class="text-[#0138A3]">Qty: ${escapeHtml(item.quantity)}</p>
        </td>
        <td class="py-3 px-4 whitespace-nowrap">
          <span class="inline-flex px-2.5 py-1 rounded-full text-[11px] font-bold border ${statusPillClasses(item.status)}">${escapeHtml(item.status)}</span>
        </td>
      </tr>
    `
    )
    .join('');

  const lowItems = readInventoryProducts().filter(
    (p) => p.stockStatus === 'Low Stock' || p.stockStatus === 'Out of Stock'
  );
  const stockAlertBanner =
    lowItems.length > 0
      ? `<div class="no-print mb-6 bg-red-50 border border-red-200 rounded-lg px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-red-900">
          <p>
            <strong>Stock alert:</strong> ${lowItems.length} ${lowItems.length === 1 ? 'product needs' : 'products need'} attention
            (${escapeHtml(lowItems.slice(0, 3).map((p) => `${p.name} — ${p.stockStatus}`).join(', '))}${lowItems.length > 3 ? '…' : ''}).
          </p>
          <button type="button" data-goto-inventory class="font-bold text-red-800 hover:underline whitespace-nowrap cursor-pointer self-start sm:self-auto">
            Open Inventory &rarr;
          </button>
        </div>`
      : '';

  container.innerHTML = `
    ${buildStorageNoticeHtml()}
    ${stockAlertBanner}

    <div class="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
      ${kpis
        .map(
          (k, idx) => `
          <div class="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-xs ${idx === 4 ? 'col-span-2 lg:col-span-1' : ''}">
            <div class="flex items-start justify-between gap-2">
              <p class="text-xs font-semibold text-slate-500">${k.label}</p>
              <span class="inline-flex items-center justify-center w-8 h-8 rounded-lg ${k.accent} shrink-0">${k.icon}</span>
            </div>
            <p class="mt-3 text-2xl sm:text-3xl font-bold font-[Saira] text-[#001F8B] tabular-nums leading-none">${k.value}</p>
            <p class="mt-1.5 text-[11px] text-slate-500 truncate">${escapeHtml(k.sub)}</p>
          </div>
        `
        )
        .join('')}
    </div>

    <div class="grid grid-cols-1 xl:grid-cols-12 gap-6 mb-6">
      <div class="xl:col-span-8">${buildDailyChartHtml(analytics, ui.rangeDays)}</div>
      <div class="xl:col-span-4">${buildPipelineHtml(enquiries)}</div>
    </div>

    <div class="grid grid-cols-1 xl:grid-cols-12 gap-6">
      <div class="xl:col-span-8 bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
        <div class="px-5 sm:px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
          <div>
            <h3 class="text-base font-bold text-[#001F8B]">Recent Enquiries</h3>
            <p class="text-xs text-slate-500">Click any row to view full details, notes, and WhatsApp reply.</p>
          </div>
          <button type="button" data-goto-enquiries class="text-xs font-semibold text-[#0138A3] hover:text-[#001F8B] whitespace-nowrap cursor-pointer">
            View all &rarr;
          </button>
        </div>
        ${
          enquiries.length === 0
            ? `<div class="p-10 text-center">
                <p class="text-sm font-semibold text-[#001F8B] mb-1">No customer enquiries yet</p>
                <p class="text-xs text-slate-500">When someone submits the Contact or Product Enquiry form on the website, it appears here instantly.</p>
              </div>`
            : `<div class="overflow-x-auto">
                <table class="w-full text-left border-collapse min-w-[540px]">
                  <thead>
                    <tr class="bg-[#F4F6FB] border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <th class="py-2.5 px-4">Date</th>
                      <th class="py-2.5 px-4">Customer</th>
                      <th class="py-2.5 px-4">Product &amp; Qty</th>
                      <th class="py-2.5 px-4">Status</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100">${recentRows}</tbody>
                </table>
              </div>`
        }
      </div>

      <div class="xl:col-span-4">
        ${buildRankedListHtml('Top Viewed Categories', 'No category clicks recorded yet.', analytics.categoryClicks)}
      </div>
    </div>
  `;
}

function getFilteredEnquiries() {
  const q = ui.searchQuery.trim().toLowerCase();
  return readEnquiries().filter((item) => {
    if (ui.statusFilter !== 'All' && item.status !== ui.statusFilter) return false;
    if (ui.sourceFilter !== 'All' && item.source !== ui.sourceFilter) return false;
    if (!q) return true;
    return (
      item.id.toLowerCase().includes(q) ||
      item.name.toLowerCase().includes(q) ||
      item.company.toLowerCase().includes(q) ||
      item.mobile.toLowerCase().includes(q) ||
      item.city.toLowerCase().includes(q) ||
      item.product.toLowerCase().includes(q) ||
      item.message.toLowerCase().includes(q) ||
      (item.notes || '').toLowerCase().includes(q)
    );
  });
}

function renderEnquiries(container) {
  const all = readEnquiries();
  const filtered = getFilteredEnquiries();

  const statusTabs = ['All', ...STATUS_OPTIONS]
    .map((status) => {
      const count = status === 'All' ? all.length : all.filter((e) => e.status === status).length;
      const active = ui.statusFilter === status;
      return `
        <button
          type="button"
          data-status-filter="${status}"
          class="px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
            active
              ? 'bg-[#001F8B] text-white border-[#001F8B]'
              : 'bg-white text-slate-700 border-slate-200 hover:border-[#0138A3]'
          }"
        >${status} <span class="tabular-nums opacity-75">(${count})</span></button>
      `;
    })
    .join('');

  const rowsHtml = filtered
    .map((item) => {
      const options = STATUS_OPTIONS.map(
        (opt) => `<option value="${opt}" ${item.status === opt ? 'selected' : ''}>${opt}</option>`
      ).join('');
      return `
        <tr class="hover:bg-[#F4F6FB]/75 align-top transition-colors">
          <td class="py-3.5 px-4 text-xs whitespace-nowrap cursor-pointer" data-open-enq="${escapeHtml(item.id)}">
            <p class="font-bold text-[#001F8B] tabular-nums">${escapeHtml(item.id)}</p>
            <p class="text-slate-500 mt-0.5 tabular-nums">${escapeHtml(formatDateTime(item.createdAt))}</p>
            <p class="text-[11px] text-slate-400 mt-0.5">${escapeHtml(item.source)}</p>
          </td>
          <td class="py-3.5 px-4 text-xs cursor-pointer" data-open-enq="${escapeHtml(item.id)}">
            <p class="font-bold text-[#1F2937] text-sm">${escapeHtml(item.name)}</p>
            ${item.company ? `<p class="text-slate-600">${escapeHtml(item.company)}</p>` : ''}
            <p class="text-slate-500 tabular-nums mt-0.5">${escapeHtml(item.mobile)}${item.city ? ` · ${escapeHtml(item.city)}` : ''}</p>
          </td>
          <td class="py-3.5 px-4 text-xs cursor-pointer" data-open-enq="${escapeHtml(item.id)}">
            <p class="font-semibold text-[#1F2937] max-w-[240px]">${escapeHtml(item.product)}</p>
            <p class="text-[#0138A3] font-semibold mt-0.5">Qty: ${escapeHtml(item.quantity)}</p>
            ${item.notes ? `<p class="mt-1 text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded px-1.5 py-0.5 inline-block">Note added</p>` : ''}
          </td>
          <td class="py-3.5 px-4 w-36">
            <select
              data-inline-status="${escapeHtml(item.id)}"
              aria-label="Status for ${escapeHtml(item.name)}"
              class="w-full px-2.5 py-1.5 text-xs font-semibold rounded-md border cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#0138A3] ${statusPillClasses(item.status)}"
            >${options}</select>
          </td>
          <td class="py-3.5 px-4 text-right whitespace-nowrap">
            <div class="inline-flex items-center gap-2">
              <a
                href="${escapeHtml(buildReplyWhatsAppUrl(item))}"
                target="_blank"
                rel="noopener noreferrer"
                class="px-2.5 py-1.5 rounded-md bg-[#FA9E04] hover:bg-[#e28d00] text-[#001F8B] text-xs font-bold"
              >WhatsApp</a>
              <button
                type="button"
                data-open-enq="${escapeHtml(item.id)}"
                class="px-2.5 py-1.5 rounded-md border border-slate-200 bg-white hover:border-[#0138A3] text-[#001F8B] text-xs font-semibold cursor-pointer"
              >Details</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join('');

  container.innerHTML = `
    ${buildStorageNoticeHtml()}

    <div class="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
      <div class="p-4 sm:p-5 border-b border-slate-200 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-2">${statusTabs}</div>
          <span class="text-xs text-slate-500 tabular-nums"><strong class="text-[#001F8B]">${filtered.length}</strong> of ${all.length} shown</span>
        </div>

        <div class="flex flex-col sm:flex-row gap-3">
          <div class="relative flex-1 max-w-md">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"><circle cx="11" cy="11" r="7"/><path stroke-linecap="round" d="m20 20-3.5-3.5"/></svg>
            <input
              id="enq-search-input"
              type="search"
              value="${escapeHtml(ui.searchQuery)}"
              placeholder="Search ID, customer, mobile, city, product, or note..."
              class="w-full pl-9 pr-3 py-2 text-sm bg-[#F4F6FB] border border-slate-300 rounded-lg focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#0138A3]"
            />
          </div>

          <select
            id="enq-source-filter"
            aria-label="Filter by enquiry source"
            class="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0138A3] sm:w-56"
          >
            <option value="All" ${ui.sourceFilter === 'All' ? 'selected' : ''}>All Sources</option>
            <option value="Contact Form" ${ui.sourceFilter === 'Contact Form' ? 'selected' : ''}>Contact Form</option>
            <option value="Product Enquiry Modal" ${ui.sourceFilter === 'Product Enquiry Modal' ? 'selected' : ''}>Product Enquiry Modal</option>
          </select>
        </div>
      </div>

      ${
        filtered.length === 0
          ? `<div class="p-12 text-center">
              <p class="text-sm font-bold text-[#001F8B] mb-1">${all.length === 0 ? 'No order or enquiry messages yet' : 'No matching enquiries'}</p>
              <p class="text-xs text-slate-500 max-w-sm mx-auto">
                ${
                  all.length === 0
                    ? 'Submit a test enquiry on the public website Contact form or any product card to see it logged here immediately.'
                    : 'Clear the search box or switch the status/source filter.'
                }
              </p>
            </div>`
          : `<div class="overflow-x-auto">
              <table class="w-full text-left border-collapse min-w-[820px]">
                <thead>
                  <tr class="bg-[#001F8B] text-white text-xs font-semibold">
                    <th class="py-3 px-4">ID &amp; Date</th>
                    <th class="py-3 px-4">Customer</th>
                    <th class="py-3 px-4">Product &amp; Qty</th>
                    <th class="py-3 px-4">Status</th>
                    <th class="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-200">${rowsHtml}</tbody>
              </table>
            </div>`
      }
    </div>
  `;
}

function renderTraffic(container) {
  const analytics = readAnalytics();
  const visits = analytics.recentVisits || [];

  const visitsRows = visits
    .slice(0, 25)
    .map(
      (v) => `
      <tr class="hover:bg-[#F4F6FB]/70">
        <td class="py-2.5 px-4 text-xs font-medium text-[#1F2937] tabular-nums whitespace-nowrap">${escapeHtml(formatDateTime(v.at))}</td>
        <td class="py-2.5 px-4 text-xs text-slate-600">${escapeHtml(v.device || 'Desktop')}</td>
        <td class="py-2.5 px-4 text-xs text-slate-600">${escapeHtml(v.source || 'Direct')}</td>
        <td class="py-2.5 px-4 text-xs text-[#0138A3] font-medium">${escapeHtml(v.page || '#home')}</td>
      </tr>
    `
    )
    .join('');

  container.innerHTML = `
    ${buildStorageNoticeHtml()}

    <div class="mb-6">${buildDailyChartHtml(analytics, ui.rangeDays)}</div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
      ${buildRankedListHtml('Most Viewed Categories', 'No category interactions recorded yet.', analytics.categoryClicks)}
      ${buildRankedListHtml('Most Inspected Products', 'No product photo inspections recorded yet.', analytics.productViewCounts)}
    </div>

    <div class="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
      <div class="px-5 sm:px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
        <div>
          <h3 class="text-base font-bold text-[#001F8B]">Recent Visit Sessions</h3>
          <p class="text-xs text-slate-500">Latest browser-tab sessions recorded on the public catalogue (up to 40 retained).</p>
        </div>
        <span class="text-xs font-semibold text-slate-500 tabular-nums">${visits.length} logged</span>
      </div>

      ${
        visits.length === 0
          ? `<p class="p-10 text-center text-sm text-slate-500">No visit sessions logged yet.</p>`
          : `<div class="overflow-x-auto">
              <table class="w-full text-left border-collapse min-w-[520px]">
                <thead>
                  <tr class="bg-[#F4F6FB] border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th class="py-2.5 px-4">Date &amp; Time</th>
                    <th class="py-2.5 px-4">Device</th>
                    <th class="py-2.5 px-4">Source</th>
                    <th class="py-2.5 px-4">Entry Section</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">${visitsRows}</tbody>
              </table>
            </div>`
      }
    </div>
  `;
}

function renderSettings(container) {
  const auth = readOwnerAuth();
  const analytics = readAnalytics();
  const enquiries = readEnquiries();

  container.innerHTML = `
    <div class="grid grid-cols-1 xl:grid-cols-12 gap-6">
      <div class="xl:col-span-7 bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
        <h3 class="text-base font-bold text-[#001F8B] mb-1">Owner Account &amp; Password</h3>
        <p class="text-xs text-slate-500 mb-5">Change your display name or update your portal password.</p>

        <form id="settings-auth-form" class="space-y-4 max-w-md" novalidate>
          <div>
            <label for="set-owner-name" class="block text-xs font-semibold text-[#1F2937] mb-1.5">Owner / Manager Name</label>
            <input id="set-owner-name" type="text" required value="${escapeHtml(auth?.ownerName || 'Owner')}" class="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0138A3]" />
          </div>
          <div>
            <label for="set-current-pass" class="block text-xs font-semibold text-[#1F2937] mb-1.5">Current Password</label>
            <input id="set-current-pass" type="password" required autocomplete="current-password" placeholder="Required to save changes" class="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0138A3]" />
          </div>
          <div>
            <label for="set-new-pass" class="block text-xs font-semibold text-[#1F2937] mb-1.5">New Password (leave blank to keep current)</label>
            <input id="set-new-pass" type="password" minlength="6" autocomplete="new-password" placeholder="Min 6 characters" class="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0138A3]" />
          </div>
          <p id="settings-auth-err" class="hidden text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2"></p>
          <button type="submit" class="px-5 py-2.5 rounded-lg bg-[#001F8B] hover:bg-[#0138A3] text-white text-sm font-semibold transition-colors cursor-pointer">
            Save Changes
          </button>
        </form>
      </div>

      <div class="xl:col-span-5 space-y-6">
        <div class="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
          <h3 class="text-base font-bold text-[#001F8B] mb-4">Stored Data Summary</h3>
          <dl class="divide-y divide-slate-100 text-sm">
            <div class="py-2.5 flex justify-between"><dt class="text-slate-500">Total Visits</dt><dd class="font-bold text-[#001F8B] tabular-nums">${analytics.totalVisits}</dd></div>
            <div class="py-2.5 flex justify-between"><dt class="text-slate-500">Saved Enquiries</dt><dd class="font-bold text-[#001F8B] tabular-nums">${enquiries.length}</dd></div>
            <div class="py-2.5 flex justify-between"><dt class="text-slate-500">Inventory Products</dt><dd class="font-bold text-[#001F8B] tabular-nums">${readInventoryProducts().length}</dd></div>
            <div class="py-2.5 flex justify-between"><dt class="text-slate-500">Tracked Categories</dt><dd class="font-bold text-[#001F8B] tabular-nums">${Object.keys(analytics.categoryClicks).length}</dd></div>
            <div class="py-2.5 flex justify-between"><dt class="text-slate-500">Private Portal Link</dt><dd class="font-mono text-xs text-[#0138A3] self-center">/dashboard</dd></div>
          </dl>
          <p class="mt-4 text-xs text-slate-500 leading-relaxed">
            Tip: Open this private portal anytime by typing <strong>/dashboard</strong> in the URL, visiting <strong>/#dashboard</strong>, or pressing <strong>Ctrl + Shift + A</strong> on the website.
            No dashboard button is shown anywhere on the public website.
          </p>
        </div>

        <div class="bg-white border border-red-200 rounded-xl p-6 shadow-xs space-y-3">
          <h3 class="text-base font-bold text-red-800">Danger Zone</h3>
          <p class="text-xs text-slate-600">Actions below affect data saved in this browser only.</p>

          <button
            type="button"
            id="set-clear-analytics-btn"
            class="w-full py-2.5 px-4 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
              ui.armedAction === 'clear-analytics'
                ? 'bg-red-700 text-white border-red-700'
                : 'bg-white text-slate-700 border-slate-300 hover:border-red-400 hover:text-red-700'
            }"
          >${ui.armedAction === 'clear-analytics' ? 'Click Again to Clear Traffic Counters' : 'Clear Visit & Traffic Analytics'}</button>

          <button
            type="button"
            id="set-clear-all-btn"
            class="w-full py-2.5 px-4 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
              ui.armedAction === 'clear-all'
                ? 'bg-red-700 text-white border-red-700'
                : 'bg-white text-red-700 border-red-300 hover:bg-red-50'
            }"
          >${ui.armedAction === 'clear-all' ? 'Click Again to Delete ALL Visits & Enquiries' : 'Clear All Visits & Enquiries'}</button>
        </div>
      </div>
    </div>
  `;
}

/* ---------- Enquiry Detail Drawer ---------- */
function openEnquiryDrawer(id) {
  const item = readEnquiries().find((e) => e.id === id);
  if (!item) return;

  ui.selectedEnquiryId = id;
  const drawer = document.getElementById('enquiry-drawer');
  const idEl = document.getElementById('drawer-enq-id');
  const nameEl = document.getElementById('drawer-customer-name');
  const body = document.getElementById('drawer-body');
  if (!drawer || !body) return;

  if (idEl) idEl.textContent = `${item.id} · ${item.source}`;
  if (nameEl) nameEl.textContent = item.name;

  const statusOpts = STATUS_OPTIONS.map(
    (s) => `<option value="${s}" ${item.status === s ? 'selected' : ''}>${s}</option>`
  ).join('');

  body.innerHTML = `
    <div class="flex flex-wrap items-center gap-2.5">
      <a
        href="${escapeHtml(buildReplyWhatsAppUrl(item))}"
        target="_blank"
        rel="noopener noreferrer"
        class="flex-1 inline-flex items-center justify-center gap-2 bg-[#FA9E04] hover:bg-[#e28d00] text-[#001F8B] font-bold text-sm px-4 py-2.5 rounded-lg"
      >${ICONS.whatsapp}<span>Reply on WhatsApp</span></a>
      <a
        href="tel:${escapeHtml(item.mobile)}"
        class="inline-flex items-center justify-center px-4 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-[#F4F6FB] text-[#001F8B] text-sm font-semibold"
      >Call</a>
    </div>

    <div class="bg-[#F4F6FB] border border-slate-200 rounded-xl p-4">
      <label for="drawer-status-select" class="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">Enquiry Status</label>
      <select id="drawer-status-select" class="w-full px-3 py-2 text-sm font-semibold rounded-lg border cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#0138A3] ${statusPillClasses(item.status)}">
        ${statusOpts}
      </select>
    </div>

    <dl class="divide-y divide-slate-200 text-sm border-y border-slate-200">
      <div class="py-3 flex justify-between gap-4"><dt class="text-slate-500 shrink-0">Received</dt><dd class="font-medium text-right tabular-nums">${escapeHtml(formatDateTime(item.createdAt))}</dd></div>
      <div class="py-3 flex justify-between gap-4"><dt class="text-slate-500 shrink-0">Company</dt><dd class="font-medium text-right">${escapeHtml(item.company || '—')}</dd></div>
      <div class="py-3 flex justify-between gap-4"><dt class="text-slate-500 shrink-0">Mobile</dt><dd class="font-semibold text-[#0138A3] text-right tabular-nums">${escapeHtml(item.mobile)}</dd></div>
      <div class="py-3 flex justify-between gap-4"><dt class="text-slate-500 shrink-0">City</dt><dd class="font-medium text-right">${escapeHtml(item.city || '—')}</dd></div>
      <div class="py-3 flex justify-between gap-4"><dt class="text-slate-500 shrink-0">Product</dt><dd class="font-bold text-[#001F8B] text-right">${escapeHtml(item.product)}</dd></div>
      <div class="py-3 flex justify-between gap-4"><dt class="text-slate-500 shrink-0">Quantity</dt><dd class="font-bold text-[#1F2937] text-right">${escapeHtml(item.quantity)}</dd></div>
    </dl>

    <div>
      <p class="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">Customer Message</p>
      <div class="bg-[#F4F6FB] border border-slate-200 rounded-lg p-3.5 text-sm text-[#1F2937] whitespace-pre-wrap leading-relaxed">${escapeHtml(item.message || 'No additional message provided.')}</div>
    </div>

    <div>
      <label for="drawer-notes" class="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">Private Manager Notes</label>
      <textarea id="drawer-notes" rows="3" placeholder="e.g. Quoted Rs. XX/pc, awaiting PO confirmation..." class="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0138A3] resize-y">${escapeHtml(item.notes || '')}</textarea>
      <div class="mt-2 flex items-center justify-between gap-2">
        <button id="drawer-save-note-btn" type="button" class="px-4 py-2 rounded-lg bg-[#001F8B] hover:bg-[#0138A3] text-white text-xs font-semibold cursor-pointer">Save Note</button>
        <button id="drawer-delete-btn" type="button" class="px-3 py-2 rounded-lg border text-xs font-semibold cursor-pointer ${
          ui.armedAction === `delete:${item.id}`
            ? 'bg-red-700 text-white border-red-700'
            : 'border-slate-200 text-slate-600 hover:text-red-700 hover:border-red-300'
        }">${ui.armedAction === `delete:${item.id}` ? 'Confirm Delete' : 'Delete Enquiry'}</button>
      </div>
    </div>
  `;

  drawer.classList.remove('hidden');

  document.getElementById('drawer-status-select')?.addEventListener('change', (e) => {
    const nextStatus = e.target.value;
    const list = readEnquiries().map((entry) => (entry.id === id ? { ...entry, status: nextStatus } : entry));
    saveEnquiries(list);
    renderShell();
    openEnquiryDrawer(id);
    showToast(`Status updated to ${nextStatus}`);
  });

  document.getElementById('drawer-save-note-btn')?.addEventListener('click', () => {
    const notes = document.getElementById('drawer-notes').value;
    const list = readEnquiries().map((entry) => (entry.id === id ? { ...entry, notes } : entry));
    saveEnquiries(list);
    renderShell();
    showToast('Manager note saved');
  });

  document.getElementById('drawer-delete-btn')?.addEventListener('click', () => {
    const token = `delete:${id}`;
    if (ui.armedAction !== token) {
      ui.armedAction = token;
      openEnquiryDrawer(id);
      return;
    }
    ui.armedAction = null;
    saveEnquiries(readEnquiries().filter((entry) => entry.id !== id));
    closeEnquiryDrawer();
    renderShell();
    showToast('Enquiry deleted');
  });
}

function closeEnquiryDrawer() {
  ui.selectedEnquiryId = null;
  if (ui.armedAction?.startsWith('delete:')) ui.armedAction = null;
  document.getElementById('enquiry-drawer')?.classList.add('hidden');
}

/* ---------- Shell Render & Event Binding ---------- */
function renderShell() {
  renderSidebar();
  const content = document.getElementById('admin-content');
  if (!content) return;

  if (ui.view === 'overview') renderOverview(content);
  else if (ui.view === 'enquiries') renderEnquiries(content);
  else if (ui.view === 'inventory') {
    renderInventoryView(content, {
      onChange: () => renderShell(),
      showToast,
    });
    return;
  } else if (ui.view === 'traffic') renderTraffic(content);
  else if (ui.view === 'settings') renderSettings(content);

  bindContentEvents(content);
}

function bindContentEvents(content) {
  content.querySelectorAll('[data-goto-enquiries]').forEach((el) => {
    el.addEventListener('click', () => {
      ui.view = 'enquiries';
      renderShell();
    });
  });

  content.querySelectorAll('[data-goto-inventory]').forEach((el) => {
    el.addEventListener('click', () => {
      ui.view = 'inventory';
      renderShell();
    });
  });

  content.querySelectorAll('[data-goto-settings]').forEach((el) => {
    el.addEventListener('click', () => {
      ui.view = 'settings';
      renderShell();
    });
  });

  content.querySelectorAll('[data-chart-range]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.rangeDays = Number(btn.getAttribute('data-chart-range')) || 7;
      renderShell();
    });
  });

  content.querySelectorAll('[data-open-enq]').forEach((el) => {
    el.addEventListener('click', () => openEnquiryDrawer(el.getAttribute('data-open-enq')));
  });

  content.querySelectorAll('[data-status-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.statusFilter = btn.getAttribute('data-status-filter') || 'All';
      renderShell();
    });
  });

  const searchInput = document.getElementById('enq-search-input');
  searchInput?.addEventListener('input', (e) => {
    ui.searchQuery = e.target.value;
    const pos = e.target.selectionStart;
    renderEnquiries(content);
    bindContentEvents(content);
    const nextInput = document.getElementById('enq-search-input');
    if (nextInput) {
      nextInput.focus();
      if (pos !== null) nextInput.setSelectionRange(pos, pos);
    }
  });

  document.getElementById('enq-source-filter')?.addEventListener('change', (e) => {
    ui.sourceFilter = e.target.value;
    renderShell();
  });

  content.querySelectorAll('[data-inline-status]').forEach((sel) => {
    sel.addEventListener('change', (e) => {
      const id = sel.getAttribute('data-inline-status');
      const nextStatus = e.target.value;
      saveEnquiries(readEnquiries().map((item) => (item.id === id ? { ...item, status: nextStatus } : item)));
      renderShell();
      showToast(`Updated to ${nextStatus}`);
    });
  });

  // Settings handlers
  document.getElementById('settings-auth-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const ownerName = document.getElementById('set-owner-name').value.trim();
    const currentPass = document.getElementById('set-current-pass').value;
    const newPass = document.getElementById('set-new-pass').value;
    const err = document.getElementById('settings-auth-err');

    const fail = (msg) => {
      err.textContent = msg;
      err.classList.remove('hidden');
    };

    const ok = await verifyOwnerPasscode(currentPass);
    if (!ok) return fail('Current password is incorrect.');
    if (newPass && newPass.length < 6) return fail('New password must be at least 6 characters.');

    await saveOwnerCredentials(ownerName || 'Owner', newPass || currentPass);
    renderShell();
    showToast('Owner account updated');
  });

  document.getElementById('set-clear-analytics-btn')?.addEventListener('click', () => {
    if (ui.armedAction !== 'clear-analytics') {
      ui.armedAction = 'clear-analytics';
      renderShell();
      return;
    }
    ui.armedAction = null;
    localStorage.removeItem(STORAGE_KEYS.analytics);
    sessionStorage.removeItem(STORAGE_KEYS.sessionVisit);
    renderShell();
    showToast('Traffic analytics cleared');
  });

  document.getElementById('set-clear-all-btn')?.addEventListener('click', () => {
    if (ui.armedAction !== 'clear-all') {
      ui.armedAction = 'clear-all';
      renderShell();
      return;
    }
    ui.armedAction = null;
    localStorage.removeItem(STORAGE_KEYS.analytics);
    localStorage.removeItem(STORAGE_KEYS.enquiries);
    sessionStorage.removeItem(STORAGE_KEYS.sessionVisit);
    renderShell();
    showToast('All local visits and enquiries cleared');
  });
}

function openMobileSidebar() {
  document.getElementById('admin-sidebar')?.classList.remove('-translate-x-full');
  document.getElementById('sidebar-backdrop')?.classList.remove('hidden');
}

function closeMobileSidebar() {
  document.getElementById('admin-sidebar')?.classList.add('-translate-x-full');
  document.getElementById('sidebar-backdrop')?.classList.add('hidden');
}

function openAdminShell() {
  document.getElementById('auth-gate')?.classList.add('hidden');
  document.getElementById('admin-shell')?.classList.remove('hidden');
  renderShell();
}

function signOut() {
  setOwnerSessionActive(false);
  closeEnquiryDrawer();
  closeProductDrawer();
  closeMobileSidebar();
  document.getElementById('admin-shell')?.classList.add('hidden');
  document.getElementById('auth-gate')?.classList.remove('hidden');
  renderAuthGate();
}

function initAdmin() {
  document.getElementById('sidebar-open-btn')?.addEventListener('click', openMobileSidebar);
  document.getElementById('sidebar-close-btn')?.addEventListener('click', closeMobileSidebar);
  document.getElementById('sidebar-backdrop')?.addEventListener('click', closeMobileSidebar);
  document.getElementById('signout-btn')?.addEventListener('click', signOut);
  document.getElementById('topbar-refresh-btn')?.addEventListener('click', () => {
    renderShell();
    showToast('Data refreshed');
  });
  document.getElementById('topbar-print-btn')?.addEventListener('click', () => window.print());
  document.getElementById('topbar-export-btn')?.addEventListener('click', () => {
    if (ui.view === 'inventory') {
      exportInventoryCsv(showToast);
    } else {
      exportCsv();
    }
  });
  document.getElementById('drawer-close-btn')?.addEventListener('click', closeEnquiryDrawer);
  document.getElementById('enquiry-drawer')?.addEventListener('click', (e) => {
    if (e.target.id === 'enquiry-drawer') closeEnquiryDrawer();
  });
  document.getElementById('prod-drawer-close-btn')?.addEventListener('click', closeProductDrawer);
  document.getElementById('product-drawer')?.addEventListener('click', (e) => {
    if (e.target.id === 'product-drawer') closeProductDrawer();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeEnquiryDrawer();
      closeProductDrawer();
      closeMobileSidebar();
    }
  });

  // Live sync across tabs when enquiries, visits, or inventory change
  window.addEventListener('storage', (e) => {
    if (
      isOwnerSessionActive() &&
      (e.key === STORAGE_KEYS.analytics ||
        e.key === STORAGE_KEYS.enquiries ||
        e.key === STORAGE_KEYS.inventory)
    ) {
      renderShell();
    }
  });

  if (readOwnerAuth() && isOwnerSessionActive()) {
    openAdminShell();
  } else {
    renderAuthGate();
  }
}

initAdmin();
