// Owner Portal — Products & Inventory Manager UI (Pure Vanilla JavaScript)
import { CATEGORIES, CATEGORY_SHOWCASE } from './data.js';
import {
  STOCK_STATUS_OPTIONS,
  adjustProductStock,
  compressImageFile,
  deleteInventoryProduct,
  escapeHtml,
  getTodayKey,
  readInventoryProducts,
  resetInventoryToDefaults,
  toggleProductVisibility,
  upsertInventoryProduct,
} from './tracking.js';

const invState = {
  search: '',
  category: 'All',
  status: 'All',
  armedDeleteId: null,
  armedReset: false,
  drawerProduct: null,
};

const QUICK_GALLERY = CATEGORY_SHOWCASE.map((c) => ({
  label: c.title,
  src: c.image,
}));

function stockBadgeClasses(status) {
  switch (status) {
    case 'In Stock':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    case 'Low Stock':
      return 'bg-[#FA9E04]/20 text-[#001F8B] border-[#FA9E04]';
    case 'Out of Stock':
      return 'bg-red-50 text-red-700 border-red-200';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
}

export function exportInventoryCsv(showToast) {
  const list = readInventoryProducts();
  const headers = [
    'Code',
    'Name',
    'Category',
    'Stock Qty',
    'Unit',
    'Min Alert',
    'Status',
    'Visible On Site',
    'Description',
    'Specs',
  ];
  const rows = list.map((p) =>
    [
      p.code,
      p.name,
      p.category,
      p.stockQty === null ? '' : p.stockQty,
      p.unit,
      p.minStock,
      p.stockStatus,
      p.visible === false ? 'Hidden' : 'Visible',
      p.description,
      (p.specs || []).map((s) => `${s.label}: ${s.value}`).join(' | '),
    ]
      .map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`)
      .join(',')
  );
  const blob = new Blob([[headers.join(','), ...rows].join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `sharma-auto-inventory-${getTodayKey()}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  if (showToast) showToast(`Exported ${list.length} inventory items to CSV`);
}

function getFilteredInventory() {
  const q = invState.search.trim().toLowerCase();
  return readInventoryProducts().filter((p) => {
    if (invState.category !== 'All' && p.category !== invState.category) return false;
    if (invState.status === 'Hidden') {
      if (p.visible !== false) return false;
    } else if (invState.status !== 'All' && p.stockStatus !== invState.status) {
      return false;
    }
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.code.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      (p.specs || []).some((s) => s.label.toLowerCase().includes(q) || s.value.toLowerCase().includes(q))
    );
  });
}

export function renderInventoryView(container, callbacks) {
  const { onChange, showToast } = callbacks;
  const all = readInventoryProducts();
  const filtered = getFilteredInventory();

  const totalCount = all.length;
  const inStockCount = all.filter((p) => p.stockStatus === 'In Stock').length;
  const lowStockCount = all.filter((p) => p.stockStatus === 'Low Stock').length;
  const outStockCount = all.filter((p) => p.stockStatus === 'Out of Stock').length;
  const hiddenCount = all.filter((p) => p.visible === false).length;

  const productCats = CATEGORIES.filter((c) => c.id !== 'All');
  const categoryOptions = ['<option value="All">All Categories</option>']
    .concat(
      productCats.map(
        (c) => `<option value="${escapeHtml(c.id)}" ${invState.category === c.id ? 'selected' : ''}>${escapeHtml(c.label)}</option>`
      )
    )
    .join('');

  const statusChips = [
    { id: 'All', label: 'All', count: totalCount },
    { id: 'In Stock', label: 'In Stock', count: inStockCount },
    { id: 'Low Stock', label: 'Low Stock', count: lowStockCount },
    { id: 'Out of Stock', label: 'Out of Stock', count: outStockCount },
    { id: 'Hidden', label: 'Hidden', count: hiddenCount },
  ]
    .map(
      (chip) => `
      <button
        type="button"
        data-inv-status="${chip.id}"
        class="px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
          invState.status === chip.id
            ? 'bg-[#001F8B] text-white border-[#001F8B]'
            : 'bg-white text-slate-700 border-slate-200 hover:border-[#0138A3]'
        }"
      >${chip.label} <span class="tabular-nums opacity-75">(${chip.count})</span></button>
    `
    )
    .join('');

  const rowsHtml = filtered
    .map((p) => {
      const isHidden = p.visible === false;
      const isDeleteArmed = invState.armedDeleteId === p.id;
      const qtyDisplay = p.stockQty === null ? '' : p.stockQty;
      return `
        <tr class="hover:bg-[#F4F6FB]/70 align-middle transition-colors ${isHidden ? 'opacity-65' : ''}">
          <td class="py-3 px-4">
            <div class="flex items-center gap-3 min-w-[230px]">
              <div class="w-14 h-11 rounded-md overflow-hidden border border-slate-200 bg-[#F4F6FB] shrink-0">
                <img
                  src="${escapeHtml(p.image)}"
                  alt="${escapeHtml(p.alt)}"
                  class="w-full h-full ${p.imageFit === 'contain' ? 'object-contain p-0.5 bg-white' : 'object-cover'}"
                />
              </div>
              <div class="min-w-0">
                <p class="text-sm font-bold text-[#001F8B] leading-snug truncate max-w-[220px]" title="${escapeHtml(p.name)}">${escapeHtml(p.name)}</p>
                <p class="text-[11px] text-slate-500 mt-0.5 truncate">
                  <span class="font-mono font-semibold text-slate-600">${escapeHtml(p.code)}</span>
                  &middot; ${escapeHtml(p.category)}
                </p>
              </div>
            </div>
          </td>
          <td class="py-3 px-4 whitespace-nowrap">
            <div class="inline-flex items-center rounded-lg border border-slate-300 bg-white overflow-hidden">
              <button
                type="button"
                data-stock-step="-1"
                data-prod-id="${escapeHtml(p.id)}"
                aria-label="Decrease stock for ${escapeHtml(p.name)}"
                class="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-[#F4F6FB] hover:text-[#001F8B] font-bold cursor-pointer"
              >&minus;</button>
              <input
                type="number"
                min="0"
                step="1"
                value="${qtyDisplay}"
                placeholder="—"
                data-stock-input="${escapeHtml(p.id)}"
                aria-label="Stock quantity for ${escapeHtml(p.name)}"
                class="w-14 h-8 text-center text-xs font-bold text-[#001F8B] tabular-nums border-x border-slate-200 focus:outline-none focus:bg-[#F4F6FB]"
              />
              <button
                type="button"
                data-stock-step="1"
                data-prod-id="${escapeHtml(p.id)}"
                aria-label="Increase stock for ${escapeHtml(p.name)}"
                class="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-[#F4F6FB] hover:text-[#001F8B] font-bold cursor-pointer"
              >+</button>
            </div>
            <span class="ml-1.5 text-[11px] text-slate-500">${escapeHtml(p.unit)}</span>
          </td>
          <td class="py-3 px-4 whitespace-nowrap">
            <span class="inline-flex px-2.5 py-1 rounded-full text-[11px] font-bold border ${stockBadgeClasses(p.stockStatus)}">
              ${escapeHtml(p.stockStatus)}
            </span>
          </td>
          <td class="py-3 px-4 whitespace-nowrap">
            <button
              type="button"
              data-toggle-vis="${escapeHtml(p.id)}"
              class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer transition-colors ${
                isHidden
                  ? 'bg-slate-100 text-slate-600 border-slate-300 hover:border-[#001F8B]'
                  : 'bg-blue-50 text-[#0138A3] border-blue-200 hover:bg-blue-100'
              }"
            >
              <span class="w-1.5 h-1.5 rounded-full ${isHidden ? 'bg-slate-400' : 'bg-[#0138A3]'}"></span>
              <span>${isHidden ? 'Hidden' : 'Live'}</span>
            </button>
          </td>
          <td class="py-3 px-4 text-right whitespace-nowrap">
            <div class="inline-flex items-center gap-2">
              <button
                type="button"
                data-edit-prod="${escapeHtml(p.id)}"
                class="px-2.5 py-1.5 rounded-md border border-slate-200 bg-white hover:border-[#0138A3] text-[#001F8B] text-xs font-semibold cursor-pointer"
              >Edit</button>
              <button
                type="button"
                data-del-prod="${escapeHtml(p.id)}"
                class="px-2.5 py-1.5 rounded-md border text-xs font-semibold cursor-pointer transition-colors ${
                  isDeleteArmed
                    ? 'bg-red-700 text-white border-red-700'
                    : 'bg-white text-slate-600 border-slate-200 hover:text-red-700 hover:border-red-300'
                }"
              >${isDeleteArmed ? 'Confirm' : 'Remove'}</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join('');

  container.innerHTML = `
    <div class="no-print mb-6 bg-white border border-slate-200 border-l-4 border-l-[#0138A3] rounded-lg px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-700 shadow-xs">
      <p>
        <strong class="text-[#001F8B]">Live catalogue sync:</strong> Any product you add, edit, hide, or remove here updates the public website immediately in this browser.
      </p>
      <a href="/#products" target="_blank" rel="noopener noreferrer" class="text-[#0138A3] hover:text-[#001F8B] font-semibold whitespace-nowrap self-start sm:self-auto">
        Preview live catalogue &rarr;
      </a>
    </div>

    <!-- Inventory KPI Strip -->
    <div class="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
      <div class="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
        <p class="text-xs font-semibold text-slate-500">Total Products</p>
        <p class="mt-2 text-2xl sm:text-3xl font-bold font-[Saira] text-[#001F8B] tabular-nums leading-none">${totalCount}</p>
        <p class="mt-1 text-[11px] text-slate-500">In catalogue</p>
      </div>
      <div class="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
        <p class="text-xs font-semibold text-slate-500">In Stock</p>
        <p class="mt-2 text-2xl sm:text-3xl font-bold font-[Saira] text-emerald-700 tabular-nums leading-none">${inStockCount}</p>
        <p class="mt-1 text-[11px] text-slate-500">Ready for orders</p>
      </div>
      <div class="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
        <p class="text-xs font-semibold text-slate-500">Low Stock</p>
        <p class="mt-2 text-2xl sm:text-3xl font-bold font-[Saira] text-[#001F8B] tabular-nums leading-none">${lowStockCount}</p>
        <p class="mt-1 text-[11px] text-slate-500">At or below alert</p>
      </div>
      <div class="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
        <p class="text-xs font-semibold text-slate-500">Out of Stock</p>
        <p class="mt-2 text-2xl sm:text-3xl font-bold font-[Saira] text-red-700 tabular-nums leading-none">${outStockCount}</p>
        <p class="mt-1 text-[11px] text-slate-500">Needs restock</p>
      </div>
      <div class="bg-white border border-slate-200 rounded-xl p-4 shadow-xs col-span-2 lg:col-span-1">
        <p class="text-xs font-semibold text-slate-500">Hidden</p>
        <p class="mt-2 text-2xl sm:text-3xl font-bold font-[Saira] text-slate-700 tabular-nums leading-none">${hiddenCount}</p>
        <p class="mt-1 text-[11px] text-slate-500">Not shown on site</p>
      </div>
    </div>

    <!-- Main Inventory Table Card -->
    <div class="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
      <div class="p-4 sm:p-5 border-b border-slate-200 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-2">${statusChips}</div>
          <div class="flex items-center gap-2">
            <button
              type="button"
              id="inv-reset-defaults-btn"
              class="px-3 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                invState.armedReset
                  ? 'bg-red-700 text-white border-red-700'
                  : 'bg-white text-slate-600 border-slate-300 hover:text-red-700 hover:border-red-300'
              }"
            >${invState.armedReset ? 'Confirm Reset Catalogue' : 'Reset Defaults'}</button>
            <button
              type="button"
              id="inv-add-product-btn"
              class="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#FA9E04] hover:bg-[#e28d00] text-[#001F8B] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              <span class="text-sm leading-none">+</span>
              <span>Add Product</span>
            </button>
          </div>
        </div>

        <div class="flex flex-col sm:flex-row gap-3">
          <div class="relative flex-1 max-w-md">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"><circle cx="11" cy="11" r="7"/><path stroke-linecap="round" d="m20 20-3.5-3.5"/></svg>
            <input
              id="inv-search-input"
              type="search"
              value="${escapeHtml(invState.search)}"
              placeholder="Search product name, SKU code, or spec..."
              class="w-full pl-9 pr-3 py-2 text-sm bg-[#F4F6FB] border border-slate-300 rounded-lg focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#0138A3]"
            />
          </div>
          <select
            id="inv-category-filter"
            aria-label="Filter inventory by category"
            class="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0138A3] sm:w-60"
          >${categoryOptions}</select>
        </div>
      </div>

      ${
        filtered.length === 0
          ? `<div class="p-12 text-center">
              <p class="text-sm font-bold text-[#001F8B] mb-1">No products found</p>
              <p class="text-xs text-slate-500 mb-4">Try clearing your filters or add a new product to your catalogue.</p>
              <button type="button" id="inv-empty-add-btn" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#001F8B] text-white text-xs font-semibold cursor-pointer">+ Add Product</button>
            </div>`
          : `<div class="overflow-x-auto">
              <table class="w-full text-left border-collapse min-w-[820px]">
                <thead>
                  <tr class="bg-[#001F8B] text-white text-xs font-semibold">
                    <th class="py-3 px-4">Product &amp; SKU</th>
                    <th class="py-3 px-4">Stock Qty</th>
                    <th class="py-3 px-4">Status</th>
                    <th class="py-3 px-4">Website</th>
                    <th class="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-200">${rowsHtml}</tbody>
              </table>
            </div>`
      }
    </div>
  `;

  // Bind inventory view events
  const openAdd = () => openProductDrawer(null, callbacks);
  document.getElementById('inv-add-product-btn')?.addEventListener('click', openAdd);
  document.getElementById('inv-empty-add-btn')?.addEventListener('click', openAdd);

  document.getElementById('inv-reset-defaults-btn')?.addEventListener('click', () => {
    if (!invState.armedReset) {
      invState.armedReset = true;
      renderInventoryView(container, callbacks);
      setTimeout(() => {
        if (invState.armedReset) {
          invState.armedReset = false;
          if (document.getElementById('inv-reset-defaults-btn')) {
            renderInventoryView(container, callbacks);
          }
        }
      }, 4500);
      return;
    }
    invState.armedReset = false;
    resetInventoryToDefaults();
    onChange();
    showToast('Catalogue restored to default products');
  });

  const searchEl = document.getElementById('inv-search-input');
  searchEl?.addEventListener('input', (e) => {
    invState.search = e.target.value;
    const pos = e.target.selectionStart;
    renderInventoryView(container, callbacks);
    const next = document.getElementById('inv-search-input');
    if (next) {
      next.focus();
      if (pos !== null) next.setSelectionRange(pos, pos);
    }
  });

  document.getElementById('inv-category-filter')?.addEventListener('change', (e) => {
    invState.category = e.target.value;
    renderInventoryView(container, callbacks);
  });

  container.querySelectorAll('[data-inv-status]').forEach((btn) => {
    btn.addEventListener('click', () => {
      invState.status = btn.getAttribute('data-inv-status') || 'All';
      renderInventoryView(container, callbacks);
    });
  });

  container.querySelectorAll('[data-stock-step]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-prod-id');
      const delta = Number(btn.getAttribute('data-stock-step'));
      const res = adjustProductStock(id, delta, false);
      if (res.ok) {
        onChange();
        showToast(`Stock updated: ${res.product.stockQty} ${res.product.unit} (${res.product.stockStatus})`);
      }
    });
  });

  container.querySelectorAll('[data-stock-input]').forEach((input) => {
    input.addEventListener('change', (e) => {
      const id = input.getAttribute('data-stock-input');
      const val = e.target.value.trim();
      const res = adjustProductStock(id, val === '' ? null : Number(val), true);
      if (res.ok) {
        onChange();
        showToast(val === '' ? 'Stock quantity cleared' : `Stock set to ${res.product.stockQty} ${res.product.unit}`);
      }
    });
  });

  container.querySelectorAll('[data-toggle-vis]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-toggle-vis');
      const res = toggleProductVisibility(id);
      if (res.ok) {
        onChange();
        showToast(res.product.visible ? 'Product is now Live on website' : 'Product hidden from website');
      }
    });
  });

  container.querySelectorAll('[data-edit-prod]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-edit-prod');
      const prod = readInventoryProducts().find((p) => p.id === id);
      if (prod) openProductDrawer(prod, callbacks);
    });
  });

  container.querySelectorAll('[data-del-prod]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-del-prod');
      if (invState.armedDeleteId !== id) {
        invState.armedDeleteId = id;
        renderInventoryView(container, callbacks);
        setTimeout(() => {
          if (invState.armedDeleteId === id) {
            invState.armedDeleteId = null;
            if (document.getElementById('inv-add-product-btn')) {
              renderInventoryView(container, callbacks);
            }
          }
        }, 4000);
        return;
      }
      invState.armedDeleteId = null;
      deleteInventoryProduct(id);
      onChange();
      showToast('Product removed from catalogue');
    });
  });
}

/* ---------- Add / Edit Product Slide-Over Drawer ---------- */
export function closeProductDrawer() {
  invState.drawerProduct = null;
  document.getElementById('product-drawer')?.classList.add('hidden');
}

export function openProductDrawer(existingProduct, callbacks) {
  const { onChange, showToast } = callbacks;
  const drawer = document.getElementById('product-drawer');
  const titleEl = document.getElementById('prod-drawer-title');
  const subEl = document.getElementById('prod-drawer-sub');
  const body = document.getElementById('prod-drawer-body');
  if (!drawer || !body) return;

  const isEdit = Boolean(existingProduct);
  const prod = existingProduct || {
    id: `prod-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
    code: '',
    name: '',
    category: 'Wiring Harnesses',
    description: '',
    image: QUICK_GALLERY[0].src,
    imageFit: 'cover',
    imageBg: 'bg-[#F4F6FB]',
    stockQty: '',
    minStock: 10,
    unit: 'pcs',
    stockStatus: 'In Stock',
    visible: true,
    specs: [
      { label: 'Finish / Spec', value: '' },
      { label: 'MOQ / Packing', value: '' },
    ],
  };

  invState.drawerProduct = prod;
  let workingImage = prod.image;
  let workingFit = prod.imageFit || 'cover';
  let workingSpecs = Array.isArray(prod.specs) && prod.specs.length ? prod.specs.map((s) => ({ ...s })) : [{ label: '', value: '' }];

  if (subEl) subEl.textContent = isEdit ? `Editing ${prod.code}` : 'New Catalogue Item';
  if (titleEl) titleEl.textContent = isEdit ? 'Edit Product' : 'Add New Product';

  const catOptions = CATEGORIES.filter((c) => c.id !== 'All')
    .map(
      (c) => `<option value="${escapeHtml(c.id)}" ${prod.category === c.id ? 'selected' : ''}>${escapeHtml(c.label)}</option>`
    )
    .join('');

  const statusOptions = STOCK_STATUS_OPTIONS.map(
    (s) => `<option value="${s}" ${prod.stockStatus === s ? 'selected' : ''}>${s}</option>`
  ).join('');

  const galleryBtns = QUICK_GALLERY.map(
    (g) => `
      <button
        type="button"
        data-pick-img="${escapeHtml(g.src)}"
        title="Use ${escapeHtml(g.label)} photo"
        class="w-11 h-11 rounded-md overflow-hidden border border-slate-200 hover:border-[#001F8B] bg-[#F4F6FB] shrink-0 cursor-pointer"
      >
        <img src="${escapeHtml(g.src)}" alt="${escapeHtml(g.label)}" class="w-full h-full object-cover" />
      </button>
    `
  ).join('');

  const inputCls =
    'w-full px-3.5 py-2.5 text-sm text-[#1F2937] bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0138A3] focus:border-[#0138A3]';

  body.innerHTML = `
    <form id="product-editor-form" class="space-y-5" novalidate>
      <!-- Photo Upload & Preview -->
      <div class="bg-[#F4F6FB] border border-slate-200 rounded-xl p-4 space-y-3">
        <div class="flex items-start gap-4">
          <div class="w-28 h-24 rounded-lg overflow-hidden border border-slate-300 bg-white shrink-0">
            <img id="pe-img-preview" src="${escapeHtml(workingImage)}" alt="Product preview" class="w-full h-full ${workingFit === 'contain' ? 'object-contain p-1' : 'object-cover'}" />
          </div>
          <div class="flex-1 min-w-0 space-y-2">
            <label class="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-[#001F8B] hover:bg-[#0138A3] text-white text-xs font-semibold cursor-pointer">
              <span>Upload Photo</span>
              <input id="pe-img-file" type="file" accept="image/*" class="sr-only" />
            </label>
            <div class="flex items-center gap-2 text-xs">
              <label class="text-slate-600 font-medium">Fit:</label>
              <select id="pe-img-fit" class="px-2 py-1 text-xs bg-white border border-slate-300 rounded-md">
                <option value="cover" ${workingFit === 'cover' ? 'selected' : ''}>Fill (Cover)</option>
                <option value="contain" ${workingFit === 'contain' ? 'selected' : ''}>Full Item (Contain)</option>
              </select>
            </div>
            <p class="text-[11px] text-slate-500">Upload JPG/PNG (auto-compressed) or pick an existing photo below.</p>
          </div>
        </div>

        <div>
          <label for="pe-img-url" class="block text-[11px] font-semibold text-slate-600 mb-1">Or Image URL / Path</label>
          <input id="pe-img-url" type="text" value="${escapeHtml(workingImage.startsWith('data:') ? '' : workingImage)}" placeholder="/assets/... or https://..." class="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0138A3]" />
        </div>

        <div>
          <p class="text-[11px] font-semibold text-slate-500 mb-1.5">Quick Pick from Catalogue Photos</p>
          <div class="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">${galleryBtns}</div>
        </div>
      </div>

      <!-- Core Details -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div class="sm:col-span-2">
          <label for="pe-name" class="block text-xs font-semibold text-[#1F2937] mb-1">Product Name <span class="text-red-700">*</span></label>
          <input id="pe-name" type="text" required value="${escapeHtml(prod.name)}" placeholder="e.g. Waterproof 4-Pin Wiring Harness" class="${inputCls}" />
        </div>
        <div>
          <label for="pe-code" class="block text-xs font-semibold text-[#1F2937] mb-1">SKU / Code <span class="text-red-700">*</span></label>
          <input id="pe-code" type="text" required value="${escapeHtml(prod.code)}" placeholder="e.g. SAI-WH-05" class="${inputCls} font-mono uppercase" />
        </div>
        <div>
          <label for="pe-category" class="block text-xs font-semibold text-[#1F2937] mb-1">Category <span class="text-red-700">*</span></label>
          <select id="pe-category" class="${inputCls}">${catOptions}</select>
        </div>
      </div>

      <div>
        <label for="pe-desc" class="block text-xs font-semibold text-[#1F2937] mb-1">Description <span class="text-red-700">*</span></label>
        <textarea id="pe-desc" rows="3" required placeholder="Short B2B summary describing material, finish, and application..." class="${inputCls} resize-y">${escapeHtml(prod.description)}</textarea>
      </div>

      <!-- Inventory Controls -->
      <div class="bg-[#F4F6FB] border border-slate-200 rounded-xl p-4 space-y-4">
        <p class="text-xs font-bold uppercase tracking-wider text-[#001F8B]">Stock &amp; Visibility</p>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label for="pe-stock-qty" class="block text-[11px] font-semibold text-slate-600 mb-1">Stock Qty</label>
            <input id="pe-stock-qty" type="number" min="0" step="1" value="${prod.stockQty === null || prod.stockQty === '' ? '' : prod.stockQty}" placeholder="Optional" class="${inputCls} px-2.5 py-2 text-xs tabular-nums" />
          </div>
          <div>
            <label for="pe-min-stock" class="block text-[11px] font-semibold text-slate-600 mb-1">Low Alert At</label>
            <input id="pe-min-stock" type="number" min="0" step="1" value="${prod.minStock ?? 10}" class="${inputCls} px-2.5 py-2 text-xs tabular-nums" />
          </div>
          <div>
            <label for="pe-unit" class="block text-[11px] font-semibold text-slate-600 mb-1">Unit</label>
            <input id="pe-unit" type="text" value="${escapeHtml(prod.unit || 'pcs')}" placeholder="pcs / sets" class="${inputCls} px-2.5 py-2 text-xs" />
          </div>
          <div>
            <label for="pe-status" class="block text-[11px] font-semibold text-slate-600 mb-1">Status</label>
            <select id="pe-status" class="${inputCls} px-2 py-2 text-xs">${statusOptions}</select>
          </div>
        </div>
        <p class="text-[11px] text-slate-500">When Stock Qty is entered, status updates automatically (0 = Out of Stock, &le; Low Alert = Low Stock).</p>

        <label class="inline-flex items-center gap-2.5 text-sm font-medium text-[#1F2937] cursor-pointer">
          <input id="pe-visible" type="checkbox" ${prod.visible !== false ? 'checked' : ''} class="w-4 h-4 accent-[#001F8B] rounded" />
          <span>Show this product on the public website</span>
        </label>
      </div>

      <!-- Dynamic Specifications -->
      <div class="space-y-2.5">
        <div class="flex items-center justify-between gap-2">
          <p class="text-xs font-bold uppercase tracking-wider text-[#001F8B]">Specifications</p>
          <button type="button" id="pe-add-spec-btn" class="text-xs font-semibold text-[#0138A3] hover:text-[#001F8B] cursor-pointer">+ Add Row</button>
        </div>
        <div id="pe-specs-list" class="space-y-2"></div>
      </div>

      <p id="pe-error" class="hidden text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2"></p>

      <div class="sticky bottom-0 bg-white pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
        <button type="button" id="pe-cancel-btn" class="px-4 py-2.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">Cancel</button>
        <button type="submit" class="px-6 py-2.5 rounded-lg bg-[#FA9E04] hover:bg-[#e28d00] text-[#001F8B] text-xs font-bold cursor-pointer">
          ${isEdit ? 'Save Changes' : 'Add to Catalogue'}
        </button>
      </div>
    </form>
  `;

  const previewImg = document.getElementById('pe-img-preview');
  const fitSelect = document.getElementById('pe-img-fit');
  const urlInput = document.getElementById('pe-img-url');
  const errEl = document.getElementById('pe-error');

  const syncPreview = () => {
    if (!previewImg) return;
    previewImg.src = workingImage;
    previewImg.className = `w-full h-full ${workingFit === 'contain' ? 'object-contain p-1' : 'object-cover'}`;
  };

  const renderSpecRows = () => {
    const specsWrap = document.getElementById('pe-specs-list');
    if (!specsWrap) return;
    specsWrap.innerHTML = workingSpecs
      .map(
        (s, idx) => `
        <div class="flex items-center gap-2">
          <input type="text" data-spec-label="${idx}" value="${escapeHtml(s.label)}" placeholder="Label (e.g. Finish)" class="w-[42%] px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0138A3]" />
          <input type="text" data-spec-value="${idx}" value="${escapeHtml(s.value)}" placeholder="Value (e.g. Black sleeve)" class="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0138A3]" />
          <button type="button" data-remove-spec="${idx}" aria-label="Remove spec row" class="w-8 h-8 rounded-md text-slate-400 hover:text-red-700 hover:bg-red-50 flex items-center justify-center cursor-pointer shrink-0">&times;</button>
        </div>
      `
      )
      .join('');

    specsWrap.querySelectorAll('[data-spec-label]').forEach((el) => {
      el.addEventListener('input', (e) => {
        workingSpecs[Number(el.getAttribute('data-spec-label'))].label = e.target.value;
      });
    });
    specsWrap.querySelectorAll('[data-spec-value]').forEach((el) => {
      el.addEventListener('input', (e) => {
        workingSpecs[Number(el.getAttribute('data-spec-value'))].value = e.target.value;
      });
    });
    specsWrap.querySelectorAll('[data-remove-spec]').forEach((btn) => {
      btn.addEventListener('click', () => {
        workingSpecs.splice(Number(btn.getAttribute('data-remove-spec')), 1);
        if (workingSpecs.length === 0) workingSpecs.push({ label: '', value: '' });
        renderSpecRows();
      });
    });
  };

  renderSpecRows();
  drawer.classList.remove('hidden');

  document.getElementById('pe-add-spec-btn')?.addEventListener('click', () => {
    workingSpecs.push({ label: '', value: '' });
    renderSpecRows();
  });

  fitSelect?.addEventListener('change', (e) => {
    workingFit = e.target.value;
    syncPreview();
  });

  urlInput?.addEventListener('input', (e) => {
    const val = e.target.value.trim();
    if (val) {
      workingImage = val;
      syncPreview();
    }
  });

  body.querySelectorAll('[data-pick-img]').forEach((btn) => {
    btn.addEventListener('click', () => {
      workingImage = btn.getAttribute('data-pick-img');
      if (urlInput) urlInput.value = workingImage;
      syncPreview();
    });
  });

  document.getElementById('pe-img-file')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file);
      workingImage = dataUrl;
      if (urlInput) urlInput.value = '';
      syncPreview();
      errEl.classList.add('hidden');
      showToast('Photo uploaded and ready');
    } catch (err) {
      errEl.textContent = err.message || 'Could not load image.';
      errEl.classList.remove('hidden');
    }
  });

  document.getElementById('pe-cancel-btn')?.addEventListener('click', closeProductDrawer);

  document.getElementById('product-editor-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('pe-name').value.trim();
    const code = document.getElementById('pe-code').value.trim().toUpperCase();
    const category = document.getElementById('pe-category').value;
    const description = document.getElementById('pe-desc').value.trim();
    const qtyRaw = document.getElementById('pe-stock-qty').value.trim();
    const minRaw = document.getElementById('pe-min-stock').value.trim();
    const unit = document.getElementById('pe-unit').value.trim() || 'pcs';
    const stockStatus = document.getElementById('pe-status').value;
    const visible = document.getElementById('pe-visible').checked;

    const fail = (msg) => {
      errEl.textContent = msg;
      errEl.classList.remove('hidden');
    };

    if (!name) return fail('Please enter a product name.');
    if (!code) return fail('Please enter a SKU / product code.');
    if (!description) return fail('Please enter a short product description.');

    const res = upsertInventoryProduct({
      id: prod.id,
      name,
      code,
      category,
      description,
      image: workingImage,
      imageFit: workingFit,
      imageBg: workingFit === 'contain' ? 'bg-[#E5E7EB]/45' : 'bg-[#F4F6FB]',
      imagePosition: prod.imagePosition || '',
      alt: name,
      specs: workingSpecs,
      stockQty: qtyRaw === '' ? null : Number(qtyRaw),
      minStock: minRaw === '' ? 10 : Number(minRaw),
      unit,
      stockStatus,
      visible,
    });

    if (!res.ok) return fail(res.error || 'Could not save product.');

    closeProductDrawer();
    onChange();
    showToast(isEdit ? `Updated ${name}` : `Added ${name} to catalogue`);
  });
}
