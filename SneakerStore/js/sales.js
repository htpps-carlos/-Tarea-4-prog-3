/**
 * sales.js
 * Controlador del módulo de Ventas: registro de ventas, cálculo de
 * subtotal/ITBIS/total, actualización automática de inventario y
 * generación de factura.
 */

(function initSalesPage() {
  requireAuth();
  StorageService.init();
  initLayout('sales');

  const state = { searchTerm: '' };

  const tableBody = qs('#sales-table-body');
  const emptyState = qs('#sales-empty-state');
  const searchInput = qs('#sales-search-input');

  const saleForm = qs('#sale-form');
  const saleFormAlert = qs('#sale-form-alert');
  const saleFormAlertMessage = qs('#sale-form-alert-message');
  const customerInput = qs('#sale-customer');
  const productSelect = qs('#sale-product');
  const quantityInput = qs('#sale-quantity');
  const stockHint = qs('#sale-stock-hint');

  const previewSubtotal = qs('#preview-subtotal');
  const previewItbis = qs('#preview-itbis');
  const previewTotal = qs('#preview-total');

  renderStats();
  populateProductOptions();
  renderTable();

  /* ---------------------------------------------------------------- */
  /* Eventos                                                            */
  /* ---------------------------------------------------------------- */

  qs('#new-sale-btn').addEventListener('click', openSaleModal);

  searchInput.addEventListener(
    'input',
    debounce((event) => {
      state.searchTerm = event.target.value;
      renderTable();
    }, 250)
  );

  productSelect.addEventListener('change', updateStockHintAndPreview);
  quantityInput.addEventListener('input', updateStockHintAndPreview);

  saleForm.addEventListener('submit', handleSaleSubmit);

  /* ---------------------------------------------------------------- */
  /* Render                                                            */
  /* ---------------------------------------------------------------- */

  function renderStats() {
    qs('#stat-sales-count').textContent = StorageService.sales.getTotalSalesCount();
    qs('#stat-sales-revenue').textContent = formatCurrency(StorageService.sales.getTotalRevenue());
  }

  function getFilteredSales() {
    const term = state.searchTerm.trim().toLowerCase();
    const sales = [...StorageService.sales.getAll()].sort((a, b) => new Date(b.date) - new Date(a.date));
    if (!term) return sales;
    return sales.filter((sale) =>
      [sale.saleNumber, sale.customer, sale.productName].join(' ').toLowerCase().includes(term)
    );
  }

  function renderTable() {
    const sales = getFilteredSales();
    emptyState.classList.toggle('hidden', sales.length > 0);
    tableBody.innerHTML = sales.map(saleRowTemplate).join('');

    qsa('[data-action="print-invoice"]', tableBody).forEach((btn) => {
      btn.addEventListener('click', () => {
        const saleId = btn.closest('tr').dataset.saleId;
        const sale = StorageService.sales.getById(saleId);
        if (sale) showInvoice(sale);
      });
    });
  }

  function saleRowTemplate(sale) {
    return `
      <tr data-testid="sale-row" data-sale-id="${sale.id}">
        <td><strong>${escapeHtml(sale.saleNumber)}</strong></td>
        <td>${escapeHtml(sale.customer)}</td>
        <td>${escapeHtml(sale.productName)}</td>
        <td>${sale.quantity}</td>
        <td>${formatCurrency(sale.unitPrice)}</td>
        <td>${formatCurrency(sale.subtotal)}</td>
        <td>${formatCurrency(sale.itbis)}</td>
        <td><strong>${formatCurrency(sale.total)}</strong></td>
        <td>${formatDate(sale.date)}</td>
        <td>
          <button class="btn btn--secondary btn--sm" data-action="print-invoice" data-testid="print-invoice-btn" title="Ver factura">
            <i class="fa-solid fa-file-invoice"></i>
          </button>
        </td>
      </tr>`;
  }

  /* ---------------------------------------------------------------- */
  /* Modal: Nueva venta                                                 */
  /* ---------------------------------------------------------------- */

  function populateProductOptions() {
    const products = StorageService.products.getAll();
    productSelect.innerHTML =
      '<option value="">Selecciona un producto</option>' +
      products
        .map(
          (product) =>
            `<option value="${product.id}" data-price="${product.price}" data-stock="${product.quantity}">
              ${escapeHtml(product.brand)} ${escapeHtml(product.model)} (Talla ${escapeHtml(String(product.size))}) — Stock: ${product.quantity}
            </option>`
        )
        .join('');
  }

  function clearSaleFormErrors() {
    ['customer', 'product', 'quantity'].forEach((key) => {
      const errorEl = document.getElementById(`sale-${key}-error`);
      if (errorEl) errorEl.textContent = '';
    });
    customerInput.classList.remove('is-invalid');
    productSelect.classList.remove('is-invalid');
    quantityInput.classList.remove('is-invalid');
    saleFormAlert.classList.add('hidden');
  }

  function openSaleModal() {
    clearSaleFormErrors();
    saleForm.reset();
    populateProductOptions();
    stockHint.textContent = '';
    updatePreview(0, 0);
    openModal('modal-sale-form');
    customerInput.focus();
  }

  function getSelectedOption() {
    return productSelect.options[productSelect.selectedIndex];
  }

  function updateStockHintAndPreview() {
    const option = getSelectedOption();
    const stock = option && option.value ? Number(option.dataset.stock) : null;
    const price = option && option.value ? Number(option.dataset.price) : 0;
    const quantity = Number(quantityInput.value) || 0;

    if (stock !== null) {
      stockHint.textContent = `Stock disponible: ${stock} unidad(es).`;
      stockHint.style.color = stock === 0 ? 'var(--color-danger)' : '';
    } else {
      stockHint.textContent = '';
    }

    updatePreview(price, quantity);
  }

  function updatePreview(unitPrice, quantity) {
    const subtotal = unitPrice * quantity;
    const itbis = subtotal * StorageService.ITBIS_RATE;
    const total = subtotal + itbis;
    previewSubtotal.textContent = formatCurrency(subtotal);
    previewItbis.textContent = formatCurrency(itbis);
    previewTotal.textContent = formatCurrency(total);
  }

  function handleSaleSubmit(event) {
    event.preventDefault();
    clearSaleFormErrors();

    const option = getSelectedOption();
    const data = {
      customer: customerInput.value.trim(),
      productId: productSelect.value,
      quantity: quantityInput.value.trim()
    };
    const availableStock = option && option.value ? Number(option.dataset.stock) : undefined;

    const errors = ValidationService.validateSaleForm(data, availableStock);
    if (errors.length > 0) {
      showSaleFieldErrors(data, availableStock);
      saleFormAlertMessage.textContent = errors[0];
      saleFormAlert.classList.remove('hidden');
      return;
    }

    const result = StorageService.sales.create({
      customer: data.customer,
      productId: data.productId,
      quantity: Number(data.quantity)
    });

    if (!result.success) {
      saleFormAlertMessage.textContent = result.message;
      saleFormAlert.classList.remove('hidden');
      showToast(result.message, 'error');
      return;
    }

    closeModal('modal-sale-form');
    showToast(`Venta ${result.sale.saleNumber} registrada correctamente.`, 'success');

    renderStats();
    populateProductOptions();
    renderTable();
    showInvoice(result.sale);
  }

  function showSaleFieldErrors(data, availableStock) {
    const customerCheck = ValidationService.required(data.customer, 'El cliente');
    if (!customerCheck.valid) {
      qs('#sale-customer-error').textContent = customerCheck.message;
      customerInput.classList.add('is-invalid');
    }

    const productCheck = ValidationService.required(data.productId, 'El producto');
    if (!productCheck.valid) {
      qs('#sale-product-error').textContent = productCheck.message;
      productSelect.classList.add('is-invalid');
    }

    const quantityCheck = ValidationService.isPositiveInteger(data.quantity, 'La cantidad');
    if (!quantityCheck.valid) {
      qs('#sale-quantity-error').textContent = quantityCheck.message;
      quantityInput.classList.add('is-invalid');
    } else if (availableStock !== undefined && Number(data.quantity) > availableStock) {
      qs('#sale-quantity-error').textContent = `Stock insuficiente. Solo hay ${availableStock} unidad(es) disponible(s).`;
      quantityInput.classList.add('is-invalid');
    }
  }

  /* ---------------------------------------------------------------- */
  /* Factura                                                            */
  /* ---------------------------------------------------------------- */

  function showInvoice(sale) {
    qs('#invoice-content').innerHTML = `
      <div class="invoice__header">
        <div class="invoice__brand"><i class="fa-solid fa-shoe-prints"></i> SneakerStore</div>
        <div class="invoice__meta">
          <div>${escapeHtml(sale.saleNumber)}</div>
          <div>${formatDate(sale.date)}</div>
        </div>
      </div>
      <div class="invoice__row"><span>Cliente</span><strong>${escapeHtml(sale.customer)}</strong></div>
      <div class="invoice__row"><span>Producto</span><strong>${escapeHtml(sale.productName)}</strong></div>
      <div class="invoice__row"><span>Cantidad</span><strong>${sale.quantity}</strong></div>
      <div class="invoice__row"><span>Precio unitario</span><strong>${formatCurrency(sale.unitPrice)}</strong></div>
      <div class="invoice__row"><span>Subtotal</span><strong>${formatCurrency(sale.subtotal)}</strong></div>
      <div class="invoice__row"><span>ITBIS (18%)</span><strong>${formatCurrency(sale.itbis)}</strong></div>
      <div class="invoice__row invoice__row--total"><span>Total</span><strong>${formatCurrency(sale.total)}</strong></div>
    `;
    openModal('modal-invoice');
  }
})();
