/**
 * RIUMA STOCK — STOK BARANG SUPER SEDERHANA UNTUK UMKM
 * Core Application Logic, State Management & Scanner Controller
 */

// ================= CONSTANTS & STORAGE KEYS =================
const STORAGE_KEY_PRODUCTS = 'riuma_stock_products_v1';
const STORAGE_KEY_MOVEMENTS = 'riuma_stock_movements_v1';
const STORAGE_KEY_SETTINGS = 'riuma_stock_settings_v1';

// Initial Default UMKM Sample Data
const DEFAULT_PRODUCTS = [
  {
    id: 'prod_1',
    barcode: '8992753000101',
    name: 'Aqua 600ml',
    category: 'Minuman',
    unit: 'botol',
    stock: 118,
    minimum_stock: 12,
    created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'prod_2',
    barcode: '8991001100202',
    name: 'Teh Botol Sosro 250ml',
    category: 'Minuman',
    unit: 'botol',
    stock: 3,
    minimum_stock: 10,
    created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'prod_3',
    barcode: '8998866200303',
    name: 'Indomie Goreng Original',
    category: 'Makanan',
    unit: 'bungkus',
    stock: 48,
    minimum_stock: 20,
    created_at: new Date(Date.now() - 86400000 * 4).toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'prod_4',
    barcode: '8995544100404',
    name: 'Roti Coklat Sari Roti',
    category: 'Snack & Roti',
    unit: 'pcs',
    stock: 2,
    minimum_stock: 5,
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'prod_5',
    barcode: '8997788100505',
    name: 'Beras Setra Ramos 5kg',
    category: 'Sembako',
    unit: 'karung',
    stock: 15,
    minimum_stock: 5,
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'prod_6',
    barcode: '8993322100606',
    name: 'Minyak Goreng Sania 2L',
    category: 'Sembako',
    unit: 'pouch',
    stock: 4,
    minimum_stock: 8,
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    updated_at: new Date().toISOString()
  }
];

const DEFAULT_MOVEMENTS = [
  {
    id: 'mov_1',
    product_id: 'prod_1',
    product_name: 'Aqua 600ml',
    type: 'IN',
    quantity: 50,
    stock_before: 100,
    stock_after: 150,
    note: 'Pembelian supplier grosir',
    created_at: new Date(Date.now() - 3600000 * 3).toISOString()
  },
  {
    id: 'mov_2',
    product_id: 'prod_1',
    product_name: 'Aqua 600ml',
    type: 'OUT',
    quantity: 32,
    stock_before: 150,
    stock_after: 118,
    note: 'Terjual di toko',
    created_at: new Date(Date.now() - 3600000 * 1.5).toISOString()
  },
  {
    id: 'mov_3',
    product_id: 'prod_2',
    product_name: 'Teh Botol Sosro 250ml',
    type: 'OUT',
    quantity: 7,
    stock_before: 10,
    stock_after: 3,
    note: 'Terjual ke langganan',
    created_at: new Date(Date.now() - 3600000 * 1).toISOString()
  },
  {
    id: 'mov_4',
    product_id: 'prod_4',
    product_name: 'Roti Coklat Sari Roti',
    type: 'OUT',
    quantity: 8,
    stock_before: 10,
    stock_after: 2,
    note: 'Terjual',
    created_at: new Date(Date.now() - 3600000 * 0.5).toISOString()
  }
];

// ================= APPLICATION STATE =================
class AppState {
  constructor() {
    this.products = [];
    this.movements = [];
    this.settings = {
      sound: true
    };
    this.activeScanProduct = null;
    this.scanMode = 'IN'; // 'IN' or 'OUT'
    this.html5QrCode = null;
    this.isCameraRunning = false;
  }

  init() {
    this.loadSettings();
    this.loadData();
  }

  loadData() {
    try {
      const storedProducts = localStorage.getItem(STORAGE_KEY_PRODUCTS);
      const storedMovements = localStorage.getItem(STORAGE_KEY_MOVEMENTS);

      if (storedProducts) {
        this.products = JSON.parse(storedProducts);
      } else {
        this.products = [...DEFAULT_PRODUCTS];
        this.saveProducts();
      }

      if (storedMovements) {
        this.movements = JSON.parse(storedMovements);
      } else {
        this.movements = [...DEFAULT_MOVEMENTS];
        this.saveMovements();
      }
    } catch (e) {
      console.error('Error loading data from localStorage', e);
      this.products = [...DEFAULT_PRODUCTS];
      this.movements = [...DEFAULT_MOVEMENTS];
    }
  }

  loadSettings() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_SETTINGS);
      if (stored) {
        this.settings = Object.assign(this.settings, JSON.parse(stored));
      }
    } catch (e) {
      console.error('Error loading settings', e);
    }
  }

  saveProducts() {
    localStorage.setItem(STORAGE_KEY_PRODUCTS, JSON.stringify(this.products));
  }

  saveMovements() {
    localStorage.setItem(STORAGE_KEY_MOVEMENTS, JSON.stringify(this.movements));
  }

  saveSettings() {
    localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(this.settings));
  }

  getProductById(id) {
    return this.products.find(p => p.id === id);
  }

  getProductByBarcode(barcode) {
    if (!barcode) return null;
    const clean = barcode.trim().toLowerCase();
    return this.products.find(p => p.barcode && p.barcode.trim().toLowerCase() === clean);
  }

  addStockMovement(productId, type, qty, note = '') {
    const product = this.getProductById(productId);
    if (!product) return { success: false, message: 'Produk tidak ditemukan' };

    qty = parseInt(qty, 10);
    if (isNaN(qty) || qty <= 0) {
      return { success: false, message: 'Jumlah mutasi harus lebih besar dari 0' };
    }

    const stockBefore = product.stock;
    let stockAfter = stockBefore;

    if (type === 'IN') {
      stockAfter = stockBefore + qty;
    } else if (type === 'OUT') {
      if (qty > stockBefore) {
        return { 
          success: false, 
          message: `Stok tidak cukup! Stok saat ini ${stockBefore} ${product.unit}, diminta keluar ${qty} ${product.unit}` 
        };
      }
      stockAfter = stockBefore - qty;
    } else if (type === 'ADJUSTMENT' || type === 'INITIAL') {
      stockAfter = qty;
    }

    // Update Product Stock
    product.stock = stockAfter;
    product.updated_at = new Date().toISOString();
    this.saveProducts();

    // Create Movement Record
    const movement = {
      id: 'mov_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
      product_id: product.id,
      product_name: product.name,
      type: type,
      quantity: qty,
      stock_before: stockBefore,
      stock_after: stockAfter,
      note: note || (type === 'IN' ? 'Stok masuk' : type === 'OUT' ? 'Stok keluar' : 'Penyesuaian stok'),
      created_at: new Date().toISOString()
    };

    this.movements.unshift(movement);
    this.saveMovements();

    return { 
      success: true, 
      product, 
      movement,
      message: `Berhasil mencatat stok ${type === 'IN' ? 'masuk' : 'keluar'} sebanyak ${qty} ${product.unit}`
    };
  }

  saveProduct(data) {
    const isEdit = !!data.id;
    let product;

    if (isEdit) {
      product = this.getProductById(data.id);
      if (!product) return { success: false, message: 'Produk tidak ditemukan' };

      // Update fields
      product.name = data.name.trim();
      product.barcode = data.barcode ? data.barcode.trim() : '';
      product.category = data.category ? data.category.trim() : 'Umum';
      product.unit = data.unit ? data.unit.trim() : 'pcs';
      product.minimum_stock = parseInt(data.minimum_stock, 10) || 0;
      product.updated_at = new Date().toISOString();
    } else {
      // Check duplicate barcode
      if (data.barcode && this.getProductByBarcode(data.barcode)) {
        return { success: false, message: 'Barcode ini sudah digunakan oleh produk lain!' };
      }

      const initialStock = parseInt(data.initial_stock, 10) || 0;
      product = {
        id: 'prod_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
        barcode: data.barcode ? data.barcode.trim() : '',
        name: data.name.trim(),
        category: data.category ? data.category.trim() : 'Umum',
        unit: data.unit ? data.unit.trim() : 'pcs',
        stock: initialStock,
        minimum_stock: parseInt(data.minimum_stock, 10) || 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      this.products.push(product);

      // Record initial stock movement if > 0
      if (initialStock > 0) {
        const movement = {
          id: 'mov_' + Date.now(),
          product_id: product.id,
          product_name: product.name,
          type: 'INITIAL',
          quantity: initialStock,
          stock_before: 0,
          stock_after: initialStock,
          note: 'Stok awal pendaftaran produk',
          created_at: new Date().toISOString()
        };
        this.movements.unshift(movement);
        this.saveMovements();
      }
    }

    this.saveProducts();
    return { success: true, product };
  }

  deleteProduct(id) {
    const index = this.products.findIndex(p => p.id === id);
    if (index === -1) return false;
    this.products.splice(index, 1);
    this.saveProducts();
    return true;
  }

  resetAllData() {
    this.products = [];
    this.movements = [];
    this.saveProducts();
    this.saveMovements();
  }

  loadSampleData() {
    this.products = JSON.parse(JSON.stringify(DEFAULT_PRODUCTS));
    this.movements = JSON.parse(JSON.stringify(DEFAULT_MOVEMENTS));
    this.saveProducts();
    this.saveMovements();
  }
}

// Global App State Instance
const app = new AppState();

// ================= SOUND & AUDIO EFFECTS =================
class SoundEffects {
  static playBeep(type = 'success') {
    if (!app.settings.sound) return;

    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === 'scan') {
        // High pleasant cashier barcode chirp
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1760, ctx.currentTime); // A6
        osc.frequency.setValueAtTime(2637, ctx.currentTime + 0.08); // E7
        gain.gain.setValueAtTime(0.18, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.18);
      } else if (type === 'success') {
        // Double bell chime
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
        osc.frequency.setValueAtTime(880, ctx.currentTime + 0.1); // A5
        gain.gain.setValueAtTime(0.2, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.3);
      } else if (type === 'error') {
        // Low double buzz
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(220, ctx.currentTime);
        gain.gain.setValueAtTime(0.2, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.25);
      }
    } catch (e) {
      console.warn('Audio feedback not available', e);
    }
  }
}

// ================= TOAST NOTIFICATION =================
function showToast(message, type = 'success', duration = 3500) {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;

  let icon = 'ph-check-circle';
  if (type === 'error') icon = 'ph-x-circle';
  if (type === 'warning') icon = 'ph-warning-circle';

  toast.innerHTML = `
    <i class="ph-bold ${icon}"></i>
    <span>${message}</span>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    toast.style.transition = 'all 0.25s ease';
    setTimeout(() => toast.remove(), 250);
  }, duration);
}

// ================= DATE & TIME FORMATTERS =================
function formatDateIndo(dateStr) {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const day = d.getDate();
  const month = months[d.getMonth()];
  const year = d.getFullYear();
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  return `${day} ${month} ${year}, ${hours}:${minutes}`;
}

function isToday(dateStr) {
  if (!dateStr) return false;
  const d = new Date(dateStr);
  const now = new Date();
  return d.getDate() === now.getDate() &&
         d.getMonth() === now.getMonth() &&
         d.getFullYear() === now.getFullYear();
}

// ================= DOM CONTROLLERS =================

// 1. Navigation & Routing
function initNavigation() {
  const navItems = document.querySelectorAll('.sidebar-nav .nav-item, .sidebar-footer .nav-item');
  const pageSections = document.querySelectorAll('.page-section');
  const pageHeading = document.getElementById('currentPageHeading');
  const pageSubheading = document.getElementById('currentPageSubheading');
  
  const pageTitles = {
    'dashboard': { title: 'Dashboard Stok', subtitle: 'Ringkasan stok barang Anda hari ini' },
    'produk': { title: 'Katalog Produk', subtitle: 'Daftar semua barang dagangan dan batas minimum stok' },
    'stok-masuk': { title: 'Catat Stok Masuk', subtitle: 'Tambah stok barang dari pembelian atau supplier' },
    'stok-keluar': { title: 'Catat Stok Keluar', subtitle: 'Kurangi stok barang terjual atau terpakai' },
    'riwayat': { title: 'Riwayat Mutasi Stok', subtitle: 'Catatan jejak masuk dan keluar seluruh produk' },
    'pengaturan': { title: 'Pengaturan & Cadangan Data', subtitle: 'Kelola preferensi dan backup data lokal' }
  };

  function switchPage(pageId) {
    if (!pageTitles[pageId]) pageId = 'dashboard';

    // Update Nav Link Active States
    navItems.forEach(item => {
      if (item.dataset.page === pageId) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });

    // Update Visible Section
    pageSections.forEach(sec => {
      if (sec.id === `page-${pageId}`) {
        sec.classList.add('active');
      } else {
        sec.classList.remove('active');
      }
    });

    // Update Headings
    if (pageTitles[pageId]) {
      pageHeading.textContent = pageTitles[pageId].title;
      pageSubheading.textContent = pageTitles[pageId].subtitle;
    }

    // Refresh Page-specific data
    if (pageId === 'dashboard') renderDashboard();
    if (pageId === 'produk') renderProductsTable();
    if (pageId === 'stok-masuk') populateProductDropdowns('stokMasukProductSelect');
    if (pageId === 'stok-keluar') populateProductDropdowns('stokKeluarProductSelect');
    if (pageId === 'riwayat') renderHistoryTable();

    // Close mobile sidebar if open
    closeMobileSidebar();
  }

  // Hash change listener
  window.addEventListener('hashchange', () => {
    const hash = window.location.hash.replace('#', '') || 'dashboard';
    switchPage(hash);
  });

  // Direct nav click
  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const pageId = item.dataset.page;
      window.location.hash = pageId;
    });
  });

  // Shortcut links on dashboard
  document.querySelectorAll('.nav-shortcut').forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      const target = el.dataset.target;
      window.location.hash = target;
    });
  });

  // Card Stok Menipis shortcut
  const cardStokMenipis = document.getElementById('cardStokMenipis');
  if (cardStokMenipis) {
    cardStokMenipis.addEventListener('click', () => {
      window.location.hash = 'produk';
      const toggle = document.getElementById('filterLowStockOnly');
      if (toggle) {
        toggle.checked = true;
        renderProductsTable();
      }
    });
  }

  // Initial Route
  const initialHash = window.location.hash.replace('#', '') || 'dashboard';
  switchPage(initialHash);
}

// Mobile Sidebar
function initMobileSidebar() {
  const sidebar = document.getElementById('sidebar');
  const backdrop = document.getElementById('sidebarBackdrop');
  const openBtn = document.getElementById('openSidebarBtn');
  const closeBtn = document.getElementById('closeSidebarBtn');

  if (openBtn) {
    openBtn.addEventListener('click', () => {
      sidebar.classList.add('open');
      backdrop.classList.add('active');
    });
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', closeMobileSidebar);
  }

  if (backdrop) {
    backdrop.addEventListener('click', closeMobileSidebar);
  }
}

function closeMobileSidebar() {
  const sidebar = document.getElementById('sidebar');
  const backdrop = document.getElementById('sidebarBackdrop');
  if (sidebar) sidebar.classList.remove('open');
  if (backdrop) backdrop.classList.remove('active');
}

// 2. Dashboard Render
function renderDashboard() {
  const totalProducts = app.products.length;
  const lowStockProducts = app.products.filter(p => p.stock <= p.minimum_stock);

  // Calculate today's Stock In and Stock Out
  let inToday = 0;
  let outToday = 0;

  app.movements.forEach(m => {
    if (isToday(m.created_at)) {
      if (m.type === 'IN') inToday += m.quantity;
      if (m.type === 'OUT') outToday += m.quantity;
    }
  });

  // Update Stats Cards
  document.getElementById('statTotalProducts').textContent = totalProducts;
  document.getElementById('statLowStockCount').textContent = lowStockProducts.length;
  document.getElementById('statStockInToday').textContent = `+${inToday}`;
  document.getElementById('statStockOutToday').textContent = `-${outToday}`;
  document.getElementById('badgeLowStockCount').textContent = `${lowStockProducts.length} Item`;
  document.getElementById('navProductCount').textContent = totalProducts;

  // Render Low Stock List
  const lowStockList = document.getElementById('dashboardLowStockList');
  if (lowStockProducts.length === 0) {
    lowStockList.innerHTML = `
      <div class="empty-state">
        <i class="ph-duotone ph-check-circle empty-state-icon text-emerald"></i>
        <h4>Semua Stok Aman</h4>
        <p>Tidak ada produk yang berada di bawah batas minimum stok saat ini.</p>
      </div>
    `;
  } else {
    lowStockList.innerHTML = lowStockProducts.map(p => `
      <div class="low-stock-item">
        <div class="item-left">
          <div class="item-warning-icon">
            <i class="ph-bold ph-warning"></i>
          </div>
          <div>
            <div class="item-name">${escapeHtml(p.name)}</div>
            <div class="item-meta">${escapeHtml(p.category || 'Umum')} • Min: ${p.minimum_stock} ${escapeHtml(p.unit)}</div>
          </div>
        </div>
        <div class="item-right">
          <div class="stock-pill-critical">
            <span class="stock-now">${p.stock} <span style="font-size:0.8rem">${escapeHtml(p.unit)}</span></span>
            <span class="stock-min-hint">Sisa Menipis</span>
          </div>
          <button class="btn btn-sm btn-emerald quick-restock-btn" data-id="${p.id}" title="Tambah Stok">
            <i class="ph-bold ph-plus"></i> Tambah
          </button>
        </div>
      </div>
    `).join('');

    // Attach quick restock listeners
    lowStockList.querySelectorAll('.quick-restock-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        openStokMasukForProduct(id);
      });
    });
  }

  // Render Recent Activity Timeline
  const recentList = document.getElementById('dashboardRecentList');
  const recentMovements = app.movements.slice(0, 7);

  if (recentMovements.length === 0) {
    recentList.innerHTML = `
      <div class="empty-state">
        <i class="ph-duotone ph-clock-counter-clockwise empty-state-icon"></i>
        <h4>Belum Ada Aktivitas</h4>
        <p>Mutasi stok masuk dan keluar akan tercatat otomatis di sini.</p>
      </div>
    `;
  } else {
    recentList.innerHTML = recentMovements.map(m => {
      const isEnter = m.type === 'IN' || m.type === 'INITIAL';
      const badgeClass = isEnter ? 'badge-in' : 'badge-out';
      const sign = isEnter ? '+' : '-';
      const icon = isEnter ? 'ph-arrow-down-left' : 'ph-arrow-up-right';
      const colorClass = isEnter ? 'text-emerald' : 'text-rose';

      return `
        <div class="timeline-item">
          <div class="timeline-badge ${badgeClass}">
            <i class="ph-bold ${icon}"></i>
          </div>
          <div class="timeline-content">
            <div class="timeline-header">
              <span class="timeline-prod">${escapeHtml(m.product_name)}</span>
              <span class="timeline-qty ${colorClass}">${sign}${m.quantity}</span>
            </div>
            <div class="timeline-details">
              ${escapeHtml(m.note || '-')} • (${m.stock_before} → <strong>${m.stock_after}</strong>)
            </div>
            <div class="timeline-time">${formatDateIndo(m.created_at)}</div>
          </div>
        </div>
      `;
    }).join('');
  }
}

// 3. Products Table & Filter
function renderProductsTable() {
  const tbody = document.getElementById('productsTableBody');
  const searchInput = document.getElementById('productSearchInput');
  const categoryFilter = document.getElementById('productCategoryFilter');
  const lowStockOnlyToggle = document.getElementById('filterLowStockOnly');
  const summaryText = document.getElementById('productSummaryText');

  // Populate categories in filter select
  const currentCategory = categoryFilter.value;
  const categories = [...new Set(app.products.map(p => p.category || 'Umum'))].filter(Boolean);
  categoryFilter.innerHTML = '<option value="ALL">Semua Kategori</option>' + 
    categories.map(c => `<option value="${escapeHtml(c)}" ${c === currentCategory ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('');

  const query = (searchInput.value || '').trim().toLowerCase();
  const selectedCat = categoryFilter.value;
  const isLowStockOnly = lowStockOnlyToggle.checked;

  let filtered = app.products.filter(p => {
    // Search
    const matchName = p.name.toLowerCase().includes(query);
    const matchBarcode = p.barcode && p.barcode.toLowerCase().includes(query);
    const matchCategory = p.category && p.category.toLowerCase().includes(query);
    if (query && !matchName && !matchBarcode && !matchCategory) return false;

    // Category
    if (selectedCat !== 'ALL' && (p.category || 'Umum') !== selectedCat) return false;

    // Low stock
    if (isLowStockOnly && p.stock > p.minimum_stock) return false;

    return true;
  });

  summaryText.textContent = `Menampilkan ${filtered.length} dari ${app.products.length} produk`;

  if (filtered.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="8">
          <div class="empty-state">
            <i class="ph-duotone ph-magnifying-glass empty-state-icon"></i>
            <h4>Tidak Ada Produk Yang Cocok</h4>
            <p>Coba ubah kata kunci pencarian atau filter kategori Anda.</p>
          </div>
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = filtered.map(p => {
    const isLow = p.stock <= p.minimum_stock;
    const rowClass = isLow ? 'row-low-stock' : '';
    const statusBadge = isLow 
      ? `<span class="badge badge-warning"><i class="ph-bold ph-warning"></i> Menipis</span>`
      : `<span class="badge badge-success"><i class="ph-bold ph-check"></i> Normal</span>`;

    return `
      <tr class="${rowClass}">
        <td>
          ${p.barcode ? `<span class="font-mono text-sm bg-slate-100 p-1 rounded" style="padding:2px 6px; background:#f1f5f9; border-radius:4px;">${escapeHtml(p.barcode)}</span>` : '<span class="text-muted text-xs">Tanpa Barcode</span>'}
        </td>
        <td>
          <strong class="text-slate-900">${escapeHtml(p.name)}</strong>
        </td>
        <td><span class="badge badge-neutral">${escapeHtml(p.category || 'Umum')}</span></td>
        <td>${escapeHtml(p.unit || 'pcs')}</td>
        <td class="text-right">
          <strong style="font-size: 1.1rem; ${isLow ? 'color: var(--rose);' : 'color: var(--slate-900);'}">
            ${p.stock}
          </strong>
        </td>
        <td class="text-center font-mono text-sm">${p.minimum_stock}</td>
        <td class="text-center">${statusBadge}</td>
        <td class="text-right">
          <div class="action-buttons-cell">
            <button class="btn btn-sm btn-emerald btn-icon-only btn-row-in" data-id="${p.id}" title="Tambah Stok (+)">
              <i class="ph-bold ph-plus"></i>
            </button>
            <button class="btn btn-sm btn-rose btn-icon-only btn-row-out" data-id="${p.id}" title="Kurangi Stok (-)">
              <i class="ph-bold ph-minus"></i>
            </button>
            <button class="btn btn-sm btn-secondary btn-icon-only btn-row-edit" data-id="${p.id}" title="Edit Data Produk">
              <i class="ph-bold ph-pencil-simple"></i>
            </button>
            <button class="btn btn-sm btn-secondary btn-icon-only btn-row-delete text-rose" data-id="${p.id}" title="Hapus Produk">
              <i class="ph-bold ph-trash"></i>
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join('');

  // Row Event Listeners
  tbody.querySelectorAll('.btn-row-in').forEach(btn => {
    btn.addEventListener('click', () => openStokMasukForProduct(btn.dataset.id));
  });

  tbody.querySelectorAll('.btn-row-out').forEach(btn => {
    btn.addEventListener('click', () => openStokKeluarForProduct(btn.dataset.id));
  });

  tbody.querySelectorAll('.btn-row-edit').forEach(btn => {
    btn.addEventListener('click', () => openEditProductModal(btn.dataset.id));
  });

  tbody.querySelectorAll('.btn-row-delete').forEach(btn => {
    btn.addEventListener('click', () => handleDeleteProduct(btn.dataset.id));
  });
}

function openStokMasukForProduct(productId) {
  window.location.hash = 'stok-masuk';
  setTimeout(() => {
    const select = document.getElementById('stokMasukProductSelect');
    if (select) {
      select.value = productId;
      select.dispatchEvent(new Event('change'));
      document.getElementById('masukQtyInput').focus();
    }
  }, 100);
}

function openStokKeluarForProduct(productId) {
  window.location.hash = 'stok-keluar';
  setTimeout(() => {
    const select = document.getElementById('stokKeluarProductSelect');
    if (select) {
      select.value = productId;
      select.dispatchEvent(new Event('change'));
      document.getElementById('keluarQtyInput').focus();
    }
  }, 100);
}

// 4. Product Dropdowns Populater
function populateProductDropdowns(selectId) {
  const select = document.getElementById(selectId);
  if (!select) return;

  const currentVal = select.value;
  select.innerHTML = '<option value="">-- Pilih Produk --</option>' +
    app.products.map(p => `
      <option value="${p.id}">
        ${escapeHtml(p.name)} (Stok: ${p.stock} ${escapeHtml(p.unit)}) ${p.barcode ? `[${p.barcode}]` : ''}
      </option>
    `).join('');

  if (currentVal && app.getProductById(currentVal)) {
    select.value = currentVal;
  }
}

// 5. Stok Masuk Controller
function initStokMasukPage() {
  const form = document.getElementById('formStokMasuk');
  const select = document.getElementById('stokMasukProductSelect');
  const qtyInput = document.getElementById('masukQtyInput');
  const noteInput = document.getElementById('masukNoteInput');
  const previewBox = document.getElementById('previewMasukBox');
  const prevStockEl = document.getElementById('masukPrevStock');
  const addStockEl = document.getElementById('masukAddStock');
  const finalStockEl = document.getElementById('masukFinalStock');

  function updateMasukPreview() {
    const product = app.getProductById(select.value);
    const qty = parseInt(qtyInput.value, 10) || 0;

    if (product) {
      previewBox.style.display = 'block';
      prevStockEl.textContent = `${product.stock} ${product.unit}`;
      addStockEl.textContent = `+${qty} ${product.unit}`;
      finalStockEl.textContent = `${product.stock + qty} ${product.unit}`;
    } else {
      previewBox.style.display = 'none';
    }
  }

  select.addEventListener('change', updateMasukPreview);
  qtyInput.addEventListener('input', updateMasukPreview);

  // Step buttons
  document.getElementById('masukMinus1').addEventListener('click', () => {
    let val = parseInt(qtyInput.value, 10) || 1;
    if (val > 1) qtyInput.value = val - 1;
    updateMasukPreview();
  });

  document.getElementById('masukPlus1').addEventListener('click', () => {
    let val = parseInt(qtyInput.value, 10) || 0;
    qtyInput.value = val + 1;
    updateMasukPreview();
  });

  // Quick pills
  document.querySelectorAll('.btn-pill[data-target="masuk"]').forEach(pill => {
    pill.addEventListener('click', () => {
      const add = parseInt(pill.dataset.add, 10);
      let val = parseInt(qtyInput.value, 10) || 0;
      qtyInput.value = val + add;
      updateMasukPreview();
    });
  });

  // Quick suggestions
  document.querySelectorAll('.btn-tag[data-input="masukNoteInput"]').forEach(tag => {
    tag.addEventListener('click', () => {
      noteInput.value = tag.textContent;
    });
  });

  // Barcode scanner shortcut for Stok Masuk
  document.getElementById('btnScanForStokMasuk').addEventListener('click', () => {
    openScannerModal('IN');
  });

  // Submit
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const productId = select.value;
    const qty = parseInt(qtyInput.value, 10);
    const note = noteInput.value.trim();

    if (!productId) {
      showToast('Silakan pilih produk terlebih dahulu', 'warning');
      return;
    }

    const result = app.addStockMovement(productId, 'IN', qty, note);
    if (result.success) {
      SoundEffects.playBeep('success');
      showToast(`Stok ${result.product.name} bertambah +${qty} ${result.product.unit}! Sekarang: ${result.product.stock}`, 'success');
      
      // Trigger mini confetti for celebration
      if (typeof confetti === 'function') {
        confetti({ particleCount: 35, spread: 60, origin: { y: 0.8 } });
      }

      form.reset();
      qtyInput.value = '1';
      updateMasukPreview();
      renderDashboard();
    } else {
      SoundEffects.playBeep('error');
      showToast(result.message, 'error');
    }
  });

  document.getElementById('btnResetStokMasuk').addEventListener('click', () => {
    form.reset();
    qtyInput.value = '1';
    updateMasukPreview();
  });
}

// 6. Stok Keluar Controller
function initStokKeluarPage() {
  const form = document.getElementById('formStokKeluar');
  const select = document.getElementById('stokKeluarProductSelect');
  const qtyInput = document.getElementById('keluarQtyInput');
  const noteInput = document.getElementById('keluarNoteInput');
  const previewBox = document.getElementById('previewKeluarBox');
  const prevStockEl = document.getElementById('keluarPrevStock');
  const subStockEl = document.getElementById('keluarSubStock');
  const finalStockEl = document.getElementById('keluarFinalStock');
  const warningAlert = document.getElementById('keluarWarningAlert');
  const submitBtn = document.getElementById('btnSubmitStokKeluar');

  function updateKeluarPreview() {
    const product = app.getProductById(select.value);
    const qty = parseInt(qtyInput.value, 10) || 0;

    if (product) {
      previewBox.style.display = 'block';
      const remaining = product.stock - qty;
      prevStockEl.textContent = `${product.stock} ${product.unit}`;
      subStockEl.textContent = `-${qty} ${product.unit}`;
      finalStockEl.textContent = `${remaining} ${product.unit}`;

      if (remaining < 0) {
        warningAlert.style.display = 'flex';
        submitBtn.disabled = true;
        submitBtn.style.opacity = '0.5';
      } else {
        warningAlert.style.display = 'none';
        submitBtn.disabled = false;
        submitBtn.style.opacity = '1';
      }
    } else {
      previewBox.style.display = 'none';
    }
  }

  select.addEventListener('change', updateKeluarPreview);
  qtyInput.addEventListener('input', updateKeluarPreview);

  // Step buttons
  document.getElementById('keluarMinus1').addEventListener('click', () => {
    let val = parseInt(qtyInput.value, 10) || 1;
    if (val > 1) qtyInput.value = val - 1;
    updateKeluarPreview();
  });

  document.getElementById('keluarPlus1').addEventListener('click', () => {
    let val = parseInt(qtyInput.value, 10) || 0;
    qtyInput.value = val + 1;
    updateKeluarPreview();
  });

  // Quick pills
  document.querySelectorAll('.btn-pill[data-target="keluar"]').forEach(pill => {
    pill.addEventListener('click', () => {
      const sub = parseInt(pill.dataset.add, 10);
      qtyInput.value = sub;
      updateKeluarPreview();
    });
  });

  // Quick suggestions
  document.querySelectorAll('.btn-tag[data-input="keluarNoteInput"]').forEach(tag => {
    tag.addEventListener('click', () => {
      noteInput.value = tag.textContent;
    });
  });

  // Barcode scanner shortcut for Stok Keluar
  document.getElementById('btnScanForStokKeluar').addEventListener('click', () => {
    openScannerModal('OUT');
  });

  // Submit
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const productId = select.value;
    const qty = parseInt(qtyInput.value, 10);
    const note = noteInput.value.trim();

    if (!productId) {
      showToast('Silakan pilih produk terlebih dahulu', 'warning');
      return;
    }

    const result = app.addStockMovement(productId, 'OUT', qty, note);
    if (result.success) {
      SoundEffects.playBeep('success');
      showToast(`Stok ${result.product.name} berkurang -${qty} ${result.product.unit}! Sisa sekarang: ${result.product.stock}`, 'success');
      form.reset();
      qtyInput.value = '1';
      updateKeluarPreview();
      renderDashboard();
    } else {
      SoundEffects.playBeep('error');
      showToast(result.message, 'error');
    }
  });

  document.getElementById('btnResetStokKeluar').addEventListener('click', () => {
    form.reset();
    qtyInput.value = '1';
    updateKeluarPreview();
  });
}

// 7. Riwayat Mutasi Table
function renderHistoryTable() {
  const tbody = document.getElementById('historyTableBody');
  const searchInput = document.getElementById('historySearchInput');
  const typeFilter = document.getElementById('historyTypeFilter');
  const summaryText = document.getElementById('historySummaryText');

  const query = (searchInput.value || '').trim().toLowerCase();
  const selectedType = typeFilter.value;

  let filtered = app.movements.filter(m => {
    // Search
    const matchName = m.product_name.toLowerCase().includes(query);
    const matchNote = m.note && m.note.toLowerCase().includes(query);
    if (query && !matchName && !matchNote) return false;

    // Type Filter
    if (selectedType !== 'ALL' && m.type !== selectedType) return false;

    return true;
  });

  summaryText.textContent = `Menampilkan ${filtered.length} dari ${app.movements.length} riwayat mutasi`;

  if (filtered.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6">
          <div class="empty-state">
            <i class="ph-duotone ph-clock-counter-clockwise empty-state-icon"></i>
            <h4>Tidak Ada Riwayat Yang Ditemukan</h4>
            <p>Belum ada transaksi mutasi yang cocok dengan kriteria filter.</p>
          </div>
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = filtered.map(m => {
    const isEnter = m.type === 'IN' || m.type === 'INITIAL';
    const badgeType = m.type === 'INITIAL' 
      ? '<span class="badge badge-neutral">Stok Awal</span>'
      : isEnter 
        ? '<span class="badge badge-success"><i class="ph-bold ph-arrow-down-left"></i> Masuk</span>'
        : '<span class="badge badge-danger"><i class="ph-bold ph-arrow-up-right"></i> Keluar</span>';

    const qtySign = isEnter ? '+' : '-';
    const qtyColor = isEnter ? 'text-emerald' : 'text-rose';

    return `
      <tr>
        <td class="text-sm font-mono">${formatDateIndo(m.created_at)}</td>
        <td><strong>${escapeHtml(m.product_name)}</strong></td>
        <td>${badgeType}</td>
        <td class="text-right font-mono font-bold ${qtyColor}" style="font-size: 1.05rem;">
          ${qtySign}${m.quantity}
        </td>
        <td class="text-center font-mono text-sm">
          ${m.stock_before} → <strong class="text-slate-900">${m.stock_after}</strong>
        </td>
        <td><span class="text-slate-600 text-sm">${escapeHtml(m.note || '-')}</span></td>
      </tr>
    `;
  }).join('');
}

// 8. Add / Edit Product Modal
function initProductModal() {
  const modalBackdrop = document.getElementById('productModalBackdrop');
  const form = document.getElementById('productForm');
  const closeBtn = document.getElementById('btnCloseProductModal');
  const cancelBtn = document.getElementById('btnCancelProductModal');
  const openBtn = document.getElementById('openAddProductModalBtn');
  const topbarBtn = document.getElementById('topbarAddProductBtn');
  const heroAddBtn = document.getElementById('heroAddQuickBtn');
  const generateBarcodeBtn = document.getElementById('btnGenerateBarcode');

  function openModal() {
    form.reset();
    document.getElementById('editProductId').value = '';
    document.getElementById('productModalTitle').textContent = 'Tambah Produk Baru';
    document.getElementById('groupInitialStock').style.display = 'block';
    modalBackdrop.classList.add('active');
    document.getElementById('prodNameInput').focus();
  }

  function closeModal() {
    modalBackdrop.classList.remove('active');
  }

  if (openBtn) openBtn.addEventListener('click', openModal);
  if (topbarBtn) topbarBtn.addEventListener('click', openModal);
  if (heroAddBtn) heroAddBtn.addEventListener('click', openModal);
  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (cancelBtn) cancelBtn.addEventListener('click', closeModal);

  // Generate Random 13-digit EAN-like Barcode
  if (generateBarcodeBtn) {
    generateBarcodeBtn.addEventListener('click', () => {
      const randomBarcode = '899' + Math.floor(1000000000 + Math.random() * 9000000000).toString();
      document.getElementById('prodBarcodeInput').value = randomBarcode;
      showToast(`Barcode baru dibuat: ${randomBarcode}`, 'success');
    });
  }

  // Submit Product Form
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('editProductId').value;
    const name = document.getElementById('prodNameInput').value;
    const barcode = document.getElementById('prodBarcodeInput').value;
    const category = document.getElementById('prodCategoryInput').value;
    const unit = document.getElementById('prodUnitInput').value;
    const initial_stock = document.getElementById('prodInitialStockInput').value;
    const minimum_stock = document.getElementById('prodMinStockInput').value;

    const res = app.saveProduct({
      id,
      name,
      barcode,
      category,
      unit,
      initial_stock,
      minimum_stock
    });

    if (res.success) {
      SoundEffects.playBeep('success');
      showToast(id ? 'Data produk berhasil diperbarui!' : 'Produk baru berhasil ditambahkan!', 'success');
      closeModal();
      renderDashboard();
      renderProductsTable();
      populateProductDropdowns('stokMasukProductSelect');
      populateProductDropdowns('stokKeluarProductSelect');
    } else {
      SoundEffects.playBeep('error');
      showToast(res.message, 'error');
    }
  });
}

function openEditProductModal(productId) {
  const product = app.getProductById(productId);
  if (!product) return;

  const modalBackdrop = document.getElementById('productModalBackdrop');
  document.getElementById('editProductId').value = product.id;
  document.getElementById('productModalTitle').textContent = 'Edit Data Produk';
  document.getElementById('prodNameInput').value = product.name;
  document.getElementById('prodBarcodeInput').value = product.barcode || '';
  document.getElementById('prodCategoryInput').value = product.category || '';
  document.getElementById('prodUnitInput').value = product.unit || 'pcs';
  document.getElementById('prodMinStockInput').value = product.minimum_stock;
  
  // Hide initial stock field when editing
  document.getElementById('groupInitialStock').style.display = 'none';

  modalBackdrop.classList.add('active');
}

function handleDeleteProduct(productId) {
  const product = app.getProductById(productId);
  if (!product) return;

  if (confirm(`Yakin ingin menghapus produk "${product.name}"? Data stok tidak dapat dikembalikan.`)) {
    app.deleteProduct(productId);
    SoundEffects.playBeep('success');
    showToast(`Produk ${product.name} telah dihapus`, 'info');
    renderDashboard();
    renderProductsTable();
    populateProductDropdowns('stokMasukProductSelect');
    populateProductDropdowns('stokKeluarProductSelect');
  }
}

// 9. UNIVERSAL BARCODE SCANNER MODAL (THE HERO FEATURE)
function initUniversalScanner() {
  const modalBackdrop = document.getElementById('scannerModalBackdrop');
  const closeBtn = document.getElementById('btnCloseScannerModal');
  const sidebarScanBtn = document.getElementById('sidebarScanBtn');
  const topbarScanBtn = document.getElementById('topbarScanBtn');
  const heroScanBtn = document.getElementById('heroScanBtn');
  
  // Views
  const scannerSection = document.getElementById('scannerSection');
  const scanResultCard = document.getElementById('scanProductResult');
  const scanNotFound = document.getElementById('scanNotFound');
  
  // Inputs & Buttons in Scanner Modal
  const manualInput = document.getElementById('manualBarcodeInput');
  const manualSubmitBtn = document.getElementById('btnSubmitManualBarcode');
  const btnToggleCamera = document.getElementById('btnToggleCamera');
  const cameraToggleLabel = document.getElementById('cameraToggleLabel');
  const cameraStatusText = document.getElementById('cameraStatusText');
  const laser = document.getElementById('cameraLaser');

  // Result card elements
  const resBarcode = document.getElementById('resBarcode');
  const resName = document.getElementById('resName');
  const resCategory = document.getElementById('resCategory');
  const resCurrentStock = document.getElementById('resCurrentStock');
  const resUnit = document.getElementById('resUnit');
  const btnModeIn = document.getElementById('btnModeIn');
  const btnModeOut = document.getElementById('btnModeOut');
  const scanQtyValue = document.getElementById('scanQtyValue');
  const scanQtyLabel = document.getElementById('scanQtyLabel');
  const scanNoteValue = document.getElementById('scanNoteValue');
  const resProjectedStock = document.getElementById('resProjectedStock');
  const confirmBtn = document.getElementById('btnConfirmScanAction');
  const confirmLabel = document.getElementById('confirmScanActionLabel');
  const btnScanAgain = document.getElementById('btnScanAgain');

  function openModal(defaultMode = 'IN') {
    app.scanMode = defaultMode;
    modalBackdrop.classList.add('active');
    resetScannerModalToScanStep();
    manualInput.focus();
    
    // Auto start camera if available
    startCameraScanner();
  }

  function closeModal() {
    stopCameraScanner();
    modalBackdrop.classList.remove('active');
  }

  window.openScannerModal = openModal;

  if (sidebarScanBtn) sidebarScanBtn.addEventListener('click', () => openModal('IN'));
  if (topbarScanBtn) topbarScanBtn.addEventListener('click', () => openModal('IN'));
  if (heroScanBtn) heroScanBtn.addEventListener('click', () => openModal('IN'));
  if (closeBtn) closeBtn.addEventListener('click', closeModal);

  // Camera Scanner implementation with html5-qrcode
  function startCameraScanner() {
    if (app.isCameraRunning) return;

    if (typeof Html5Qrcode === 'undefined') {
      cameraStatusText.textContent = 'Scanner kamera belum siap. Gunakan input barcode manual.';
      return;
    }

    try {
      if (!app.html5QrCode) {
        app.html5QrCode = new Html5Qrcode("cameraReader");
      }

      cameraStatusText.textContent = 'Menghubungkan kamera...';

      const config = { 
        fps: 15, 
        qrbox: { width: 260, height: 180 },
        aspectRatio: 1.333
      };

      app.html5QrCode.start(
        { facingMode: "environment" },
        config,
        (decodedText) => {
          // On Barcode Decoded
          handleBarcodeScanned(decodedText);
        },
        () => {
          // Frame scan error / scanning frame (silent)
        }
      ).then(() => {
        app.isCameraRunning = true;
        cameraToggleLabel.textContent = 'Matikan Kamera';
        cameraStatusText.textContent = 'Kamera aktif — arahkan barcode ke kotak pemindai';
        laser.style.display = 'block';
      }).catch(err => {
        console.warn('Camera failed to start:', err);
        app.isCameraRunning = false;
        cameraToggleLabel.textContent = 'Buka Kamera';
        cameraStatusText.textContent = 'Kamera tidak dapat diakses. Gunakan barcode scanner USB atau ketik angka barcode.';
        laser.style.display = 'none';
      });
    } catch (e) {
      console.warn('Camera exception', e);
    }
  }

  function stopCameraScanner() {
    if (app.html5QrCode && app.isCameraRunning) {
      app.html5QrCode.stop().then(() => {
        app.isCameraRunning = false;
        cameraToggleLabel.textContent = 'Buka Kamera';
        cameraStatusText.textContent = 'Kamera dinonaktifkan';
        laser.style.display = 'none';
      }).catch(e => console.warn('Error stopping camera', e));
    }
  }

  btnToggleCamera.addEventListener('click', () => {
    if (app.isCameraRunning) {
      stopCameraScanner();
    } else {
      startCameraScanner();
    }
  });

  // Manual Barcode Input Search
  function submitManualCode() {
    const code = manualInput.value.trim();
    if (!code) {
      showToast('Masukkan nomor barcode', 'warning');
      return;
    }
    handleBarcodeScanned(code);
  }

  manualSubmitBtn.addEventListener('click', submitManualCode);
  manualInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      submitManualCode();
    }
  });

  // Demo Barcode Quick Pills
  document.querySelectorAll('.btn-demo-code').forEach(btn => {
    btn.addEventListener('click', () => {
      const code = btn.dataset.code;
      manualInput.value = code;
      handleBarcodeScanned(code);
    });
  });

  // Barcode Handler
  function handleBarcodeScanned(barcode) {
    if (!barcode) return;

    SoundEffects.playBeep('scan');

    const product = app.getProductByBarcode(barcode);
    if (product) {
      showProductActionCard(product);
    } else {
      showNotFoundCard(barcode);
    }
  }

  function showProductActionCard(product) {
    app.activeScanProduct = product;
    
    // Stop camera temporarily while taking action
    stopCameraScanner();

    scannerSection.style.display = 'none';
    scanNotFound.style.display = 'none';
    scanResultCard.style.display = 'block';

    resBarcode.textContent = product.barcode || 'Tanpa Barcode';
    resName.textContent = product.name;
    resCategory.textContent = `${product.category || 'Umum'} • Satuan: ${product.unit}`;
    resCurrentStock.textContent = product.stock;
    resUnit.textContent = product.unit;

    scanQtyValue.value = '1';
    scanNoteValue.value = '';

    setScanMode(app.scanMode || 'IN');
    updateProjectedStock();
  }

  function setScanMode(mode) {
    app.scanMode = mode;
    if (mode === 'IN') {
      btnModeIn.classList.add('active');
      btnModeOut.classList.remove('active');
      scanQtyLabel.textContent = 'Jumlah Masuk:';
      confirmBtn.className = 'btn btn-emerald btn-lg';
      confirmLabel.textContent = 'SIMPAN STOK MASUK';
    } else {
      btnModeOut.classList.add('active');
      btnModeIn.classList.remove('active');
      scanQtyLabel.textContent = 'Jumlah Keluar:';
      confirmBtn.className = 'btn btn-rose btn-lg';
      confirmLabel.textContent = 'SIMPAN STOK KELUAR';
    }
    updateProjectedStock();
  }

  btnModeIn.addEventListener('click', () => setScanMode('IN'));
  btnModeOut.addEventListener('click', () => setScanMode('OUT'));

  function updateProjectedStock() {
    if (!app.activeScanProduct) return;
    const qty = parseInt(scanQtyValue.value, 10) || 0;
    const cur = app.activeScanProduct.stock;
    const isEnter = app.scanMode === 'IN';
    const projected = isEnter ? cur + qty : cur - qty;

    resProjectedStock.textContent = `${projected} ${app.activeScanProduct.unit}`;

    if (!isEnter && projected < 0) {
      resProjectedStock.style.color = 'var(--rose)';
      confirmBtn.disabled = true;
      confirmBtn.style.opacity = '0.5';
    } else {
      resProjectedStock.style.color = 'var(--slate-900)';
      confirmBtn.disabled = false;
      confirmBtn.style.opacity = '1';
    }
  }

  scanQtyValue.addEventListener('input', updateProjectedStock);

  document.getElementById('scanStepMinus').addEventListener('click', () => {
    let val = parseInt(scanQtyValue.value, 10) || 1;
    if (val > 1) scanQtyValue.value = val - 1;
    updateProjectedStock();
  });

  document.getElementById('scanStepPlus').addEventListener('click', () => {
    let val = parseInt(scanQtyValue.value, 10) || 0;
    scanQtyValue.value = val + 1;
    updateProjectedStock();
  });

  document.querySelectorAll('.btn-quick-val').forEach(btn => {
    btn.addEventListener('click', () => {
      const val = parseInt(btn.dataset.val, 10);
      scanQtyValue.value = val;
      updateProjectedStock();
    });
  });

  // Confirm Scan Stock Action
  confirmBtn.addEventListener('click', () => {
    if (!app.activeScanProduct) return;

    const qty = parseInt(scanQtyValue.value, 10);
    const note = scanNoteValue.value.trim() || `Scan Barcode Kilat (${app.scanMode})`;

    const result = app.addStockMovement(app.activeScanProduct.id, app.scanMode, qty, note);
    if (result.success) {
      SoundEffects.playBeep('success');
      showToast(
        `Sukses! ${result.product.name} ${app.scanMode === 'IN' ? '+' : '-'}${qty} ${result.product.unit}. Stok kini: ${result.product.stock}`, 
        'success'
      );

      if (typeof confetti === 'function' && app.scanMode === 'IN') {
        confetti({ particleCount: 30, spread: 50, origin: { y: 0.7 } });
      }

      renderDashboard();
      renderProductsTable();

      // Return to scanner ready for next item
      resetScannerModalToScanStep();
      startCameraScanner();
    } else {
      SoundEffects.playBeep('error');
      showToast(result.message, 'error');
    }
  });

  btnScanAgain.addEventListener('click', () => {
    resetScannerModalToScanStep();
    startCameraScanner();
  });

  function showNotFoundCard(barcode) {
    stopCameraScanner();
    scannerSection.style.display = 'none';
    scanResultCard.style.display = 'none';
    scanNotFound.style.display = 'block';
    document.getElementById('notFoundBarcode').textContent = barcode;
  }

  document.getElementById('btnTryScanAgain').addEventListener('click', () => {
    resetScannerModalToScanStep();
    startCameraScanner();
  });

  document.getElementById('btnQuickRegisterFromScan').addEventListener('click', () => {
    const code = document.getElementById('notFoundBarcode').textContent;
    closeModal();
    
    // Open product modal with prefilled barcode
    setTimeout(() => {
      const productModalBackdrop = document.getElementById('productModalBackdrop');
      document.getElementById('productForm').reset();
      document.getElementById('editProductId').value = '';
      document.getElementById('productModalTitle').textContent = 'Daftarkan Produk Baru dari Barcode';
      document.getElementById('prodBarcodeInput').value = code;
      document.getElementById('groupInitialStock').style.display = 'block';
      productModalBackdrop.classList.add('active');
      document.getElementById('prodNameInput').focus();
    }, 150);
  });

  function resetScannerModalToScanStep() {
    app.activeScanProduct = null;
    scannerSection.style.display = 'block';
    scanResultCard.style.display = 'none';
    scanNotFound.style.display = 'none';
    manualInput.value = '';
  }
}

// 10. Settings & Backup/Restore
function initSettingsPage() {
  const soundToggle = document.getElementById('settingSoundToggle');
  const btnBackup = document.getElementById('btnBackupData');
  const restoreInput = document.getElementById('restoreFileInput');
  const btnLoadSample = document.getElementById('btnLoadSampleData');
  const btnResetAll = document.getElementById('btnResetAllData');

  if (soundToggle) {
    soundToggle.checked = app.settings.sound;
    soundToggle.addEventListener('change', () => {
      app.settings.sound = soundToggle.checked;
      app.saveSettings();
      if (app.settings.sound) SoundEffects.playBeep('success');
      showToast(`Suara scanner ${app.settings.sound ? 'diaktifkan' : 'dinonaktifkan'}`);
    });
  }

  // Backup JSON
  if (btnBackup) {
    btnBackup.addEventListener('click', () => {
      const backupData = {
        app: 'Riuma Stock',
        version: '1.0.0',
        exported_at: new Date().toISOString(),
        products: app.products,
        movements: app.movements
      };

      const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `riuma_stock_backup_${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Cadangan data berhasil diunduh!', 'success');
    });
  }

  // Restore JSON
  if (restoreInput) {
    restoreInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target.result);
          if (Array.isArray(parsed.products) && Array.isArray(parsed.movements)) {
            app.products = parsed.products;
            app.movements = parsed.movements;
            app.saveProducts();
            app.saveMovements();

            SoundEffects.playBeep('success');
            showToast(`Data berhasil dipulihkan! (${app.products.length} produk, ${app.movements.length} riwayat)`, 'success');
            renderDashboard();
            renderProductsTable();
          } else {
            showToast('Format berkas backup tidak valid', 'error');
          }
        } catch (err) {
          showToast('Gagal membaca berkas JSON: ' + err.message, 'error');
        }
      };
      reader.readAsText(file);
      restoreInput.value = '';
    });
  }

  // Load Sample Data
  if (btnLoadSample) {
    btnLoadSample.addEventListener('click', () => {
      if (confirm('Muat ulang data contoh UMKM? Data produk dan mutasi bawaan akan diisi ulang.')) {
        app.loadSampleData();
        SoundEffects.playBeep('success');
        showToast('Data contoh UMKM berhasil dimuat!', 'success');
        renderDashboard();
        renderProductsTable();
      }
    });
  }

  // Reset All
  if (btnResetAll) {
    btnResetAll.addEventListener('click', () => {
      if (confirm('PERINGATAN: Seluruh produk dan riwayat transaksi akan dihapus permanen! Yakin ingin melanjutkan?')) {
        app.resetAllData();
        SoundEffects.playBeep('error');
        showToast('Semua data berhasil dikosongkan', 'warning');
        renderDashboard();
        renderProductsTable();
      }
    });
  }
}

// 11. CSV Exporters
function initCsvExporters() {
  // Export Products CSV
  const btnExportProducts = document.getElementById('btnExportProductsCsv');
  if (btnExportProducts) {
    btnExportProducts.addEventListener('click', () => {
      if (app.products.length === 0) {
        showToast('Tidak ada data produk untuk diekspor', 'warning');
        return;
      }

      let csv = 'ID,Barcode,Nama Produk,Kategori,Satuan,Stok Saat Ini,Batas Minimum,Status Stok\n';
      app.products.forEach(p => {
        const status = p.stock <= p.minimum_stock ? 'MENIPIS' : 'AMAN';
        csv += `"${p.id}","${p.barcode || ''}","${p.name.replace(/"/g, '""')}","${p.category || ''}","${p.unit || ''}",${p.stock},${p.minimum_stock},"${status}"\n`;
      });

      downloadCsvFile(csv, `riuma_produk_${new Date().toISOString().slice(0, 10)}.csv`);
    });
  }

  // Export History CSV
  const btnExportHistory = document.getElementById('btnExportHistoryCsv');
  if (btnExportHistory) {
    btnExportHistory.addEventListener('click', () => {
      if (app.movements.length === 0) {
        showToast('Tidak ada data riwayat mutasi untuk diekspor', 'warning');
        return;
      }

      let csv = 'Waktu,Nama Produk,Jenis Mutasi,Jumlah,Stok Sebelum,Stok Sesudah,Catatan\n';
      app.movements.forEach(m => {
        csv += `"${formatDateIndo(m.created_at)}","${m.product_name.replace(/"/g, '""')}","${m.type}",${m.quantity},${m.stock_before},${m.stock_after},"${(m.note || '').replace(/"/g, '""')}"\n`;
      });

      downloadCsvFile(csv, `riuma_riwayat_mutasi_${new Date().toISOString().slice(0, 10)}.csv`);
    });
  }

  // Print History
  const btnPrintHistory = document.getElementById('btnPrintHistory');
  if (btnPrintHistory) {
    btnPrintHistory.addEventListener('click', () => {
      window.print();
    });
  }
}

function downloadCsvFile(content, filename) {
  const blob = new Blob(["\uFEFF" + content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
  showToast(`File ${filename} berhasil diunduh!`, 'success');
}

// 12. Search & Filter Listeners
function initFilterListeners() {
  const prodSearch = document.getElementById('productSearchInput');
  const clearProdSearch = document.getElementById('clearProductSearch');
  const catFilter = document.getElementById('productCategoryFilter');
  const lowStockToggle = document.getElementById('filterLowStockOnly');

  if (prodSearch) {
    prodSearch.addEventListener('input', () => {
      clearProdSearch.style.display = prodSearch.value ? 'block' : 'none';
      renderProductsTable();
    });
  }

  if (clearProdSearch) {
    clearProdSearch.addEventListener('click', () => {
      prodSearch.value = '';
      clearProdSearch.style.display = 'none';
      renderProductsTable();
      prodSearch.focus();
    });
  }

  if (catFilter) catFilter.addEventListener('change', renderProductsTable);
  if (lowStockToggle) lowStockToggle.addEventListener('change', renderProductsTable);

  // History filters
  const histSearch = document.getElementById('historySearchInput');
  const histType = document.getElementById('historyTypeFilter');

  if (histSearch) histSearch.addEventListener('input', renderHistoryTable);
  if (histType) histType.addEventListener('change', renderHistoryTable);
}

// Utility: Escape HTML
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// ================= BOOTSTRAP APPLICATION =================
document.addEventListener('DOMContentLoaded', () => {
  app.init();
  initNavigation();
  initMobileSidebar();
  initUniversalScanner();
  initProductModal();
  initStokMasukPage();
  initStokKeluarPage();
  initSettingsPage();
  initCsvExporters();
  initFilterListeners();

  // Initial renders
  renderDashboard();
  renderProductsTable();
  renderHistoryTable();

  console.log('✅ Riuma Stock berhasil diinisialisasi!');
});
