(function () {
  'use strict';

  const { LedgerStore, LedgerUI } = window;
  LedgerUI.mountSidebar('dashboard');

  let salesChart = null;

  function stockBadge(qty, threshold) {
    if (qty <= 0) return '<span class="badge badge-danger">Out of Stock</span>';
    if (qty <= threshold) return '<span class="badge badge-warning">Low Stock</span>';
    return '<span class="badge badge-success">In Stock</span>';
  }

  function renderKPIs() {
    const kpi = LedgerStore.getKPIs();
    const settings = LedgerStore.getSettings();

    document.getElementById('kpiTotalSales').textContent = LedgerUI.formatMoney(kpi.totalSales);
    document.getElementById('kpiSalesMeta').textContent = `${kpi.salesCount} order(s) recorded`;

    document.getElementById('kpiInventoryValue').textContent = LedgerUI.formatMoney(kpi.inventoryValue);
    document.getElementById('kpiInventoryMeta').textContent = `${kpi.totalUnitsInStock} units across ${kpi.productCount} item(s)`;

    document.getElementById('kpiProfitToday').textContent = LedgerUI.formatMoney(kpi.todayProfit);
    document.getElementById('kpiTotalProfitMeta').textContent = `All-time profit: ${LedgerUI.formatMoney(kpi.totalProfit)}`;

    document.getElementById('kpiLowStock').textContent = String(kpi.lowStockCount);
    document.getElementById('kpiLowStockMeta').textContent = `Threshold: ≤ ${settings.lowStockThreshold} units`;
  }

  function renderChart() {
    const series = LedgerStore.getMonthlySeries(6);
    const chartType = document.getElementById('chartTypeSelect').value;
    const ctx = document.getElementById('salesChart').getContext('2d');

    if (salesChart) {
      salesChart.destroy();
    }

    salesChart = new Chart(ctx, {
      type: chartType,
      data: {
        labels: series.map((m) => m.label),
        datasets: [
          {
            label: 'Sales Revenue',
            data: series.map((m) => m.sales),
            backgroundColor: chartType === 'bar' ? 'rgba(37, 99, 235, 0.85)' : 'rgba(37, 99, 235, 0.14)',
            borderColor: '#2563eb',
            borderWidth: 2,
            borderRadius: chartType === 'bar' ? 6 : 0,
            tension: 0.35,
            fill: chartType === 'line'
          },
          {
            label: 'Net Profit',
            data: series.map((m) => m.profit),
            backgroundColor: chartType === 'bar' ? 'rgba(22, 163, 74, 0.85)' : 'rgba(22, 163, 74, 0.12)',
            borderColor: '#16a34a',
            borderWidth: 2,
            borderRadius: chartType === 'bar' ? 6 : 0,
            tension: 0.35,
            fill: chartType === 'line'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          tooltip: {
            callbacks: {
              label(context) {
                return `${context.dataset.label}: ${LedgerUI.formatMoney(context.raw)}`;
              }
            }
          }
        },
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

  function renderProductsTable() {
    const products = LedgerStore.getProducts().slice(0, 6);
    const threshold = LedgerStore.getSettings().lowStockThreshold;
    const tbody = document.getElementById('dashboardProductTable');

    if (products.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" class="empty-state">No products yet. Add your first product above.</td></tr>';
      return;
    }

    tbody.innerHTML = products.map((p) => `
      <tr>
        <td><code>${LedgerUI.escapeHtml(p.sku)}</code></td>
        <td><strong>${LedgerUI.escapeHtml(p.name)}</strong></td>
        <td>${LedgerUI.escapeHtml(p.category)}</td>
        <td>${p.quantity}</td>
        <td>${LedgerUI.formatMoney(p.price)}</td>
        <td>${stockBadge(p.quantity, threshold)}</td>
      </tr>
    `).join('');
  }

  function renderRecentSales() {
    const sales = LedgerStore.getSales().slice(0, 5);
    const tbody = document.getElementById('recentSalesTable');

    if (sales.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" class="empty-state">No sales recorded yet.</td></tr>';
      return;
    }

    tbody.innerHTML = sales.map((s) => `
      <tr>
        <td>${LedgerUI.escapeHtml(s.date)}</td>
        <td>${LedgerUI.escapeHtml(s.customerName)}</td>
        <td>${LedgerUI.escapeHtml(s.productName)}</td>
        <td>${s.quantity}</td>
        <td><strong>${LedgerUI.formatMoney(s.total)}</strong></td>
        <td style="color: var(--success); font-weight: 600;">${LedgerUI.formatMoney(s.profit)}</td>
        <td><span class="badge badge-info">${LedgerUI.escapeHtml(s.paymentMethod)}</span></td>
      </tr>
    `).join('');
  }

  function refreshAll() {
    renderKPIs();
    renderChart();
    renderProductsTable();
    renderRecentSales();
  }

  document.getElementById('chartTypeSelect').addEventListener('change', renderChart);

  document.getElementById('quickProductForm').addEventListener('submit', function (e) {
    e.preventDefault();
    try {
      const product = LedgerStore.addProduct({
        name: document.getElementById('productName').value,
        category: document.getElementById('productCategory').value,
        quantity: document.getElementById('productQuantity').value,
        price: document.getElementById('productPrice').value
      });
      e.target.reset();
      refreshAll();
      LedgerUI.showToast(`Added "${product.name}" to inventory.`, 'success');
    } catch (err) {
      LedgerUI.showToast(err.message, 'error');
    }
  });

  document.getElementById('exportForm').addEventListener('submit', function (e) {
    e.preventDefault();
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value;

    if (startDate && endDate && startDate > endDate) {
      LedgerUI.showToast('Start date cannot be after end date.', 'error');
      return;
    }

    const filtered = LedgerStore.filterSalesByDateRange(startDate, endDate);
    if (filtered.length === 0) {
      LedgerUI.showToast('No sales found for the selected date range.', 'warning');
      return;
    }

    const csv = LedgerStore.buildSalesCSV(filtered);
    const filename = `ledgerlive-sales-${startDate || 'all'}-to-${endDate || 'latest'}.csv`;
    LedgerUI.downloadFile(filename, csv);
    LedgerUI.showToast(`Exported ${filtered.length} sale(s) to CSV.`, 'success');
  });

  refreshAll();
})();
