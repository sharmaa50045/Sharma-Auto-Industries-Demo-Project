import {
  CATEGORIES,
  CATEGORY_SHOWCASE,
  MANUFACTURING_STEPS,
  OUTPUT_STAGES,
  SITE_CONFIG,
} from './data.js';
import {
  STORAGE_KEYS,
  getActiveProducts,
  recordEnquiry,
  trackCategoryClick,
  trackPageVisit,
  trackProductView,
  trackWhatsAppClick,
} from './tracking.js';

// Application State
const state = {
  activeCategory: 'All',
  searchQuery: '',
  viewMode: 'grid', // 'grid' | 'table'
  shortlistIds: [],
  lightboxIndex: null,
  activeSection: 'home',
  modalProduct: '',
};

const WA_ICON_SVG = `
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" class="w-4 h-4 shrink-0">
    <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.87 9.87 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm0 18.15h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.23 8.23 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.82 2.42a8.2 8.2 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.23 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.16.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.14.16-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.35-.76-1.85-.2-.48-.4-.42-.56-.43h-.47c-.17 0-.43.06-.66.31-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.57.12.17 1.75 2.67 4.24 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.1-.23-.16-.48-.29Z" />
  </svg>
`;

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildDirectWhatsAppUrl(productName = '') {
  const msg = productName
    ? `Hello Sharma Auto Industries, I would like a quotation for: ${productName}.`
    : 'Hello Sharma Auto Industries, I would like to enquire about your automotive electrical parts.';
  return `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(msg)}`;
}

function getFilteredProducts() {
  const q = state.searchQuery.trim().toLowerCase();
  return getActiveProducts().filter((item) => {
    const matchesCat = state.activeCategory === 'All' || item.category === state.activeCategory;
    if (!matchesCat) return false;
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      item.code.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      (item.specs || []).some((s) => s.value.toLowerCase().includes(q))
    );
  });
}

function buildWhatsAppMessage(data) {
  return [
    'New Enquiry - Sharma Auto Industries',
    `Name: ${data.name.trim()}`,
    `Company: ${data.company.trim() || '-'}`,
    `Mobile: ${data.mobile.trim()}`,
    `City: ${data.city.trim() || '-'}`,
    `Product: ${data.product.trim()}`,
    `Quantity: ${data.quantity.trim()}`,
    `Message: ${data.message.trim() || '-'}`,
  ].join('\n');
}

function validateEnquiry(data) {
  const errors = {};
  if (!data.name.trim()) errors.name = 'Please enter your name.';
  const digits = data.mobile.replace(/\D/g, '');
  if (!data.mobile.trim()) {
    errors.mobile = 'Please enter your mobile number.';
  } else if (digits.length < 10 || digits.length > 15) {
    errors.mobile = 'Enter a valid mobile number (10 to 15 digits).';
  }
  if (!data.product.trim()) errors.product = 'Please specify the product.';
  if (!data.quantity.trim()) errors.quantity = 'Please enter the required quantity.';
  return errors;
}

/* ---------- Header, Footer & Manufacturing Renderers ---------- */
function initDirectWhatsAppLinks() {
  const url = buildDirectWhatsAppUrl();
  document.querySelectorAll('[data-direct-wa]').forEach((el) => {
    el.setAttribute('href', url);
  });
}

function renderHeaderAndFooterCategories() {
  const headerCats = CATEGORIES.filter((c) => c.id !== 'All');

  const desktopBar = document.getElementById('desktop-cat-bar');
  if (desktopBar) {
    desktopBar.innerHTML = headerCats
      .map((cat) => {
        const isActive = state.activeCategory === cat.id && state.activeSection === 'products';
        return `
          <button
            type="button"
            data-select-cat="${escapeHtml(cat.id)}"
            class="text-[13px] font-semibold text-[#001F8B] hover:text-black transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b-2 ${
              isActive ? 'border-[#001F8B]' : 'border-transparent hover:border-[#001F8B]'
            }"
          >${escapeHtml(cat.label)}</button>
        `;
      })
      .join('');
  }

  const mobileGrid = document.getElementById('mobile-cat-grid');
  if (mobileGrid) {
    mobileGrid.innerHTML = headerCats
      .map(
        (cat) => `
          <button
            type="button"
            data-select-cat="${escapeHtml(cat.id)}"
            class="text-left text-xs font-semibold text-[#001F8B] hover:underline py-1 cursor-pointer"
          >${escapeHtml(cat.label)}</button>
        `
      )
      .join('');
  }

  const footerList = document.getElementById('footer-categories-list');
  if (footerList) {
    footerList.innerHTML = headerCats
      .map(
        (cat) => `
          <li>
            <button
              type="button"
              data-select-cat="${escapeHtml(cat.id)}"
              class="hover:text-white transition-colors text-left cursor-pointer"
            >${escapeHtml(cat.label)}</button>
          </li>
        `
      )
      .join('');
  }
}

function renderManufacturing() {
  const stepsContainer = document.getElementById('manufacturing-steps');
  if (stepsContainer) {
    stepsContainer.innerHTML = MANUFACTURING_STEPS.map(
      (step) => `
        <div class="flex flex-col">
          <div class="flex items-center gap-3 mb-3">
            <span class="font-[Saira] text-2xl font-bold text-[#FA9E04] tabular-nums leading-none">${escapeHtml(step.number)}</span>
            <span class="h-[1px] flex-1 bg-white/20" aria-hidden="true"></span>
          </div>
          <h3 class="text-base font-bold !text-white mb-2 leading-snug">${escapeHtml(step.title)}</h3>
          <p class="text-sm text-white/78 leading-relaxed">${escapeHtml(step.detail)}</p>
        </div>
      `
    ).join('');
  }

  const outputContainer = document.getElementById('output-stages-grid');
  if (outputContainer) {
    outputContainer.innerHTML = OUTPUT_STAGES.map(
      (stage) => `
        <figure class="group bg-[#001563] border border-white/15 rounded-xl overflow-hidden transition-transform duration-300 hover:-translate-y-1">
          <div class="aspect-[16/10] w-full overflow-hidden bg-black/20">
            <img
              src="${escapeHtml(stage.image)}"
              alt="${escapeHtml(stage.alt)}"
              loading="lazy"
              decoding="async"
              class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>
          <figcaption class="px-4 py-3 text-sm font-medium text-white/90">${escapeHtml(stage.label)}</figcaption>
        </figure>
      `
    ).join('');
  }
}

/* ---------- Catalogue Showcase & Product List ---------- */
function renderCategoryShowcase() {
  const container = document.getElementById('category-showcase-grid');
  if (!container) return;

  const activeProducts = getActiveProducts();
  container.innerHTML = CATEGORY_SHOWCASE.map((cat, idx) => {
    const isSelected = state.activeCategory === cat.id;
    const count = activeProducts.filter((p) => p.category === cat.id).length;
    const fitClass = cat.imageFit === 'contain' ? 'object-contain p-4' : `object-cover ${cat.imagePosition || 'object-center'}`;

    return `
      <button
        type="button"
        data-showcase-cat="${escapeHtml(cat.id)}"
        style="animation-delay: ${idx * 65}ms"
        class="animate-catalogue-card group relative aspect-[16/11] w-full rounded-2xl overflow-hidden cursor-pointer text-left shadow-md transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl ${
          isSelected ? 'ring-3 ring-[#FA9E04] ring-offset-2' : 'ring-1 ring-slate-200/90'
        } ${cat.imageBg || 'bg-[#F4F6FB]'}"
      >
        <img
          src="${escapeHtml(cat.image)}"
          alt="${escapeHtml(cat.alt)}"
          loading="lazy"
          decoding="async"
          class="w-full h-full transition-transform duration-700 ease-out group-hover:scale-110 contrast-[1.04] saturate-[1.06] ${fitClass}"
        />
        <div aria-hidden="true" class="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-black/10 transition-opacity duration-300 group-hover:from-[#001563]/60"></div>
        <span aria-hidden="true" class="absolute top-3.5 right-3.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#001563]/70 backdrop-blur-sm border border-white/25 text-white text-[11px] font-medium tabular-nums transition-colors duration-200 group-hover:bg-[#FA9E04] group-hover:text-[#001F8B] group-hover:border-[#FA9E04]">
          <span>${count} ${count === 1 ? 'item' : 'items'}</span>
          <span>&rarr;</span>
        </span>
        <div class="absolute inset-x-4 bottom-4 transition-transform duration-300 ease-out group-hover:-translate-y-1">
          <div class="w-full px-5 py-3 rounded-full bg-[#001563]/65 backdrop-blur-md border border-white/28 shadow-lg flex items-center justify-center text-center transition-all duration-300 group-hover:bg-[#001F8B]/85 group-hover:border-[#FA9E04]/85">
            <span class="font-[Saira] font-bold text-[17px] sm:text-[18px] text-white tracking-wide leading-tight">${escapeHtml(cat.title)}</span>
          </div>
        </div>
      </button>
    `;
  }).join('');
}

function renderCategoryTabs() {
  const container = document.getElementById('category-tabs');
  if (!container) return;

  const activeProducts = getActiveProducts();
  container.innerHTML = CATEGORIES.map((cat) => {
    const isActive = state.activeCategory === cat.id;
    const count = cat.id === 'All' ? activeProducts.length : activeProducts.filter((p) => p.category === cat.id).length;
    return `
      <button
        type="button"
        role="tab"
        aria-selected="${isActive}"
        data-tab-cat="${escapeHtml(cat.id)}"
        class="relative px-3.5 sm:px-4 py-3 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer border-b-2 -mb-[1px] min-h-[44px] ${
          isActive
            ? 'border-[#001F8B] text-[#001F8B]'
            : 'border-transparent text-slate-600 hover:text-[#0138A3]'
        }"
      >
        ${escapeHtml(cat.label)}
        <span class="ml-1.5 text-xs tabular-nums ${isActive ? 'text-[#0138A3]' : 'text-slate-400'}">${count}</span>
      </button>
    `;
  }).join('');

  const heading = document.getElementById('active-category-heading');
  if (heading) {
    heading.textContent =
      state.activeCategory === 'All'
        ? 'All Products'
        : (CATEGORIES.find((c) => c.id === state.activeCategory)?.label || state.activeCategory);
  }

  const showAllBtn = document.getElementById('show-all-btn');
  if (showAllBtn) {
    showAllBtn.classList.toggle('hidden', state.activeCategory === 'All');
  }
}

function renderShortlistBar() {
  const bar = document.getElementById('shortlist-bar');
  const summary = document.getElementById('shortlist-summary');
  if (!bar || !summary) return;

  const items = getActiveProducts().filter((p) => state.shortlistIds.includes(p.id));
  if (items.length === 0) {
    bar.classList.add('hidden');
    return;
  }

  bar.classList.remove('hidden');
  summary.innerHTML = `<strong class="tabular-nums">${items.length}</strong> ${items.length === 1 ? 'part' : 'parts'} added for combined enquiry: <span class="text-white/80">${escapeHtml(items.map((i) => i.code).join(', '))}</span>`;
}

function renderProducts() {
  const output = document.getElementById('products-output');
  const countEl = document.getElementById('product-count-text');
  const gridBtn = document.getElementById('view-grid-btn');
  const tableBtn = document.getElementById('view-table-btn');
  if (!output) return;

  const activeProducts = getActiveProducts();
  const filtered = getFilteredProducts();

  if (countEl) {
    countEl.innerHTML = `<strong class="text-[#001F8B]">${filtered.length}</strong> of ${activeProducts.length} items`;
  }

  if (gridBtn && tableBtn) {
    const isGrid = state.viewMode === 'grid';
    gridBtn.setAttribute('aria-pressed', String(isGrid));
    tableBtn.setAttribute('aria-pressed', String(!isGrid));
    gridBtn.className = `inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-[4px] transition-colors cursor-pointer min-h-[34px] ${
      isGrid ? 'bg-[#001F8B] text-white' : 'text-slate-600 hover:text-[#001F8B]'
    }`;
    tableBtn.className = `inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-[4px] transition-colors cursor-pointer min-h-[34px] ${
      !isGrid ? 'bg-[#001F8B] text-white' : 'text-slate-600 hover:text-[#001F8B]'
    }`;
  }

  if (filtered.length === 0) {
    output.innerHTML = `
      <div class="bg-[#F4F6FB] border border-slate-200 rounded-xl p-12 text-center">
        <p class="text-base text-[#1F2937] mb-2">No parts match &ldquo;${escapeHtml(state.searchQuery)}&rdquo;.</p>
        <button type="button" id="reset-filters-btn" class="text-sm font-medium text-[#0138A3] hover:underline cursor-pointer">
          Reset filters
        </button>
      </div>
    `;
    document.getElementById('reset-filters-btn')?.addEventListener('click', () => {
      state.searchQuery = '';
      state.activeCategory = 'All';
      const searchEl = document.getElementById('product-search');
      if (searchEl) searchEl.value = '';
      refreshCatalogue();
    });
    return;
  }

  if (state.viewMode === 'grid') {
    output.innerHTML = `
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
        ${filtered
          .map((product, index) => {
            const isShortlisted = state.shortlistIds.includes(product.id);
            const fitClass =
              product.imageFit === 'contain'
                ? 'object-contain p-3 bg-white'
                : `object-cover ${product.imagePosition || 'object-center'}`;
            const specsHtml = product.specs
              .map(
                (spec) => `
                  <div class="flex items-start justify-between gap-3 py-2">
                    <dt class="text-slate-500 shrink-0">${escapeHtml(spec.label)}</dt>
                    <dd class="text-[#1F2937] font-medium text-right">${escapeHtml(spec.value)}</dd>
                  </div>
                `
              )
              .join('');

            return `
              <article
                style="animation-delay: ${Math.min(index * 55, 330)}ms"
                class="animate-catalogue-card group flex flex-col bg-white rounded-xl border border-slate-200/90 overflow-hidden shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:border-[#0138A3]/40"
              >
                <button
                  type="button"
                  data-inspect-idx="${index}"
                  aria-label="Inspect ${escapeHtml(product.name)} photo"
                  class="relative aspect-[4/3] w-full overflow-hidden border-b border-slate-100 cursor-zoom-in text-left ${product.imageBg || 'bg-[#F4F6FB]'}"
                >
                  <img
                    src="${escapeHtml(product.image)}"
                    alt="${escapeHtml(product.alt)}"
                    loading="lazy"
                    decoding="async"
                    class="w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.05] contrast-[1.03] saturate-[1.05] ${fitClass}"
                  />
                </button>
                <div class="flex flex-col flex-1 p-5 sm:p-6">
                  <div class="flex items-center justify-between gap-2 text-xs mb-1.5">
                    <span class="font-medium text-[#0138A3] truncate">${escapeHtml(product.category)}</span>
                    <span class="text-slate-400 tabular-nums shrink-0">${escapeHtml(product.code)}</span>
                  </div>
                  <h4 class="text-[18px] font-bold text-[#001F8B] leading-snug mb-2">
                    ${escapeHtml(product.name)}
                    ${product.stockStatus === 'Out of Stock' ? '<span class="ml-1.5 align-middle inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-50 text-red-700 border border-red-200">Out of Stock</span>' : ''}
                  </h4>
                  <p class="text-sm text-[#1F2937]/80 leading-relaxed mb-5">${escapeHtml(product.description)}</p>
                  <dl class="mt-auto mb-5 divide-y divide-slate-100 border-t border-slate-200/70 text-xs">${specsHtml}</dl>
                  <div class="no-print flex items-center gap-2">
                    <button
                      type="button"
                      data-enquire-product="${escapeHtml(`${product.name} (${product.code})`)}"
                      class="flex-1 inline-flex items-center justify-center gap-2 bg-white hover:bg-[#001F8B] text-[#0138A3] hover:text-white border border-[#0138A3] hover:border-[#001F8B] font-semibold text-sm px-4 py-2.5 rounded-md transition-colors duration-150 min-h-[42px] whitespace-nowrap cursor-pointer"
                    >
                      ${WA_ICON_SVG}
                      <span>Enquire</span>
                    </button>
                    <button
                      type="button"
                      data-toggle-list="${escapeHtml(product.id)}"
                      aria-pressed="${isShortlisted}"
                      class="inline-flex items-center justify-center gap-1 px-3 py-2.5 rounded-md border text-xs font-medium transition-colors min-h-[42px] whitespace-nowrap shrink-0 cursor-pointer ${
                        isShortlisted
                          ? 'bg-[#001F8B] text-white border-[#001F8B]'
                          : 'bg-[#F4F6FB] text-[#1F2937] border-slate-200 hover:border-[#0138A3] hover:text-[#0138A3]'
                      }"
                    >
                      ${isShortlisted ? 'Added' : '+ List'}
                    </button>
                  </div>
                </div>
              </article>
            `;
          })
          .join('')}
      </div>
    `;
  } else {
    output.innerHTML = `
      <div class="animate-catalogue-card bg-white border border-slate-200 rounded-xl overflow-x-auto shadow-xs">
        <table class="w-full text-left border-collapse min-w-[760px]">
          <thead>
            <tr class="bg-[#001F8B] text-white text-xs font-semibold tracking-wide">
              <th class="py-3.5 px-4 w-20">Photo</th>
              <th class="py-3.5 px-4 w-28">Code</th>
              <th class="py-3.5 px-4">Product &amp; Category</th>
              <th class="py-3.5 px-4">Key Details</th>
              <th class="py-3.5 px-4 text-right w-52 no-print">Action</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200 text-sm">
            ${filtered
              .map((product, index) => {
                const isShortlisted = state.shortlistIds.includes(product.id);
                const detailsText = product.specs.map((s) => `${s.label}: ${s.value}`).join(' · ');
                return `
                  <tr class="hover:bg-[#F4F6FB]/70 transition-colors">
                    <td class="py-3 px-4">
                      <button
                        type="button"
                        data-inspect-idx="${index}"
                        aria-label="Inspect ${escapeHtml(product.name)}"
                        class="w-16 h-12 rounded-md overflow-hidden border border-slate-200 bg-[#F4F6FB] block cursor-zoom-in"
                      >
                        <img
                          src="${escapeHtml(product.image)}"
                          alt="${escapeHtml(product.alt)}"
                          loading="lazy"
                          class="w-full h-full ${product.imageFit === 'contain' ? 'object-contain p-0.5 bg-white' : 'object-cover'}"
                        />
                      </button>
                    </td>
                    <td class="py-3 px-4 text-xs font-semibold text-slate-600 tabular-nums whitespace-nowrap">${escapeHtml(product.code)}</td>
                    <td class="py-3 px-4">
                      <p class="font-bold text-[#001F8B] leading-snug">
                        ${escapeHtml(product.name)}
                        ${product.stockStatus === 'Out of Stock' ? '<span class="ml-1.5 inline-flex px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-red-50 text-red-700 border border-red-200">Out of Stock</span>' : ''}
                      </p>
                      <p class="text-xs text-[#0138A3] mt-0.5">${escapeHtml(product.category)}</p>
                    </td>
                    <td class="py-3 px-4 text-xs text-[#1F2937]/85">${escapeHtml(detailsText)}</td>
                    <td class="py-3 px-4 text-right no-print">
                      <div class="inline-flex items-center justify-end gap-2">
                        <button
                          type="button"
                          data-toggle-list="${escapeHtml(product.id)}"
                          class="px-3 py-1.5 rounded-md border text-xs font-medium cursor-pointer transition-colors ${
                            isShortlisted ? 'bg-[#001F8B] text-white border-[#001F8B]' : 'bg-white text-[#1F2937] border-slate-300 hover:border-[#0138A3]'
                          }"
                        >${isShortlisted ? 'Added' : '+ List'}</button>
                        <button
                          type="button"
                          data-enquire-product="${escapeHtml(`${product.name} (${product.code})`)}"
                          class="inline-flex items-center gap-1.5 bg-white hover:bg-[#001F8B] text-[#0138A3] hover:text-white border border-[#0138A3] px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                        >
                          ${WA_ICON_SVG}
                          <span>Enquire</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                `;
              })
              .join('')}
          </tbody>
        </table>
      </div>
    `;
  }
}

function refreshCatalogue() {
  renderHeaderAndFooterCategories();
  renderCategoryShowcase();
  renderCategoryTabs();
  renderShortlistBar();
  renderProducts();
}

/* ---------- Product Lightbox Modal ---------- */
function openLightbox(index) {
  const filtered = getFilteredProducts();
  const product = filtered[index];
  if (!product) return;

  state.lightboxIndex = index;
  const modal = document.getElementById('product-modal');
  const img = document.getElementById('pm-img');
  const meta = document.getElementById('pm-meta');
  const title = document.getElementById('pm-title');
  const desc = document.getElementById('pm-desc');
  const specs = document.getElementById('pm-specs');
  const counter = document.getElementById('pm-counter');
  const prevBtn = document.getElementById('pm-prev');
  const nextBtn = document.getElementById('pm-next');

  if (img) {
    img.src = product.image;
    img.alt = product.alt;
  }
  if (meta) meta.textContent = `${product.category} · ${product.code}`;
  if (title) title.textContent = product.name;
  if (desc) desc.textContent = product.description;
  if (specs) {
    specs.innerHTML = product.specs
      .map(
        (s) => `
          <div class="flex items-start justify-between gap-4 py-2.5">
            <dt class="text-slate-500 shrink-0">${escapeHtml(s.label)}</dt>
            <dd class="text-[#1F2937] font-medium text-right">${escapeHtml(s.value)}</dd>
          </div>
        `
      )
      .join('');
  }
  if (counter) counter.textContent = `${index + 1} / ${filtered.length}`;
  if (prevBtn) prevBtn.classList.toggle('hidden', filtered.length <= 1);
  if (nextBtn) nextBtn.classList.toggle('hidden', filtered.length <= 1);
  if (counter) counter.classList.toggle('hidden', filtered.length <= 1);

  if (modal) modal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
  trackProductView(`${product.name} (${product.code})`);
}

function closeLightbox() {
  state.lightboxIndex = null;
  document.getElementById('product-modal')?.classList.add('hidden');
  if (document.getElementById('enquiry-modal')?.classList.contains('hidden')) {
    document.body.style.overflow = '';
  }
}

/* ---------- Reusable WhatsApp Enquiry Form Builder ---------- */
function mountEnquiryForm(containerId, idPrefix, initialProduct = '') {
  const container = document.getElementById(containerId);
  if (!container) return;

  const datalistOptions = [
    ...getActiveProducts().map((p) => `<option value="${escapeHtml(p.name)}"></option>`),
    '<option value="Custom Automotive Electrical Assembly"></option>',
  ].join('');

  const inputCls =
    'w-full px-3.5 py-2.5 text-base sm:text-sm text-[#1F2937] bg-white border border-slate-300 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-[#0138A3] focus:border-[#0138A3] min-h-[44px]';

  container.innerHTML = `
    <form id="${idPrefix}-form" novalidate class="space-y-4">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label for="${idPrefix}-name" class="block text-sm font-medium text-[#1F2937] mb-1.5">Name <span class="text-red-700" aria-hidden="true">*</span></label>
          <input id="${idPrefix}-name" type="text" required autocomplete="name" placeholder="Your full name" class="${inputCls}" />
          <p id="${idPrefix}-name-err" class="hidden mt-1 text-xs font-medium text-red-700"></p>
        </div>
        <div>
          <label for="${idPrefix}-company" class="block text-sm font-medium text-[#1F2937] mb-1.5">Company</label>
          <input id="${idPrefix}-company" type="text" autocomplete="organization" placeholder="Business / Firm name" class="${inputCls}" />
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label for="${idPrefix}-mobile" class="block text-sm font-medium text-[#1F2937] mb-1.5">Mobile <span class="text-red-700" aria-hidden="true">*</span></label>
          <input id="${idPrefix}-mobile" type="tel" required autocomplete="tel" placeholder="10-digit mobile number" class="${inputCls}" />
          <p id="${idPrefix}-mobile-err" class="hidden mt-1 text-xs font-medium text-red-700"></p>
        </div>
        <div>
          <label for="${idPrefix}-city" class="block text-sm font-medium text-[#1F2937] mb-1.5">City</label>
          <input id="${idPrefix}-city" type="text" autocomplete="address-level2" placeholder="City / State" class="${inputCls}" />
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label for="${idPrefix}-product" class="block text-sm font-medium text-[#1F2937] mb-1.5">Product <span class="text-red-700" aria-hidden="true">*</span></label>
          <input id="${idPrefix}-product" list="${idPrefix}-product-list" type="text" required value="${escapeHtml(initialProduct)}" placeholder="Select or type product name" class="${inputCls}" />
          <datalist id="${idPrefix}-product-list">${datalistOptions}</datalist>
          <p id="${idPrefix}-product-err" class="hidden mt-1 text-xs font-medium text-red-700"></p>
        </div>
        <div>
          <label for="${idPrefix}-quantity" class="block text-sm font-medium text-[#1F2937] mb-1.5">Quantity <span class="text-red-700" aria-hidden="true">*</span></label>
          <input id="${idPrefix}-quantity" type="text" required placeholder="e.g. 500 pcs / sets" class="${inputCls}" />
          <p id="${idPrefix}-quantity-err" class="hidden mt-1 text-xs font-medium text-red-700"></p>
        </div>
      </div>

      <div>
        <label for="${idPrefix}-message" class="block text-sm font-medium text-[#1F2937] mb-1.5">Message</label>
        <textarea id="${idPrefix}-message" rows="3" placeholder="Optional details: wire gauge, length, sample requirement, or delivery location" class="w-full px-3.5 py-2.5 text-base sm:text-sm text-[#1F2937] bg-white border border-slate-300 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-[#0138A3] focus:border-[#0138A3] resize-y"></textarea>
      </div>

      <button type="submit" class="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#FA9E04] hover:bg-[#e28d00] text-[#001F8B] font-semibold text-base px-6 py-3.5 rounded-md transition-colors duration-150 min-h-[48px] cursor-pointer">
        ${WA_ICON_SVG}
        <span>Prepare WhatsApp Enquiry</span>
      </button>
    </form>

    <div id="${idPrefix}-preview" class="hidden bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
      <h3 class="text-lg font-bold text-[#001F8B] mb-2">Your WhatsApp Enquiry Is Ready</h3>
      <p class="text-sm text-[#1F2937]/85 mb-4">
        Review your message below and click the button to open WhatsApp and send it to Sharma Auto Industries.
      </p>
      <pre id="${idPrefix}-preview-text" class="whitespace-pre-wrap break-words font-sans text-sm bg-[#F4F6FB] border border-slate-200 rounded-md p-4 text-[#1F2937] mb-5 leading-relaxed"></pre>
      <div class="flex flex-col sm:flex-row gap-3">
        <a id="${idPrefix}-wa-send" href="#" target="_blank" rel="noopener noreferrer" class="flex-1 inline-flex items-center justify-center gap-2 bg-[#FA9E04] hover:bg-[#e28d00] text-[#001F8B] font-semibold text-sm px-5 py-3.5 rounded-md transition-colors min-h-[46px]">
          ${WA_ICON_SVG}
          <span>Open WhatsApp &amp; Send</span>
        </a>
        <button id="${idPrefix}-copy-btn" type="button" class="inline-flex items-center justify-center gap-2 bg-white hover:bg-slate-50 text-[#0138A3] border border-slate-300 font-medium text-sm px-4 py-3 rounded-md transition-colors min-h-[46px] cursor-pointer">
          Copy Message
        </button>
        <button id="${idPrefix}-edit-btn" type="button" class="inline-flex items-center justify-center text-sm font-medium text-[#1F2937] hover:text-[#0138A3] px-3 py-3 rounded-md cursor-pointer min-h-[46px]">
          Edit
        </button>
      </div>
    </div>
  `;

  const form = document.getElementById(`${idPrefix}-form`);
  const preview = document.getElementById(`${idPrefix}-preview`);
  const previewText = document.getElementById(`${idPrefix}-preview-text`);
  const waSend = document.getElementById(`${idPrefix}-wa-send`);
  const copyBtn = document.getElementById(`${idPrefix}-copy-btn`);
  const editBtn = document.getElementById(`${idPrefix}-edit-btn`);

  let lastMsg = '';

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = {
      name: document.getElementById(`${idPrefix}-name`).value,
      company: document.getElementById(`${idPrefix}-company`).value,
      mobile: document.getElementById(`${idPrefix}-mobile`).value,
      city: document.getElementById(`${idPrefix}-city`).value,
      product: document.getElementById(`${idPrefix}-product`).value,
      quantity: document.getElementById(`${idPrefix}-quantity`).value,
      message: document.getElementById(`${idPrefix}-message`).value,
    };

    const errors = validateEnquiry(data);
    ['name', 'mobile', 'product', 'quantity'].forEach((field) => {
      const input = document.getElementById(`${idPrefix}-${field}`);
      const errEl = document.getElementById(`${idPrefix}-${field}-err`);
      if (errors[field]) {
        errEl.textContent = errors[field];
        errEl.classList.remove('hidden');
        input.classList.add('border-red-600');
        input.classList.remove('border-slate-300');
      } else {
        errEl.classList.add('hidden');
        input.classList.remove('border-red-600');
        input.classList.add('border-slate-300');
      }
    });

    if (Object.keys(errors).length > 0) return;

    recordEnquiry(data, idPrefix === 'modal' ? 'Product Enquiry Modal' : 'Contact Form');

    lastMsg = buildWhatsAppMessage(data);
    const waUrl = `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(lastMsg)}`;
    previewText.textContent = lastMsg;
    waSend.setAttribute('href', waUrl);
    copyBtn.textContent = 'Copy Message';
    form.classList.add('hidden');
    preview.classList.remove('hidden');
  });

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(lastMsg);
      copyBtn.textContent = 'Copied!';
      setTimeout(() => {
        copyBtn.textContent = 'Copy Message';
      }, 2200);
    } catch {
      copyBtn.textContent = 'Select & Copy Above';
    }
  });

  editBtn?.addEventListener('click', () => {
    preview.classList.add('hidden');
    form.classList.remove('hidden');
  });
}

/* ---------- Enquiry Modal Controls ---------- */
function openEnquiryModal(productName = '') {
  state.modalProduct = productName;
  const contactProd = document.getElementById('contact-product');
  if (contactProd && productName) contactProd.value = productName;

  const sub = document.getElementById('em-subtitle');
  if (sub) {
    sub.textContent = productName
      ? `Enquiring about: ${productName}`
      : 'Fill in your requirement to generate a direct WhatsApp message.';
  }

  mountEnquiryForm('modal-form-mount', 'modal', productName);
  document.getElementById('enquiry-modal')?.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function closeEnquiryModal() {
  document.getElementById('enquiry-modal')?.classList.add('hidden');
  if (document.getElementById('product-modal')?.classList.contains('hidden')) {
    document.body.style.overflow = '';
  }
}

/* ---------- Category Selection & Smooth Scroll ---------- */
function selectCategoryAndScroll(catId, targetId = 'products') {
  state.activeCategory = catId;
  trackCategoryClick(catId);
  refreshCatalogue();
  closeMobileDrawer();
  document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ---------- Mobile Drawer ---------- */
function closeMobileDrawer() {
  const drawer = document.getElementById('mobile-nav-drawer');
  const toggle = document.getElementById('mobile-menu-toggle');
  const openIcon = document.getElementById('icon-menu-open');
  const closeIcon = document.getElementById('icon-menu-close');
  drawer?.classList.add('hidden');
  toggle?.setAttribute('aria-expanded', 'false');
  openIcon?.classList.remove('hidden');
  closeIcon?.classList.add('hidden');
}

function initMobileDrawer() {
  const toggle = document.getElementById('mobile-menu-toggle');
  const drawer = document.getElementById('mobile-nav-drawer');
  const openIcon = document.getElementById('icon-menu-open');
  const closeIcon = document.getElementById('icon-menu-close');

  toggle?.addEventListener('click', () => {
    const isHidden = drawer.classList.contains('hidden');
    drawer.classList.toggle('hidden', !isHidden);
    toggle.setAttribute('aria-expanded', String(isHidden));
    openIcon.classList.toggle('hidden', isHidden);
    closeIcon.classList.toggle('hidden', !isHidden);
  });

  drawer?.querySelectorAll('a[data-mobile-nav]').forEach((link) => {
    link.addEventListener('click', closeMobileDrawer);
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth >= 1024) closeMobileDrawer();
  });
}

/* ---------- Scroll Spy & Reveal Observer ---------- */
function initScrollFeatures() {
  const header = document.getElementById('site-header');
  window.addEventListener(
    'scroll',
    () => {
      header?.classList.toggle('shadow-md', window.scrollY > 16);
    },
    { passive: true }
  );

  // Active nav link highlight
  const ids = ['home', 'products', 'manufacturing', 'about', 'contact'];
  const spyObserver = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      if (visible[0]?.target?.id) {
        state.activeSection = visible[0].target.id;
        document.querySelectorAll('[data-nav-link]').forEach((link) => {
          link.classList.toggle('nav-link-active', link.getAttribute('data-nav-link') === state.activeSection);
        });
        renderHeaderAndFooterCategories();
      }
    },
    { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.25, 0.5] }
  );
  ids.forEach((id) => {
    const el = document.getElementById(id);
    if (el) spyObserver.observe(el);
  });

  // Scroll-reveal observer
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
  );
  document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));
}

/* ---------- Hero Video Playback Control ---------- */
function initHeroVideo() {
  const video = document.getElementById('hero-video');
  const toggleBtn = document.getElementById('hero-video-toggle');
  const pauseIcon = document.getElementById('hero-icon-pause');
  const playIcon = document.getElementById('hero-icon-play');
  const label = document.getElementById('hero-video-label');
  if (!video || !toggleBtn) return;

  const setPausedUI = (paused) => {
    pauseIcon.classList.toggle('hidden', paused);
    playIcon.classList.toggle('hidden', !paused);
    label.textContent = paused ? 'Play' : 'Pause';
    toggleBtn.setAttribute('aria-label', paused ? 'Play hero video' : 'Pause hero video');
  };

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    video.pause();
    setPausedUI(true);
  }

  toggleBtn.addEventListener('click', () => {
    if (video.paused) {
      video.play().catch(() => {});
      setPausedUI(false);
    } else {
      video.pause();
      setPausedUI(true);
    }
  });
}

/* ---------- Event Delegation & Boot ---------- */
function bindEvents() {
  document.addEventListener('click', (e) => {
    const target = e.target;
    if (!(target instanceof Element)) return;

    if (target.closest('a[data-direct-wa], a[id$="-wa-send"]')) {
      trackWhatsAppClick();
    }

    const selectCatBtn = target.closest('[data-select-cat]');
    if (selectCatBtn) {
      selectCategoryAndScroll(selectCatBtn.getAttribute('data-select-cat'), 'products');
      return;
    }

    const showcaseBtn = target.closest('[data-showcase-cat]');
    if (showcaseBtn) {
      selectCategoryAndScroll(showcaseBtn.getAttribute('data-showcase-cat'), 'catalogue-list-anchor');
      return;
    }

    const tabBtn = target.closest('[data-tab-cat]');
    if (tabBtn) {
      const catId = tabBtn.getAttribute('data-tab-cat');
      state.activeCategory = catId;
      trackCategoryClick(catId);
      refreshCatalogue();
      return;
    }

    const inspectBtn = target.closest('[data-inspect-idx]');
    if (inspectBtn) {
      openLightbox(Number(inspectBtn.getAttribute('data-inspect-idx')));
      return;
    }

    const enquireBtn = target.closest('[data-enquire-product]');
    if (enquireBtn) {
      openEnquiryModal(enquireBtn.getAttribute('data-enquire-product') || '');
      return;
    }

    const toggleListBtn = target.closest('[data-toggle-list]');
    if (toggleListBtn) {
      const id = toggleListBtn.getAttribute('data-toggle-list');
      if (state.shortlistIds.includes(id)) {
        state.shortlistIds = state.shortlistIds.filter((item) => item !== id);
      } else {
        state.shortlistIds = [...state.shortlistIds, id];
      }
      renderShortlistBar();
      renderProducts();
    }
  });

  document.getElementById('hero-quote-btn')?.addEventListener('click', () => openEnquiryModal(''));
  document.getElementById('custom-quote-btn')?.addEventListener('click', () =>
    openEnquiryModal('Custom Automotive Electrical Assembly')
  );
  document.getElementById('print-catalogue-btn')?.addEventListener('click', () => window.print());

  document.getElementById('show-all-btn')?.addEventListener('click', () => {
    state.activeCategory = 'All';
    refreshCatalogue();
  });

  document.getElementById('product-search')?.addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    renderProducts();
  });

  document.getElementById('view-grid-btn')?.addEventListener('click', () => {
    state.viewMode = 'grid';
    renderProducts();
  });
  document.getElementById('view-table-btn')?.addEventListener('click', () => {
    state.viewMode = 'table';
    renderProducts();
  });

  document.getElementById('shortlist-clear-btn')?.addEventListener('click', () => {
    state.shortlistIds = [];
    renderShortlistBar();
    renderProducts();
  });

  document.getElementById('shortlist-enquire-btn')?.addEventListener('click', () => {
    const summary = getActiveProducts()
      .filter((p) => state.shortlistIds.includes(p.id))
      .map((i) => `${i.name} (${i.code})`)
      .join(', ');
    openEnquiryModal(summary);
  });

  // Lightbox controls
  document.getElementById('pm-close')?.addEventListener('click', closeLightbox);
  document.getElementById('product-modal')?.addEventListener('click', (e) => {
    if (e.target.id === 'product-modal') closeLightbox();
  });
  document.getElementById('pm-prev')?.addEventListener('click', () => {
    const filtered = getFilteredProducts();
    if (state.lightboxIndex === null || filtered.length <= 1) return;
    openLightbox((state.lightboxIndex - 1 + filtered.length) % filtered.length);
  });
  document.getElementById('pm-next')?.addEventListener('click', () => {
    const filtered = getFilteredProducts();
    if (state.lightboxIndex === null || filtered.length <= 1) return;
    openLightbox((state.lightboxIndex + 1) % filtered.length);
  });
  document.getElementById('pm-enquire-btn')?.addEventListener('click', () => {
    const filtered = getFilteredProducts();
    const product = state.lightboxIndex !== null ? filtered[state.lightboxIndex] : null;
    closeLightbox();
    if (product) openEnquiryModal(`${product.name} (${product.code})`);
  });

  // Enquiry modal controls
  document.getElementById('em-close')?.addEventListener('click', closeEnquiryModal);
  document.getElementById('enquiry-modal')?.addEventListener('click', (e) => {
    if (e.target.id === 'enquiry-modal') closeEnquiryModal();
  });

  // Global keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'a') {
      e.preventDefault();
      window.location.href = '/dashboard/';
      return;
    }
    if (e.key === 'Escape') {
      closeLightbox();
      closeEnquiryModal();
      closeMobileDrawer();
    }
    if (state.lightboxIndex !== null) {
      const filtered = getFilteredProducts();
      if (e.key === 'ArrowRight' && filtered.length > 1) {
        openLightbox((state.lightboxIndex + 1) % filtered.length);
      }
      if (e.key === 'ArrowLeft' && filtered.length > 1) {
        openLightbox((state.lightboxIndex - 1 + filtered.length) % filtered.length);
      }
    }
  });
}

function handlePrivateAdminRoute() {
  const hash = window.location.hash.toLowerCase();
  if (hash === '#dashboard' || hash === '#admin' || hash === '#owner') {
    window.location.replace('/dashboard/');
    return true;
  }
  return false;
}

// Boot application
function init() {
  if (handlePrivateAdminRoute()) return;

  window.addEventListener('hashchange', handlePrivateAdminRoute);

  // Sync live product catalogue edits made by the owner in /dashboard across open tabs
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEYS.inventory) {
      const validIds = new Set(getActiveProducts().map((p) => p.id));
      state.shortlistIds = state.shortlistIds.filter((id) => validIds.has(id));
      refreshCatalogue();
      if (state.lightboxIndex !== null && state.lightboxIndex >= getFilteredProducts().length) {
        closeLightbox();
      }
    }
  });

  const yearEl = document.getElementById('footer-year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  trackPageVisit();
  initDirectWhatsAppLinks();
  renderManufacturing();
  refreshCatalogue();
  mountEnquiryForm('contact-form-mount', 'contact', '');
  initMobileDrawer();
  initHeroVideo();
  initScrollFeatures();
  bindEvents();
}

init();
