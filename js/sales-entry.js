(function () {
  'use strict';

  const { LedgerStore, LedgerUI } = window;
  LedgerUI.mountSidebar('sales');

  const productSelect = document.getElementById('saleProduct');
  const qtyInput = document.getElementById('saleQuantity');
  const priceInput = document.getElementById('saleUnitPrice');
  const discountInput = document.getElementById('saleDiscount');
  const taxInput = document.getElementById('saleTax');
  const dateInput = document.getElementById('saleDate');
  const stockBadge = document.getElementById('availableStockBadge');

  let salesChart = null;

  function populateProducts(selectedId) {
    const products = LedgerStore.getProducts();
    if (products.length === 0) {
      productSelect.innerHTML = '<option value="">No products in inventory — add one first</option>';
      stockBadge.textContent = 'No Inventory';
      stockBadge.className = 'badge badge-danger';
      return;
    }

    productSelect.innerHTML = products.map((p) => `
      <option value="${LedgerUI.escapeHtml(p.id)}" ${p.id === selectedId ? 'selected' : ''}>
        ${LedgerUI.escapeHtml(p.name)} (${p.quantity} in stock — ${LedgerUI.formatMoney(p.price)})
      </option>
    `).join('');

    syncSelectedProduct();
  }

  function getSelectedProduct() {
    const id = productSelect.value;
    return LedgerStore.getProducts().find((p) => p.id === id) || null;
  }

  function syncSelectedProduct() {
    const product = getSelectedProduct();
    if (!product) {
      priceInput.value = '';
      stockBadge.textContent = 'Select a product';
      stockBadge.className = 'badge badge-info';
      updatePreview();
      return;
    }

    priceInput.value = product.price;
    qtyInput.max = Math.max(1, product.quantity);

    if (product.quantity <= 0) {
      stockBadge.textContent = 'Out of Stock (0)';
      stockBadge.className = 'badge badge-danger';
    } else if (product.quantity <= LedgerStore.getSettings().lowStockThreshold) {
      stockBadge.textContent = `Low Stock: ${product.quantity} left`;
      stockBadge.className = 'badge badge-warning';
    } else {
      stockBadge.textContent = `Available: ${product.quantity} units`;
      stockBadge.className = 'badge badge-success';
    }

    updatePreview();
  }

  function updatePreview() {
    const product = getSelectedProduct();
    const calc = LedgerStore.calculateSalePreview({
      unitPrice: priceInput.value,
      costPrice: product ? product.costPrice : 0,
      quantity: qtyInput.value,
      discountPct: discountInput.value,
      taxPct: taxInput.value
    });

    document.getElementById('previewSubtotal').textContent = LedgerUI.formatMoney(calc.subtotal);
    document.getElementById('previewDiscount').textContent = `-${LedgerUI.formatMoney(calc.discountAmount)}`;
    document.getElementById('previewTax').textContent = `+${LedgerUI.formatMoney(calc.taxAmount)}`;
    document.getElementById('previewProfit').textContent = LedgerUI.formatMoney(calc.profit);
    document.getElementById('previewTotal').textContent = LedgerUI.formatMoney(calc.total);
  }

  function renderStatsAndChart() {
    const kpi = LedgerStore.getKPIs();
    document.getElementById('salesTodayVal').textContent = LedgerUI.formatMoney(kpi.todaySales);
    document.getElementById('profitTodayVal').textContent = LedgerUI.formatMoney(kpi.todayProfit);
    document.getElementById('inventoryVal').textContent = LedgerUI.formatMoney(kpi.inventoryValue);

    const series = LedgerStore.getMonthlySeries(6);
    const ctx = document.getElementById('salesEntryChart').getContext('2d');
    if (salesChart) salesChart.destroy();

    salesChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: series.map((s) => s.label),
        datasets: [{
          label: 'Monthly Sales',
          data: series.map((s) => s.sales),
          backgroundColor: '#2563eb',
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              callback(value) {
                return LedgerUI.formatMoney(value);
              }
            }
          }
        }
      }
    });
  }

  function renderSalesHistory() {
    const sales = LedgerStore.getSales();
    const tbody = document.getElementById('salesHistoryBody');

    if (sales.length === 0) {
      tbody.innerHTML = '<tr><td colspan="10" class="empty-state">No sales recorded yet.</td></tr>';
      return;
    }

    tbody.innerHTML = sales.map((s) => `
      <tr>
        <td>${LedgerUI.escapeHtml(s.date)}</td>
        <td>${LedgerUI.escapeHtml(s.customerName)}</td>
        <td><strong>${LedgerUI.escapeHtml(s.productName)}</strong></td>
        <td>${s.quantity}</td>
        <td>${s.discountPct}%</td>
        <td>${s.taxPct}%</td>
        <td><strong>${LedgerUI.formatMoney(s.total)}</strong></td>
        <td style="color: var(--success); font-weight: 600;">${LedgerUI.formatMoney(s.profit)}</td>
        <td><span class="badge badge-info">${LedgerUI.escapeHtml(s.paymentMethod)}</span></td>
        <td>
          <button type="button" class="btn btn-danger btn-sm void-sale-btn" data-id="${LedgerUI.escapeHtml(s.id)}">
            Void
          </button>
        </td>
      </tr>
    `).join('');
  }

  document.getElementById('salesHistoryBody').addEventListener('click', function (e) {
    const btn = e.target.closest('.void-sale-btn');
    if (!btn) return;
    const id = btn.getAttribute('data-id');
    const currentId = productSelect.value;
    if (LedgerStore.deleteSale(id)) {
      populateProducts(currentId);
      renderStatsAndChart();
      renderSalesHistory();
      LedgerUI.showToast('Sale voided and stock restored.', 'warning');
    }
  });

  productSelect.addEventListener('change', syncSelectedProduct);
  [qtyInput, priceInput, discountInput, taxInput].forEach((el) => {
    el.addEventListener('input', updatePreview);
  });

  document.getElementById('salesEntryForm').addEventListener('submit', function (e) {
    e.preventDefault();
    try {
      const selectedId = productSelect.value;
      const sale = LedgerStore.recordSale({
        productId: selectedId,
        quantity: qtyInput.value,
        unitPrice: priceInput.value,
        discountPct: discountInput.value,
        taxPct: taxInput.value,
        date: dateInput.value,
        paymentMethod: document.getElementById('salePayment').value,
        customerName: document.getElementById('saleCustomer').value
      });

      document.getElementById('saleCustomer').value = '';
      qtyInput.value = '1';
      discountInput.value = '0';

      populateProducts(selectedId);
      renderStatsAndChart();
      renderSalesHistory();
      LedgerUI.showToast(`Recorded sale of ${sale.quantity} × ${sale.productName} (${LedgerUI.formatMoney(sale.total)}).`, 'success');
    } catch (err) {
      LedgerUI.showToast(err.message, 'error');
    }
  });

  // Init defaults
  const settings = LedgerStore.getSettings();
  taxInput.value = settings.defaultTaxPct;
  dateInput.value = LedgerStore.todayISO();

  populateProducts();
  renderStatsAndChart();
  renderSalesHistory();
})();
