/**
 * LedgerStore — Client-side state & persistence layer backed by localStorage.
 * Serves as the single source of truth across Dashboard, Inventory, Sales Entry,
 * Reports, Settings, and Login pages.
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'ledgerlive_state_v1';
  const SESSION_KEY = 'ledgerlive_session_v1';

  function isoDateOffset(daysOffset) {
    const d = new Date();
    d.setDate(d.getDate() + daysOffset);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  function monthDateOffset(monthsOffset, day) {
    const d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() + monthsOffset);
    const maxDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    d.setDate(Math.min(day, maxDay));
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  function buildSeedState() {
    const products = [
      {
        id: 'prd_101',
        sku: 'LL-101',
        name: 'Wireless Barcode Scanner',
        category: 'Hardware',
        quantity: 24,
        costPrice: 1850,
        price: 2699,
        sold: 8,
        updatedAt: isoDateOffset(-2)
      },
      {
        id: 'prd_102',
        sku: 'LL-102',
        name: 'Thermal Receipt Paper (10-Pack)',
        category: 'Supplies',
        quantity: 62,
        costPrice: 320,
        price: 499,
        sold: 22,
        updatedAt: isoDateOffset(-1)
      },
      {
        id: 'prd_103',
        sku: 'LL-103',
        name: 'USB-C POS Stand',
        category: 'Accessories',
        quantity: 7,
        costPrice: 950,
        price: 1499,
        sold: 11,
        updatedAt: isoDateOffset(-3)
      },
      {
        id: 'prd_104',
        sku: 'LL-104',
        name: 'Bluetooth Label Printer',
        category: 'Hardware',
        quantity: 14,
        costPrice: 3400,
        price: 4799,
        sold: 5,
        updatedAt: isoDateOffset(0)
      },
      {
        id: 'prd_105',
        sku: 'LL-105',
        name: 'Heavy-Duty Cash Drawer',
        category: 'Hardware',
        quantity: 4,
        costPrice: 2800,
        price: 3899,
        sold: 3,
        updatedAt: isoDateOffset(-5)
      }
    ];

    const sales = [
      {
        id: 'sal_201',
        date: monthDateOffset(-5, 14),
        productId: 'prd_101',
        productName: 'Wireless Barcode Scanner',
        quantity: 4,
        unitPrice: 2699,
        costPrice: 1850,
        discountPct: 5,
        taxPct: 18,
        subtotal: 10796,
        discountAmount: 539.8,
        taxAmount: 1846.12,
        total: 12102.32,
        profit: 2856.2,
        paymentMethod: 'UPI',
        customerName: 'Apex Mart'
      },
      {
        id: 'sal_202',
        date: monthDateOffset(-4, 19),
        productId: 'prd_104',
        productName: 'Bluetooth Label Printer',
        quantity: 3,
        unitPrice: 4799,
        costPrice: 3400,
        discountPct: 0,
        taxPct: 18,
        subtotal: 14397,
        discountAmount: 0,
        taxAmount: 2591.46,
        total: 16988.46,
        profit: 4197,
        paymentMethod: 'Bank Transfer',
        customerName: 'Metro Traders'
      },
      {
        id: 'sal_203',
        date: monthDateOffset(-3, 11),
        productId: 'prd_103',
        productName: 'USB-C POS Stand',
        quantity: 6,
        unitPrice: 1499,
        costPrice: 950,
        discountPct: 5,
        taxPct: 18,
        subtotal: 8994,
        discountAmount: 449.7,
        taxAmount: 1537.97,
        total: 10082.27,
        profit: 2844.3,
        paymentMethod: 'Card',
        customerName: 'Sunrise Pharmacy'
      },
      {
        id: 'sal_204',
        date: monthDateOffset(-2, 22),
        productId: 'prd_105',
        productName: 'Heavy-Duty Cash Drawer',
        quantity: 3,
        unitPrice: 3899,
        costPrice: 2800,
        discountPct: 0,
        taxPct: 18,
        subtotal: 11697,
        discountAmount: 0,
        taxAmount: 2105.46,
        total: 13802.46,
        profit: 3297,
        paymentMethod: 'UPI',
        customerName: 'Kiran Electronics'
      },
      {
        id: 'sal_205',
        date: monthDateOffset(-1, 16),
        productId: 'prd_102',
        productName: 'Thermal Receipt Paper (10-Pack)',
        quantity: 14,
        unitPrice: 499,
        costPrice: 320,
        discountPct: 5,
        taxPct: 12,
        subtotal: 6986,
        discountAmount: 349.3,
        taxAmount: 796.4,
        total: 7433.1,
        profit: 2156.7,
        paymentMethod: 'Cash',
        customerName: 'City Grocers'
      },
      {
        id: 'sal_206',
        date: isoDateOffset(0),
        productId: 'prd_101',
        productName: 'Wireless Barcode Scanner',
        quantity: 2,
        unitPrice: 2699,
        costPrice: 1850,
        discountPct: 5,
        taxPct: 18,
        subtotal: 5398,
        discountAmount: 269.9,
        taxAmount: 923.06,
        total: 6051.16,
        profit: 1428.1,
        paymentMethod: 'UPI',
        customerName: 'Walk-in Retail'
      },
      {
        id: 'sal_207',
        date: isoDateOffset(0),
        productId: 'prd_102',
        productName: 'Thermal Receipt Paper (10-Pack)',
        quantity: 8,
        unitPrice: 499,
        costPrice: 320,
        discountPct: 0,
        taxPct: 12,
        subtotal: 3992,
        discountAmount: 0,
        taxAmount: 479.04,
        total: 4471.04,
        profit: 1432,
        paymentMethod: 'Card',
        customerName: 'FreshBasket Co.'
      }
    ];

    const settings = {
      businessName: 'LedgerLive Store',
      currencySymbol: '₹',
      defaultTaxPct: 18,
      lowStockThreshold: 10,
      username: 'admin',
      password: 'ledger123'
    };

    return { products, sales, settings };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seed = buildSeedState();
        saveState(seed);
        return seed;
      }
      const parsed = JSON.parse(raw);
      const defaults = buildSeedState().settings;
      return {
        products: Array.isArray(parsed.products) ? parsed.products : [],
        sales: Array.isArray(parsed.sales) ? parsed.sales : [],
        settings: Object.assign({}, defaults, parsed.settings || {})
      };
    } catch (err) {
      const seed = buildSeedState();
      saveState(seed);
      return seed;
    }
  }

  function saveState(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function round2(n) {
    return Math.round((Number(n) + Number.EPSILON) * 100) / 100;
  }

  function generateId(prefix) {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  }

  const LedgerStore = {
    todayISO() {
      return isoDateOffset(0);
    },

    getState() {
      return loadState();
    },

    getSettings() {
      return loadState().settings;
    },

    updateSettings(partial) {
      const state = loadState();
      state.settings = Object.assign({}, state.settings, partial);
      saveState(state);
      return state.settings;
    },

    getProducts() {
      return loadState().products;
    },

    addProduct({ name, sku, category, quantity, costPrice, price }) {
      const cleanName = String(name || '').trim();
      const cleanCategory = String(category || 'General').trim() || 'General';
      const qty = Math.max(0, Math.floor(Number(quantity) || 0));
      const sellPrice = round2(Number(price) || 0);
      const unitCost = costPrice !== undefined && costPrice !== '' && !Number.isNaN(Number(costPrice))
        ? round2(Math.max(0, Number(costPrice)))
        : round2(sellPrice * 0.7);

      if (!cleanName || sellPrice <= 0) {
        throw new Error('Product name and a positive selling price are required.');
      }

      const state = loadState();
      const product = {
        id: generateId('prd'),
        sku: String(sku || '').trim() || `LL-${100 + state.products.length + 1}`,
        name: cleanName,
        category: cleanCategory,
        quantity: qty,
        costPrice: unitCost,
        price: sellPrice,
        sold: 0,
        updatedAt: isoDateOffset(0)
      };

      state.products.unshift(product);
      saveState(state);
      return product;
    },

    updateProduct(id, updates) {
      const state = loadState();
      const idx = state.products.findIndex((p) => p.id === id);
      if (idx === -1) throw new Error('Product not found.');

      const current = state.products[idx];
      const next = Object.assign({}, current, {
        name: updates.name !== undefined ? String(updates.name).trim() : current.name,
        sku: updates.sku !== undefined ? String(updates.sku).trim() : current.sku,
        category: updates.category !== undefined ? String(updates.category).trim() : current.category,
        quantity: updates.quantity !== undefined ? Math.max(0, Math.floor(Number(updates.quantity))) : current.quantity,
        costPrice: updates.costPrice !== undefined ? round2(Math.max(0, Number(updates.costPrice))) : current.costPrice,
        price: updates.price !== undefined ? round2(Math.max(0, Number(updates.price))) : current.price,
        updatedAt: isoDateOffset(0)
      });

      if (!next.name || next.price <= 0) {
        throw new Error('Product name and positive price are required.');
      }

      state.products[idx] = next;
      saveState(state);
      return next;
    },

    adjustStock(id, delta) {
      const state = loadState();
      const product = state.products.find((p) => p.id === id);
      if (!product) throw new Error('Product not found.');
      const nextQty = product.quantity + Math.floor(Number(delta) || 0);
      if (nextQty < 0) throw new Error('Insufficient stock available.');
      product.quantity = nextQty;
      product.updatedAt = isoDateOffset(0);
      saveState(state);
      return product;
    },

    deleteProduct(id) {
      const state = loadState();
      state.products = state.products.filter((p) => p.id !== id);
      saveState(state);
    },

    calculateSalePreview({ unitPrice, costPrice, quantity, discountPct, taxPct }) {
      const qty = Math.max(0, Math.floor(Number(quantity) || 0));
      const price = Math.max(0, Number(unitPrice) || 0);
      const cost = Math.max(0, Number(costPrice) || 0);
      const disc = Math.min(100, Math.max(0, Number(discountPct) || 0));
      const tax = Math.min(100, Math.max(0, Number(taxPct) || 0));

      const subtotal = round2(price * qty);
      const discountAmount = round2(subtotal * (disc / 100));
      const taxableAmount = round2(subtotal - discountAmount);
      const taxAmount = round2(taxableAmount * (tax / 100));
      const total = round2(taxableAmount + taxAmount);
      const profit = round2(taxableAmount - cost * qty);

      return {
        quantity: qty,
        unitPrice: round2(price),
        discountPct: round2(disc),
        taxPct: round2(tax),
        subtotal,
        discountAmount,
        taxAmount,
        total,
        profit
      };
    },

    getSales() {
      return loadState().sales.slice().sort((a, b) => b.date.localeCompare(a.date));
    },

    recordSale({ productId, quantity, unitPrice, discountPct, taxPct, date, paymentMethod, customerName }) {
      const state = loadState();
      const product = state.products.find((p) => p.id === productId);
      if (!product) throw new Error('Please select a valid product.');

      const qty = Math.floor(Number(quantity) || 0);
      if (qty <= 0) throw new Error('Quantity must be at least 1.');
      if (qty > product.quantity) {
        throw new Error(`Only ${product.quantity} unit(s) of "${product.name}" available in stock.`);
      }

      const effectivePrice = unitPrice !== undefined && Number(unitPrice) > 0
        ? Number(unitPrice)
        : product.price;

      const calc = this.calculateSalePreview({
        unitPrice: effectivePrice,
        costPrice: product.costPrice,
        quantity: qty,
        discountPct,
        taxPct
      });

      const sale = {
        id: generateId('sal'),
        date: date || isoDateOffset(0),
        productId: product.id,
        productName: product.name,
        quantity: calc.quantity,
        unitPrice: calc.unitPrice,
        costPrice: product.costPrice,
        discountPct: calc.discountPct,
        taxPct: calc.taxPct,
        subtotal: calc.subtotal,
        discountAmount: calc.discountAmount,
        taxAmount: calc.taxAmount,
        total: calc.total,
        profit: calc.profit,
        paymentMethod: paymentMethod || 'Cash',
        customerName: String(customerName || 'Walk-in Customer').trim() || 'Walk-in Customer'
      };

      product.quantity -= calc.quantity;
      product.sold = (product.sold || 0) + calc.quantity;
      product.updatedAt = isoDateOffset(0);

      state.sales.unshift(sale);
      saveState(state);
      return sale;
    },

    deleteSale(saleId) {
      const state = loadState();
      const idx = state.sales.findIndex((s) => s.id === saleId);
      if (idx === -1) return false;
      const sale = state.sales[idx];
      const product = state.products.find((p) => p.id === sale.productId);
      if (product) {
        product.quantity += sale.quantity;
        product.sold = Math.max(0, (product.sold || 0) - sale.quantity);
        product.updatedAt = isoDateOffset(0);
      }
      state.sales.splice(idx, 1);
      saveState(state);
      return true;
    },

    getKPIs() {
      const state = loadState();
      const today = isoDateOffset(0);
      const threshold = state.settings.lowStockThreshold ?? 10;

      const totalSales = round2(state.sales.reduce((sum, s) => sum + (Number(s.total) || 0), 0));
      const totalProfit = round2(state.sales.reduce((sum, s) => sum + (Number(s.profit) || 0), 0));
      const todaySales = round2(
        state.sales.filter((s) => s.date === today).reduce((sum, s) => sum + (Number(s.total) || 0), 0)
      );
      const todayProfit = round2(
        state.sales.filter((s) => s.date === today).reduce((sum, s) => sum + (Number(s.profit) || 0), 0)
      );
      const inventoryValue = round2(
        state.products.reduce((sum, p) => sum + (Number(p.quantity) || 0) * (Number(p.price) || 0), 0)
      );
      const totalUnitsInStock = state.products.reduce((sum, p) => sum + (Number(p.quantity) || 0), 0);
      const lowStockCount = state.products.filter((p) => p.quantity <= threshold).length;

      return {
        totalSales,
        totalProfit,
        todaySales,
        todayProfit,
        inventoryValue,
        totalUnitsInStock,
        productCount: state.products.length,
        salesCount: state.sales.length,
        lowStockCount
      };
    },

    getMonthlySeries(monthsBack = 6) {
      const state = loadState();
      const buckets = [];
      const now = new Date();

      for (let i = monthsBack - 1; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        const label = d.toLocaleString('en-US', { month: 'short', year: '2-digit' });
        buckets.push({ key, label, sales: 0, profit: 0 });
      }

      const map = Object.fromEntries(buckets.map((b) => [b.key, b]));
      state.sales.forEach((s) => {
        const key = String(s.date || '').slice(0, 7);
        if (map[key]) {
          map[key].sales = round2(map[key].sales + (Number(s.total) || 0));
          map[key].profit = round2(map[key].profit + (Number(s.profit) || 0));
        }
      });

      return buckets;
    },

    filterSalesByDateRange(startDate, endDate) {
      return this.getSales().filter((s) => {
        if (startDate && s.date < startDate) return false;
        if (endDate && s.date > endDate) return false;
        return true;
      });
    },

    buildSalesCSV(salesList) {
      const cur = this.getSettings().currencySymbol || '₹';
      const headers = [
        'Sale ID',
        'Date',
        'Customer',
        'Product',
        'Quantity',
        `Unit Price (${cur})`,
        'Discount (%)',
        'Tax (%)',
        `Total (${cur})`,
        `Profit (${cur})`,
        'Payment Method'
      ];

      const escapeCell = (val) => {
        const str = String(val ?? '');
        if (/[",\n\r]/.test(str)) {
          return `"${str.replace(/"/g, '""')}"`;
        }
        return str;
      };

      const rows = salesList.map((s) => [
        s.id,
        s.date,
        s.customerName,
        s.productName,
        s.quantity,
        round2(s.unitPrice).toFixed(2),
        round2(s.discountPct).toFixed(2),
        round2(s.taxPct).toFixed(2),
        round2(s.total).toFixed(2),
        round2(s.profit).toFixed(2),
        s.paymentMethod
      ]);

      const lines = [headers, ...rows].map((row) => row.map(escapeCell).join(','));
      return '\uFEFF' + lines.join('\r\n');
    },

    resetDemoData() {
      const seed = buildSeedState();
      saveState(seed);
      return seed;
    },

    clearAllData() {
      const settings = loadState().settings;
      const empty = { products: [], sales: [], settings };
      saveState(empty);
      return empty;
    },

    exportJSON() {
      return JSON.stringify(loadState(), null, 2);
    },

    importJSON(jsonText) {
      const parsed = JSON.parse(jsonText);
      if (!parsed || !Array.isArray(parsed.products) || !Array.isArray(parsed.sales)) {
        throw new Error('Invalid LedgerLive backup file.');
      }
      const defaults = buildSeedState().settings;
      const clean = {
        products: parsed.products,
        sales: parsed.sales,
        settings: Object.assign({}, defaults, parsed.settings || {})
      };
      saveState(clean);
      return clean;
    },

    login(username, password) {
      const settings = loadState().settings;
      const u = String(username || '').trim();
      const p = String(password || '');
      if (u === settings.username && p === settings.password) {
        const session = { username: u, loggedInAt: new Date().toISOString() };
        localStorage.setItem(SESSION_KEY, JSON.stringify(session));
        return session;
      }
      return null;
    },

    getSession() {
      try {
        const raw = localStorage.getItem(SESSION_KEY);
        return raw ? JSON.parse(raw) : null;
      } catch (err) {
        return null;
      }
    },

    logout() {
      localStorage.removeItem(SESSION_KEY);
    }
  };

  global.LedgerStore = LedgerStore;
})(window);
