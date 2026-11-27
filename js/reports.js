(function () {
  'use strict';

  const { LedgerStore, LedgerUI } = window;
  LedgerUI.mountSidebar('reports');

  const startInput = document.getElementById('filterStart');
  const endInput = document.getElementById('filterEnd');
  const paymentSelect = document.getElementById('filterPayment');

  function getFilteredSales() {
    const start = startInput.value;
    const end = endInput.value;
    const payment = paymentSelect.value;

    if (start && end && start > end) {
      LedgerUI.showToast('Start date cannot be later than end date.', 'error');
      return null;
    }

    return LedgerStore.filterSalesByDateRange(start, end).filter((s) => {
      return payment === 'all' || s.paymentMethod === payment;
    });
  }

  function renderReport() {
    const list = getFilteredSales();
    if (!list) return;

    const revenue = list.reduce((sum, s) => sum + (Number(s.total) || 0), 0);
    const tax = list.reduce((sum, s) => sum + (Number(s.taxAmount) || 0), 0);
    const profit = list.reduce((sum, s) => sum + (Number(s.profit) || 0), 0);

    document.getElementById('repOrders').textContent = String(list.length);
    document.getElementById('repRevenue').textContent = LedgerUI.formatMoney(revenue);
    document.getElementById('repTax').textContent = LedgerUI.formatMoney(tax);
    document.getElementById('repProfit').textContent = LedgerUI.formatMoney(profit);

    const start = startInput.value;
    const end = endInput.value;
    const rangeLabel = start || end
      ? `${start || 'Beginning'} → ${end || 'Today'}`
      : 'All Dates';
    document.getElementById('reportRangeLabel').textContent = rangeLabel;

    const tbody = document.getElementById('reportTableBody');
    if (list.length === 0) {
      tbody.innerHTML = '<tr><td colspan="11" class="empty-state">No transactions match the selected filters.</td></tr>';
      return;
    }

    tbody.innerHTML = list.map((s) => `
      <tr>
        <td><code>${LedgerUI.escapeHtml(s.id)}</code></td>
        <td>${LedgerUI.escapeHtml(s.date)}</td>
        <td>${LedgerUI.escapeHtml(s.customerName)}</td>
        <td><strong>${LedgerUI.escapeHtml(s.productName)}</strong></td>
        <td>${s.quantity}</td>
        <td>${LedgerUI.formatMoney(s.subtotal)}</td>
        <td>-${LedgerUI.formatMoney(s.discountAmount)}</td>
        <td>${LedgerUI.formatMoney(s.taxAmount)}</td>
        <td><strong>${LedgerUI.formatMoney(s.total)}</strong></td>
        <td style="color: var(--success); font-weight: 600;">${LedgerUI.formatMoney(s.profit)}</td>
        <td><span class="badge badge-info">${LedgerUI.escapeHtml(s.paymentMethod)}</span></td>
      </tr>
    `).join('');
  }

  document.getElementById('reportFilterForm').addEventListener('submit', function (e) {
    e.preventDefault();
    renderReport();
  });

  document.getElementById('resetFilterBtn').addEventListener('click', function () {
    startInput.value = '';
    endInput.value = '';
    paymentSelect.value = 'all';
    renderReport();
  });

  document.getElementById('exportCsvBtn').addEventListener('click', function () {
    const list = getFilteredSales();
    if (!list) return;
    if (list.length === 0) {
      LedgerUI.showToast('Cannot export: no matching sales records found.', 'warning');
      return;
    }
    const csv = LedgerStore.buildSalesCSV(list);
    const filename = `ledgerlive-report-${startInput.value || 'all'}-to-${endInput.value || 'latest'}.csv`;
    LedgerUI.downloadFile(filename, csv);
    LedgerUI.showToast(`Downloaded CSV with ${list.length} record(s).`, 'success');
  });

  document.getElementById('printReportBtn').addEventListener('click', function () {
    window.print();
  });

  renderReport();
})();
