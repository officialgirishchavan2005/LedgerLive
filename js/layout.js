/**
 * LedgerUI — Shared sidebar, toast notifications, currency formatting, and XSS-safe escaping.
 */
(function (global) {
  'use strict';

  const NAV_ITEMS = [
    { key: 'dashboard', label: 'Dashboard', href: 'dashboard.html', icon: '📊' },
    { key: 'sales', label: 'Sales Entry', href: 'sales-entry.html', icon: '🧾' },
    { key: 'inventory', label: 'Inventory', href: 'inventory.html', icon: '📦' },
    { key: 'reports', label: 'Reports', href: 'reports.html', icon: '📑' },
    { key: 'settings', label: 'Settings', href: 'settings.html', icon: '⚙️' }
  ];

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatMoney(amount) {
    const settings = global.LedgerStore.getSettings();
    const sym = settings.currencySymbol || '₹';
    const num = Math.round((Number(amount) || 0) * 100) / 100;
    const locale = sym === '₹' ? 'en-IN' : 'en-US';
    const hasFraction = Math.abs(num % 1) > 0.001;
    return `${sym}${num.toLocaleString(locale, {
      minimumFractionDigits: hasFraction ? 2 : 0,
      maximumFractionDigits: 2
    })}`;
  }

  function ensureToastContainer() {
    let container = document.getElementById('toastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toastContainer';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    return container;
  }

  function showToast(message, type = 'success') {
    const container = ensureToastContainer();
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 3400);
  }

  function downloadFile(filename, content, mimeType = 'text/csv;charset=utf-8;') {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function mountSidebar(activeKey) {
    const sidebar = document.getElementById('sidebar');
    if (!sidebar) return;

    const settings = global.LedgerStore.getSettings();
    const session = global.LedgerStore.getSession();
    const displayUser = session ? session.username : 'Demo Mode';
    const avatarInitial = displayUser.charAt(0).toUpperCase();

    sidebar.innerHTML = `
      <div>
        <a href="index.html" class="sidebar-brand" title="Back to Landing Page">
          <div class="sidebar-brand-icon">LL</div>
          <div class="sidebar-brand-text">
            <span class="sidebar-brand-title">LedgerLive</span>
            <span class="sidebar-brand-sub">${escapeHtml(settings.businessName)}</span>
          </div>
        </a>
        <nav class="sidebar-nav" aria-label="Primary navigation">
          <ul>
            ${NAV_ITEMS.map((item) => `
              <li>
                <a href="${item.href}" class="${item.key === activeKey ? 'active' : ''}">
                  <span aria-hidden="true">${item.icon}</span>
                  <span>${item.label}</span>
                </a>
              </li>
            `).join('')}
          </ul>
        </nav>
      </div>
      <div class="sidebar-footer">
        <div class="user-chip">
          <div class="user-avatar">${escapeHtml(avatarInitial)}</div>
          <div>
            <div style="font-weight: 600;">${escapeHtml(displayUser)}</div>
            <div style="font-size: 0.72rem; color: #94a3b8;">Active Workspace</div>
          </div>
        </div>
        <button type="button" id="logoutBtn" class="logout-btn">Sign Out</button>
      </div>
    `;

    let backdrop = document.getElementById('sidebarBackdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'sidebarBackdrop';
      backdrop.className = 'sidebar-backdrop';
      document.body.appendChild(backdrop);
    }

    const toggleBtn = document.getElementById('sidebarToggle');
    const closeSidebar = () => {
      sidebar.classList.remove('open');
      backdrop.classList.remove('open');
    };

    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        sidebar.classList.toggle('open');
        backdrop.classList.toggle('open');
      });
    }

    backdrop.addEventListener('click', closeSidebar);

    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        global.LedgerStore.logout();
        window.location.href = 'login.html';
      });
    }
  }

  global.LedgerUI = {
    escapeHtml,
    formatMoney,
    showToast,
    downloadFile,
    mountSidebar
  };
})(window);
