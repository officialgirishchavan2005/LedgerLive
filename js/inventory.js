(function () {
  'use strict';

  const { LedgerStore, LedgerUI } = window;
  LedgerUI.mountSidebar('inventory');

  const form = document.getElementById('inventoryForm');
  const editIdInput = document.getElementById('editProductId');
  const formTitle = document.getElementById('inventoryFormTitle');
  const saveBtn = document.getElementById('saveItemBtn');
  const cancelEditBtn = document.getElementById('cancelEditBtn');
  const searchInput = document.getElementById('searchInput');
  const stockFilter = document.getElementById('stockFilter');

  function getStockStatus(qty, threshold) {
    if (qty <= 0) return { key: 'out', label: 'Out of Stock', cls: 'badge-danger' };
    if (qty <= threshold) return { key: 'low', label: 'Low Stock', cls: 'badge-warning' };
    return { key: 'in', label: 'In Stock', cls: 'badge-success' };
  }

  function resetFormMode() {
    editIdInput.value = '';
    form.reset();
    formTitle.textContent = 'Add New Inventory Item';
    saveBtn.textContent = 'Add Item';
    cancelEditBtn.style.display = 'none';
  }

  function renderTables() {
    const products = LedgerStore.getProducts();
    const threshold = LedgerStore.getSettings().lowStockThreshold;
    const query = searchInput.value.trim().toLowerCase();
    const filter = stockFilter.value;

    const filtered = products.filter((p) => {
      const matchesText = !query ||
        p.name.toLowerCase().includes(query) ||
        p.sku.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query);
      if (!matchesText) return false;
      const status = getStockStatus(p.quantity, threshold).key;
      if (filter !== 'all' && status !== filter) return false;
      return true;
    });

    const invBody = document.getElementById('inventoryTableBody');
    if (filtered.length === 0) {
      invBody.innerHTML = '<tr><td colspan="9" class="empty-state">No matching inventory items found.</td></tr>';
    } else {
      invBody.innerHTML = filtered.map((p) => {
        const status = getStockStatus(p.quantity, threshold);
        return `
          <tr>
            <td><code>${LedgerUI.escapeHtml(p.sku)}</code></td>
            <td><strong>${LedgerUI.escapeHtml(p.name)}</strong></td>
            <td>${LedgerUI.escapeHtml(p.category)}</td>
            <td>${p.quantity}</td>
            <td>${LedgerUI.formatMoney(p.costPrice)}</td>
            <td>${LedgerUI.formatMoney(p.price)}</td>
            <td>${LedgerUI.formatMoney(p.quantity * p.price)}</td>
            <td><span class="badge ${status.cls}">${status.label}</span></td>
            <td style="display: flex; gap: 0.35rem;">
              <button type="button" class="btn btn-secondary btn-sm restock-btn" data-id="${LedgerUI.escapeHtml(p.id)}" title="Add 5 units">+5</button>
              <button type="button" class="btn btn-secondary btn-sm edit-btn" data-id="${LedgerUI.escapeHtml(p.id)}">Edit</button>
              <button type="button" class="btn btn-danger btn-sm delete-btn" data-id="${LedgerUI.escapeHtml(p.id)}">Delete</button>
            </td>
          </tr>
        `;
      }).join('');
    }

    const soldBody = document.getElementById('productsSoldBody');
    if (products.length === 0) {
      soldBody.innerHTML = '<tr><td colspan="5" class="empty-state">No products available.</td></tr>';
    } else {
      soldBody.innerHTML = products.map((p) => `
        <tr>
          <td><code>${LedgerUI.escapeHtml(p.sku)}</code></td>
          <td><strong>${LedgerUI.escapeHtml(p.name)}</strong></td>
          <td><strong>${p.sold || 0}</strong></td>
          <td>${p.quantity}</td>
          <td>${LedgerUI.formatMoney(p.price)}</td>
        </tr>
      `).join('');
    }
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    const editId = editIdInput.value;
    const payload = {
      name: document.getElementById('itemName').value,
      sku: document.getElementById('itemSku').value,
      category: document.getElementById('itemCategory').value,
      quantity: document.getElementById('itemQuantity').value,
      costPrice: document.getElementById('itemCost').value,
      price: document.getElementById('itemPrice').value
    };

    try {
      if (editId) {
        const updated = LedgerStore.updateProduct(editId, payload);
        LedgerUI.showToast(`Updated "${updated.name}".`, 'success');
      } else {
        const created = LedgerStore.addProduct(payload);
        LedgerUI.showToast(`Added "${created.name}" to inventory.`, 'success');
      }
      resetFormMode();
      renderTables();
    } catch (err) {
      LedgerUI.showToast(err.message, 'error');
    }
  });

  cancelEditBtn.addEventListener('click', resetFormMode);
  searchInput.addEventListener('input', renderTables);
  stockFilter.addEventListener('change', renderTables);

  document.getElementById('inventoryTableBody').addEventListener('click', function (e) {
    const restockBtn = e.target.closest('.restock-btn');
    if (restockBtn) {
      const id = restockBtn.getAttribute('data-id');
      const product = LedgerStore.adjustStock(id, 5);
      renderTables();
      LedgerUI.showToast(`Restocked +5 units of "${product.name}".`, 'success');
      return;
    }

    const editBtn = e.target.closest('.edit-btn');
    if (editBtn) {
      const id = editBtn.getAttribute('data-id');
      const product = LedgerStore.getProducts().find((p) => p.id === id);
      if (!product) return;
      editIdInput.value = product.id;
      document.getElementById('itemName').value = product.name;
      document.getElementById('itemSku').value = product.sku;
      document.getElementById('itemCategory').value = product.category;
      document.getElementById('itemQuantity').value = product.quantity;
      document.getElementById('itemCost').value = product.costPrice;
      document.getElementById('itemPrice').value = product.price;
      formTitle.textContent = `Editing: ${product.name}`;
      saveBtn.textContent = 'Save Changes';
      cancelEditBtn.style.display = 'inline-flex';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const deleteBtn = e.target.closest('.delete-btn');
    if (deleteBtn) {
      const id = deleteBtn.getAttribute('data-id');
      LedgerStore.deleteProduct(id);
      if (editIdInput.value === id) resetFormMode();
      renderTables();
      LedgerUI.showToast('Product removed from inventory.', 'warning');
    }
  });

  renderTables();
})();
