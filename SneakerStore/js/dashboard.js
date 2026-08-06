/**
 * dashboard.js
 * Controlador de la página de Dashboard: calcula y renderiza estadísticas.
 */

(function initDashboardPage() {
  requireAuth();
  StorageService.init();
  initLayout('dashboard');

  renderWelcomeMessage();
  renderStats();
  renderLatestProducts();
  renderLatestSales();

  function renderWelcomeMessage() {
    const session = StorageService.session.getSession();
    const messageEl = qs('#welcome-message');
    if (session && messageEl) {
      messageEl.textContent = `¡Bienvenido, ${session.username}! Sesión iniciada correctamente.`;
    }
  }

  function renderStats() {
    const products = StorageService.products.getAll();
    const totalModels = products.length;
    const totalInventory = StorageService.products.getTotalUnitsInStock();
    const inventoryValue = StorageService.products.getInventoryValue();
    const totalSales = StorageService.sales.getTotalSalesCount();
    const totalRevenue = StorageService.sales.getTotalRevenue();

    qs('#stat-total-models').textContent = totalModels;
    qs('#stat-total-inventory').textContent = totalInventory;
    qs('#stat-inventory-value').textContent = formatCurrency(inventoryValue);
    qs('#stat-total-sales').textContent = totalSales;
    qs('#stat-total-revenue').textContent = formatCurrency(totalRevenue);
  }

  function renderLatestProducts() {
    const container = qs('#latest-products-list');
    const products = [...StorageService.products.getAll()]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5);

    if (products.length === 0) {
      container.innerHTML = emptyState('fa-shoe-prints', 'Aún no hay productos registrados.');
      return;
    }

    container.innerHTML = products
      .map(
        (product) => `
        <div class="latest-product-item">
          <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.model)}" />
          <div class="latest-product-item__info">
            <div class="latest-product-item__name">${escapeHtml(product.brand)} ${escapeHtml(product.model)}</div>
            <div class="latest-product-item__meta">${escapeHtml(product.category)} &middot; Talla ${escapeHtml(String(product.size))}</div>
          </div>
          <div class="latest-product-item__price">${formatCurrency(product.price)}</div>
        </div>`
      )
      .join('');
  }

  function renderLatestSales() {
    const container = qs('#latest-sales-list');
    const sales = StorageService.sales.getLatest(5);

    if (sales.length === 0) {
      container.innerHTML = emptyState('fa-receipt', 'Aún no se han registrado ventas.');
      return;
    }

    container.innerHTML = sales
      .map(
        (sale) => `
        <div class="latest-product-item">
          <div class="latest-product-item__info">
            <div class="latest-product-item__name">${escapeHtml(sale.saleNumber)} &middot; ${escapeHtml(sale.customer)}</div>
            <div class="latest-product-item__meta">${escapeHtml(sale.productName)} &middot; ${formatDate(sale.date)}</div>
          </div>
          <div class="latest-product-item__price">${formatCurrency(sale.total)}</div>
        </div>`
      )
      .join('');
  }

  function emptyState(icon, message) {
    return `
      <div class="empty-state">
        <i class="fa-solid ${icon}"></i>
        <p>${escapeHtml(message)}</p>
      </div>`;
  }
})();
