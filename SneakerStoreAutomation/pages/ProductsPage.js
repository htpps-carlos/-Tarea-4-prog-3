/**
 * pages/ProductsPage.js
 * Page Object del módulo de Inventario / CRUD de Tenis (products.html).
 */

const { By } = require('selenium-webdriver');
const BasePage = require('./BasePage');

class ProductsPage extends BasePage {
  constructor(driver) {
    super(driver);
    this.locators = {
      searchInput: this.byTestId('search-input'),
      filterCategory: this.byTestId('filter-category'),
      filterBrand: this.byTestId('filter-brand'),
      sortSelect: this.byTestId('sort-select'),
      viewToggleButton: this.byTestId('view-toggle-btn'),
      addProductButton: this.byTestId('add-product-btn'),
      gridView: this.byTestId('products-grid-view'),
      tableView: this.byTestId('products-table-view'),
      tableBody: this.byTestId('products-table-body'),
      emptyState: this.byTestId('products-empty-state'),

      // Modal crear/editar
      productModalTitle: this.byTestId('product-modal-title'),
      productModalClose: this.byTestId('product-modal-close'),
      formAlert: this.byTestId('product-form-alert'),
      brandInput: this.byTestId('product-brand-input'),
      modelInput: this.byTestId('product-model-input'),
      categoryInput: this.byTestId('product-category-input'),
      colorInput: this.byTestId('product-color-input'),
      sizeInput: this.byTestId('product-size-input'),
      priceInput: this.byTestId('product-price-input'),
      quantityInput: this.byTestId('product-quantity-input'),
      imageInput: this.byTestId('product-image-input'),
      descriptionInput: this.byTestId('product-description-input'),
      formSubmit: this.byTestId('product-form-submit'),

      // Modal ver detalle
      viewBody: this.byTestId('product-view-body'),

      // Modal eliminar
      deleteConfirmMessage: this.byTestId('delete-confirm-message'),
      confirmDeleteButton: this.byTestId('confirm-delete-btn')
    };
  }

  async visit() {
    await this.open('/products.html');
  }

  /* ------------------------------------------------------------ */
  /* Búsqueda / filtros / orden                                     */
  /* ------------------------------------------------------------ */

  async search(term) {
    await this.type(this.locators.searchInput, term);
    await this.driver.sleep(400); // debounce del buscador (250ms) + margen
  }

  async filterByCategory(category) {
    await this.selectByValue(this.locators.filterCategory, category);
  }

  async filterByBrand(brand) {
    await this.selectByValue(this.locators.filterBrand, brand);
  }

  async sortBy(sortValue) {
    await this.selectByValue(this.locators.sortSelect, sortValue);
  }

  async switchToTableView() {
    const isTableVisible = await this.isDisplayed(this.locators.tableView, 1000);
    if (!isTableVisible) {
      await this.click(this.locators.viewToggleButton);
    }
  }

  async switchToGridView() {
    const isGridVisible = await this.isDisplayed(this.locators.gridView, 1000);
    if (!isGridVisible) {
      await this.click(this.locators.viewToggleButton);
    }
  }

  async isEmptyStateVisible() {
    return this.isDisplayed(this.locators.emptyState, 2000);
  }

  async getVisibleProductCardsCount() {
    const cards = await this.driver.findElements(By.css('[data-testid="product-card"]'));
    return cards.length;
  }

  /* ------------------------------------------------------------ */
  /* Crear / Editar                                                  */
  /* ------------------------------------------------------------ */

  async openCreateModal() {
    await this.click(this.locators.addProductButton);
    await this.waitForModalOpen('modal-product-form');
  }

  async fillForm(product) {
    if (product.brand !== undefined) await this.type(this.locators.brandInput, product.brand);
    if (product.model !== undefined) await this.type(this.locators.modelInput, product.model);
    if (product.category !== undefined && product.category !== '') {
      await this.selectByVisibleText(this.locators.categoryInput, product.category);
    }
    if (product.color !== undefined) await this.type(this.locators.colorInput, product.color);
    if (product.size !== undefined) await this.type(this.locators.sizeInput, String(product.size));
    if (product.price !== undefined) await this.type(this.locators.priceInput, String(product.price));
    if (product.quantity !== undefined) await this.type(this.locators.quantityInput, String(product.quantity));
    if (product.image !== undefined) await this.type(this.locators.imageInput, product.image);
    if (product.description !== undefined) await this.type(this.locators.descriptionInput, product.description);
  }

  async submitForm() {
    await this.click(this.locators.formSubmit);
  }

  async createProduct(product) {
    await this.openCreateModal();
    await this.fillForm(product);
    await this.submitForm();
  }

  async getFormAlertMessage() {
    return this.getText(this.locators.formAlert);
  }

  async getFieldError(fieldKey) {
    return this.getText(By.id(`product-${fieldKey}-error`));
  }

  /* ------------------------------------------------------------ */
  /* Localizar tarjetas / filas por texto visible                    */
  /* ------------------------------------------------------------ */

  cardByTextLocator(text) {
    return By.xpath(`//*[@data-testid="product-card"][.//*[contains(text(), "${text}")]]`);
  }

  rowByTextLocator(text) {
    return By.xpath(`//tr[@data-testid="product-row"][td[contains(., "${text}")]]`);
  }

  async findProductElement(text) {
    const isTableVisible = await this.isDisplayed(this.locators.tableView, 1000);
    const locator = isTableVisible ? this.rowByTextLocator(text) : this.cardByTextLocator(text);
    return this.waitVisible(locator);
  }

  async isProductPresent(text) {
    const isTableVisible = await this.isDisplayed(this.locators.tableView, 1000);
    const locator = isTableVisible ? this.rowByTextLocator(text) : this.cardByTextLocator(text);
    const elements = await this.driver.findElements(locator);
    return elements.length > 0;
  }

  async viewProductByText(text) {
    const card = await this.findProductElement(text);
    const viewBtn = await card.findElement(By.css('[data-action="view"]'));
    await viewBtn.click();
    await this.waitForModalOpen('modal-product-view');
  }

  async editProductByText(text) {
    const card = await this.findProductElement(text);
    const editBtn = await card.findElement(By.css('[data-action="edit"]'));
    await editBtn.click();
    await this.waitForModalOpen('modal-product-form');
  }

  async deleteProductByText(text) {
    const card = await this.findProductElement(text);
    const deleteBtn = await card.findElement(By.css('[data-action="delete"]'));
    await deleteBtn.click();
    await this.waitForModalOpen('modal-product-delete');
  }

  async confirmDelete() {
    await this.click(this.locators.confirmDeleteButton);
    await this.waitForModalClosed('modal-product-delete');
  }

  async getViewDetailText() {
    return this.getText(this.locators.viewBody);
  }
}

module.exports = ProductsPage;
