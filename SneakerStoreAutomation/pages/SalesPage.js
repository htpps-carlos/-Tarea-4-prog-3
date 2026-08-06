/**
 * pages/SalesPage.js
 * Page Object del módulo de Ventas (sales.html).
 */

const { By } = require('selenium-webdriver');
const BasePage = require('./BasePage');

class SalesPage extends BasePage {
  constructor(driver) {
    super(driver);
    this.locators = {
      statSalesCount: this.byTestId('stat-sales-count'),
      statSalesRevenue: this.byTestId('stat-sales-revenue'),
      searchInput: this.byTestId('sales-search-input'),
      newSaleButton: this.byTestId('new-sale-btn'),
      tableBody: this.byTestId('sales-table-body'),
      emptyState: this.byTestId('sales-empty-state'),

      // Modal nueva venta
      formAlert: this.byTestId('sale-form-alert'),
      customerInput: this.byTestId('sale-customer-input'),
      productSelect: this.byTestId('sale-product-input'),
      quantityInput: this.byTestId('sale-quantity-input'),
      formSubmit: this.byTestId('sale-form-submit'),

      // Modal factura
      invoiceContent: this.byTestId('invoice-content'),
      invoiceCloseButton: this.byTestId('invoice-close-btn')
    };
  }

  async visit() {
    await this.open('/sales.html');
  }

  async getSalesCount() {
    return Number(await this.getText(this.locators.statSalesCount));
  }

  async openNewSaleModal() {
    await this.click(this.locators.newSaleButton);
    await this.waitForModalOpen('modal-sale-form');
  }

  async fillSaleForm({ customer, productText, quantity }) {
    if (customer !== undefined) {
      await this.type(this.locators.customerInput, customer);
    }
    if (productText !== undefined && productText !== '') {
      await this.selectByPartialText(this.locators.productSelect, productText);
    }
    if (quantity !== undefined) {
      await this.type(this.locators.quantityInput, String(quantity));
    }
  }

  async submitSaleForm() {
    await this.click(this.locators.formSubmit);
  }

  async registerSale({ customer, productText, quantity }) {
    await this.openNewSaleModal();
    await this.fillSaleForm({ customer, productText, quantity });
    await this.submitSaleForm();
  }

  async getFormAlertMessage() {
    return this.getText(this.locators.formAlert);
  }

  async getFieldError(fieldKey) {
    return this.getText(By.id(`sale-${fieldKey}-error`));
  }

  async isInvoiceVisible() {
    return this.isDisplayed(this.locators.invoiceContent, 5000);
  }

  async getInvoiceText() {
    return this.getText(this.locators.invoiceContent);
  }

  async closeInvoice() {
    await this.click(this.locators.invoiceCloseButton);
    await this.waitForModalClosed('modal-invoice');
  }

  async getProductOptionStock(productText) {
    const select = await this.waitVisible(this.locators.productSelect);
    const options = await select.findElements(By.css('option'));
    for (const option of options) {
      const text = (await option.getText()).trim();
      if (text.includes(productText)) {
        return Number(await option.getAttribute('data-stock'));
      }
    }
    return null;
  }

  rowByTextLocator(text) {
    return By.xpath(`//tr[@data-testid="sale-row"][td[contains(., "${text}")]]`);
  }

  async isSalePresent(text) {
    const elements = await this.driver.findElements(this.rowByTextLocator(text));
    return elements.length > 0;
  }
}

module.exports = SalesPage;
