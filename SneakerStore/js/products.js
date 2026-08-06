/**
 * products.js
 * Controlador del módulo CRUD de Tenis: crear, consultar, editar, eliminar,
 * buscar, filtrar y ordenar productos. Soporta vista de tarjetas y tabla.
 */

(function initProductsPage() {
  requireAuth();
  StorageService.init();
  initLayout('products');

  const state = {
    view: 'grid', // 'grid' | 'table'
    searchTerm: '',
    category: '',
    brand: '',
    sortBy: '',
    sortColumn: null,
    sortDirection: 'asc',
    deleteTargetId: null
  };

  const gridView = qs('#products-grid-view');
  const tableView = qs('#products-table-view');
  const tableBody = qs('#products-table-body');
  const emptyState = qs('#products-empty-state');
  const searchInput = qs('#search-input');
  const filterCategory = qs('#filter-category');
  const filterBrand = qs('#filter-brand');
  const sortSelect = qs('#sort-select');
  const viewToggleBtn = qs('#view-toggle-btn');
  const viewToggleIcon = qs('#view-toggle-icon');

  const productForm = qs('#product-form');
  const productModalTitle = qs('#product-modal-title');
  const productFormAlert = qs('#product-form-alert');
  const productFormAlertMessage = qs('#product-form-alert-message');

  const fields = {
    id: qs('#product-id'),
    brand: qs('#product-brand'),
    model: qs('#product-model'),
    category: qs('#product-category'),
    color: qs('#product-color'),
    size: qs('#product-size'),
    price: qs('#product-price'),
    quantity: qs('#product-quantity'),
    image: qs('#product-image'),
    description: qs('#product-description')
  };

  populateFilterOptions();
  render();

  /* ---------------------------------------------------------------- */
  /* Eventos                                                           */
  /* ---------------------------------------------------------------- */

  qs('#add-product-btn').addEventListener('click', () => openCreateModal());

  searchInput.addEventListener(
    'input',
    debounce((event) => {
      state.searchTerm = event.target.value;
      render();
    }, 250)
  );

  filterCategory.addEventListener('change', (event) => {
    state.category = event.target.value;
    render();
  });

  filterBrand.addEventListener('change', (event) => {
    state.brand = event.target.value;
    render();
  });

  sortSelect.addEventListener('change', (event) => {
    state.sortBy = event.target.value;
    render();
  });

  viewToggleBtn.addEventListener('click', () => {
    state.view = state.view === 'grid' ? 'table' : 'grid';
    viewToggleIcon.className = state.view === 'grid' ? 'fa-solid fa-table-list' : 'fa-solid fa-grip';
    render();
  });

  qsa('.data-table thead th[data-sort]').forEach((th) => {
    th.addEventListener('click', () => {
      const column = th.dataset.sort;
      if (state.sortColumn === column) {
        state.sortDirection = state.sortDirection === 'asc' ? 'desc' : 'asc';
      } else {
        state.sortColumn = column;
        state.sortDirection = 'asc';
      }
      render();
    });
  });

  productForm.addEventListener('submit', handleFormSubmit);

  qs('#confirm-delete-btn').addEventListener('click', handleConfirmDelete);

  /* ---------------------------------------------------------------- */
  /* Render principal                                                  */
  /* ---------------------------------------------------------------- */

  function getFilteredProducts() {
    let products = StorageService.products.search(state.searchTerm);
    products = products.filter((product) => {
      if (state.category && product.category !== state.category) return false;
      if (state.brand && product.brand !== state.brand) return false;
      return true;
    });

    if (state.sortBy) {
      products = StorageService.products.sort(products, state.sortBy);
    }

    if (state.sortColumn) {
      products = sortByColumn(products, state.sortColumn, state.sortDirection);
    }

    return products;
  }

  function sortByColumn(products, column, direction) {
    const sorted = [...products];
    const factor = direction === 'asc' ? 1 : -1;
    sorted.sort((a, b) => {
      switch (column) {
        case 'name':
          return factor * a.model.localeCompare(b.model);
        case 'category':
          return factor * a.category.localeCompare(b.category);
        case 'color':
          return factor * a.color.localeCompare(b.color);
        case 'price':
          return factor * (a.price - b.price);
        case 'stock':
          return factor * (a.quantity - b.quantity);
        default:
          return 0;
      }
    });
    return sorted;
  }

  function render() {
    const products = getFilteredProducts();

    gridView.classList.toggle('hidden', state.view !== 'grid');
    tableView.classList.toggle('hidden', state.view !== 'table');
    emptyState.classList.toggle('hidden', products.length > 0);

    if (state.view === 'grid') {
      renderGrid(products);
    } else {
      renderTable(products);
    }
  }

  function renderGrid(products) {
    gridView.innerHTML = products.map(productCardTemplate).join('');
    attachRowActions(gridView);
  }

  function renderTable(products) {
    tableBody.innerHTML = products.map(productRowTemplate).join('');
    attachRowActions(tableBody);
  }

  function stockBadge(quantity) {
    if (quantity <= 0) return '<span class="badge badge--danger">Agotado</span>';
    if (quantity <= 5) return `<span class="badge badge--warning">${quantity} unid.</span>`;
    return `<span class="badge badge--success">${quantity} unid.</span>`;
  }

  function productCardTemplate(product) {
    return `
      <article class="product-card" data-testid="product-card" data-product-id="${product.id}">
        <div class="product-card__image">
          <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.model)}" />
          <div class="product-card__stock-tag">${stockBadge(product.quantity)}</div>
        </div>
        <div class="product-card__body">
          <span class="product-card__brand">${escapeHtml(product.brand)}</span>
          <h4 class="product-card__model">${escapeHtml(product.model)}</h4>
          <div class="product-card__meta">
            <span><i class="fa-solid fa-tag"></i> ${escapeHtml(product.category)}</span>
            <span><i class="fa-solid fa-ruler"></i> Talla ${escapeHtml(String(product.size))}</span>
          </div>
          <div class="product-card__price">${formatCurrency(product.price)}</div>
        </div>
        <div class="product-card__actions">
          <button class="btn btn--secondary btn--sm" data-action="view" data-testid="view-product-btn" title="Ver detalle">
            <i class="fa-solid fa-eye"></i>
          </button>
          <button class="btn btn--secondary btn--sm" data-action="edit" data-testid="edit-product-btn" title="Editar">
            <i class="fa-solid fa-pen"></i>
          </button>
          <button class="btn btn--danger btn--sm" data-action="delete" data-testid="delete-product-btn" title="Eliminar">
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>
      </article>`;
  }

  function productRowTemplate(product) {
    return `
      <tr data-testid="product-row" data-product-id="${product.id}">
        <td><img class="table-thumb" src="${escapeHtml(product.image)}" alt="${escapeHtml(product.model)}" /></td>
        <td>
          <strong>${escapeHtml(product.brand)} ${escapeHtml(product.model)}</strong>
        </td>
        <td>${escapeHtml(product.category)}</td>
        <td>${escapeHtml(product.color)}</td>
        <td>${escapeHtml(String(product.size))}</td>
        <td>${formatCurrency(product.price)}</td>
        <td>${stockBadge(product.quantity)}</td>
        <td>
          <div class="cell-actions">
            <button class="btn btn--secondary btn--sm" data-action="view" data-testid="view-product-btn" title="Ver detalle">
              <i class="fa-solid fa-eye"></i>
            </button>
            <button class="btn btn--secondary btn--sm" data-action="edit" data-testid="edit-product-btn" title="Editar">
              <i class="fa-solid fa-pen"></i>
            </button>
            <button class="btn btn--danger btn--sm" data-action="delete" data-testid="delete-product-btn" title="Eliminar">
              <i class="fa-solid fa-trash"></i>
            </button>
          </div>
        </td>
      </tr>`;
  }

  function attachRowActions(container) {
    qsa('[data-action]', container).forEach((btn) => {
      const card = btn.closest('[data-product-id]');
      const productId = card.dataset.productId;
      btn.addEventListener('click', () => {
        const action = btn.dataset.action;
        if (action === 'view') openViewModal(productId);
        if (action === 'edit') openEditModal(productId);
        if (action === 'delete') openDeleteModal(productId);
      });
    });
  }

  /* ---------------------------------------------------------------- */
  /* Filtros: opciones dinámicas                                       */
  /* ---------------------------------------------------------------- */

  function populateFilterOptions() {
    const categories = StorageService.products.getDistinctCategories();
    const brands = StorageService.products.getDistinctBrands();

    filterCategory.innerHTML =
      '<option value="">Todas las categorías</option>' +
      categories.map((cat) => `<option value="${escapeHtml(cat)}">${escapeHtml(cat)}</option>`).join('');

    filterBrand.innerHTML =
      '<option value="">Todas las marcas</option>' +
      brands.map((brand) => `<option value="${escapeHtml(brand)}">${escapeHtml(brand)}</option>`).join('');
  }

  /* ---------------------------------------------------------------- */
  /* Modal: Crear / Editar                                             */
  /* ---------------------------------------------------------------- */

  function clearFormErrors() {
    Object.keys(fields).forEach((key) => {
      const errorEl = document.getElementById(`product-${key}-error`);
      if (errorEl) errorEl.textContent = '';
      if (fields[key]) fields[key].classList.remove('is-invalid');
    });
    productFormAlert.classList.add('hidden');
  }

  function fillForm(product) {
    fields.id.value = product ? product.id : '';
    fields.brand.value = product ? product.brand : '';
    fields.model.value = product ? product.model : '';
    fields.category.value = product ? product.category : '';
    fields.color.value = product ? product.color : '';
    fields.size.value = product ? product.size : '';
    fields.price.value = product ? product.price : '';
    fields.quantity.value = product ? product.quantity : '';
    fields.image.value = product ? product.image : '';
    fields.description.value = product ? product.description : '';
  }

  function openCreateModal() {
    clearFormErrors();
    fillForm(null);
    productModalTitle.textContent = 'Nuevo Tenis';
    openModal('modal-product-form');
    fields.brand.focus();
  }

  function openEditModal(id) {
    const product = StorageService.products.getById(id);
    if (!product) return;
    clearFormErrors();
    fillForm(product);
    productModalTitle.textContent = 'Editar Tenis';
    openModal('modal-product-form');
  }

  function openViewModal(id) {
    const product = StorageService.products.getById(id);
    if (!product) return;

    qs('#product-view-body').innerHTML = `
      <div class="product-card__image" style="height:200px; border-radius:14px; margin-bottom:16px;">
        <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.model)}" />
      </div>
      <h4 class="product-card__model" style="font-size:19px;">${escapeHtml(product.brand)} ${escapeHtml(product.model)}</h4>
      <p class="text-muted" style="margin:10px 0;">${escapeHtml(product.description)}</p>
      <div class="invoice__row"><span>Categoría</span><strong>${escapeHtml(product.category)}</strong></div>
      <div class="invoice__row"><span>Color</span><strong>${escapeHtml(product.color)}</strong></div>
      <div class="invoice__row"><span>Talla</span><strong>${escapeHtml(String(product.size))}</strong></div>
      <div class="invoice__row"><span>Precio</span><strong>${formatCurrency(product.price)}</strong></div>
      <div class="invoice__row"><span>Cantidad disponible</span><strong>${product.quantity}</strong></div>
      <div class="invoice__row"><span>Registrado</span><strong>${formatDate(product.createdAt)}</strong></div>
    `;
    openModal('modal-product-view');
  }

  function openDeleteModal(id) {
    const product = StorageService.products.getById(id);
    if (!product) return;
    state.deleteTargetId = id;
    qs('#delete-confirm-message').textContent = `¿Estás seguro de que deseas eliminar "${product.brand} ${product.model}"? Esta acción no se puede deshacer.`;
    openModal('modal-product-delete');
  }

  function handleFormSubmit(event) {
    event.preventDefault();
    clearFormErrors();

    const data = {
      brand: fields.brand.value.trim(),
      model: fields.model.value.trim(),
      category: fields.category.value,
      color: fields.color.value.trim(),
      size: fields.size.value.trim(),
      price: fields.price.value.trim(),
      quantity: fields.quantity.value.trim(),
      description: fields.description.value.trim(),
      image: fields.image.value.trim()
    };

    const errors = ValidationService.validateProductForm(data);
    if (errors.length > 0) {
      showFieldErrors(data);
      productFormAlertMessage.textContent = errors[0];
      productFormAlert.classList.remove('hidden');
      return;
    }

    const id = fields.id.value;
    if (id) {
      StorageService.products.update(id, data);
      showToast('Producto actualizado correctamente.', 'success');
    } else {
      StorageService.products.create(data);
      showToast('Producto creado correctamente.', 'success');
    }

    closeModal('modal-product-form');
    populateFilterOptions();
    render();
  }

  function showFieldErrors(data) {
    const checks = [
      ['brand', ValidationService.required(data.brand, 'La marca')],
      ['model', ValidationService.required(data.model, 'El modelo')],
      ['category', ValidationService.required(data.category, 'La categoría')],
      ['color', ValidationService.required(data.color, 'El color')],
      ['size', ValidationService.isPositiveInteger(data.size, 'La talla')],
      ['price', ValidationService.isPositiveNumber(data.price, 'El precio')],
      ['quantity', ValidationService.isNonNegativeInteger(data.quantity, 'La cantidad')],
      ['description', ValidationService.required(data.description, 'La descripción')]
    ];

    checks.forEach(([key, result]) => {
      if (!result.valid) {
        const errorEl = document.getElementById(`product-${key}-error`);
        if (errorEl) errorEl.textContent = result.message;
        if (fields[key]) fields[key].classList.add('is-invalid');
      }
    });
  }

  function handleConfirmDelete() {
    if (!state.deleteTargetId) return;
    StorageService.products.delete(state.deleteTargetId);
    showToast('Producto eliminado correctamente.', 'success');
    state.deleteTargetId = null;
    closeModal('modal-product-delete');
    populateFilterOptions();
    render();
  }
})();
