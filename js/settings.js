(function () {
  'use strict';

  const { LedgerStore, LedgerUI } = window;
  LedgerUI.mountSidebar('settings');

  function populateForm() {
    const s = LedgerStore.getSettings();
    document.getElementById('setBusinessName').value = s.businessName;
    document.getElementById('setCurrency').value = s.currencySymbol;
    document.getElementById('setDefaultTax').value = s.defaultTaxPct;
    document.getElementById('setLowStock').value = s.lowStockThreshold;
    document.getElementById('setUsername').value = s.username;
    document.getElementById('setPassword').value = s.password;
  }

  document.getElementById('settingsForm').addEventListener('submit', function (e) {
    e.preventDefault();
    const businessName = document.getElementById('setBusinessName').value.trim();
    const username = document.getElementById('setUsername').value.trim();
    const password = document.getElementById('setPassword').value;

    if (!businessName || !username || !password) {
      LedgerUI.showToast('Business name, username, and password are required.', 'error');
      return;
    }

    LedgerStore.updateSettings({
      businessName,
      currencySymbol: document.getElementById('setCurrency').value,
      defaultTaxPct: Math.max(0, Number(document.getElementById('setDefaultTax').value) || 0),
      lowStockThreshold: Math.max(1, Math.floor(Number(document.getElementById('setLowStock').value) || 10)),
      username,
      password
    });

    LedgerUI.mountSidebar('settings');
    LedgerUI.showToast('Settings saved successfully.', 'success');
  });

  document.getElementById('backupJsonBtn').addEventListener('click', function () {
    const json = LedgerStore.exportJSON();
    LedgerUI.downloadFile(`ledgerlive-backup-${LedgerStore.todayISO()}.json`, json, 'application/json');
    LedgerUI.showToast('Backup JSON downloaded.', 'success');
  });

  document.getElementById('restoreJsonInput').addEventListener('change', function (e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function () {
      try {
        LedgerStore.importJSON(reader.result);
        populateForm();
        LedgerUI.mountSidebar('settings');
        LedgerUI.showToast('Workspace restored from backup.', 'success');
      } catch (err) {
        LedgerUI.showToast(err.message || 'Invalid JSON backup.', 'error');
      }
    };
    reader.readAsText(file);
  });

  document.getElementById('resetDemoBtn').addEventListener('click', function () {
    LedgerStore.resetDemoData();
    populateForm();
    LedgerUI.mountSidebar('settings');
    LedgerUI.showToast('Demo sample data restored.', 'success');
  });

  document.getElementById('clearDataBtn').addEventListener('click', function () {
    if (!confirm('Clear all products and sales records? Settings will be kept.')) return;
    LedgerStore.clearAllData();
    LedgerUI.showToast('All products and sales cleared.', 'warning');
  });

  populateForm();
})();
