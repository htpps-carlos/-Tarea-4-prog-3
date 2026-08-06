/**
 * pages/DashboardPage.js
 * Page Object del Dashboard (dashboard.html).
 */

const BasePage = require('./BasePage');

class DashboardPage extends BasePage {
  constructor(driver) {
    super(driver);
    this.locators = {
      welcomeBanner: this.byTestId('welcome-banner'),
      statTotalModels: this.byTestId('stat-total-models'),
      statTotalInventory: this.byTestId('stat-total-inventory'),
      statInventoryValue: this.byTestId('stat-inventory-value'),
      statTotalSales: this.byTestId('stat-total-sales'),
      statTotalRevenue: this.byTestId('stat-total-revenue'),
      latestProductsList: this.byTestId('latest-products-list'),
      latestSalesList: this.byTestId('latest-sales-list'),
      navDashboard: this.byTestId('nav-dashboard'),
      navProducts: this.byTestId('nav-products'),
      navSales: this.byTestId('nav-sales'),
      logoutButton: this.byTestId('logout-btn'),
      currentUserName: this.byTestId('current-user-name')
    };
  }

  async visit() {
    await this.open('/dashboard.html');
  }

  async getWelcomeMessage() {
    return this.getText(this.locators.welcomeBanner);
  }

  async getCurrentUserName() {
    return this.getText(this.locators.currentUserName);
  }

  async getTotalModels() {
    return Number(await this.getText(this.locators.statTotalModels));
  }

  async getTotalInventoryUnits() {
    return Number(await this.getText(this.locators.statTotalInventory));
  }

  async getTotalSalesCount() {
    return Number(await this.getText(this.locators.statTotalSales));
  }

  async getInventoryValueText() {
    return this.getText(this.locators.statInventoryValue);
  }

  async getTotalRevenueText() {
    return this.getText(this.locators.statTotalRevenue);
  }

  async goToProducts() {
    await this.click(this.locators.navProducts);
  }

  async goToSales() {
    await this.click(this.locators.navSales);
  }

  async logout() {
    await this.click(this.locators.logoutButton);
  }
}

module.exports = DashboardPage;
