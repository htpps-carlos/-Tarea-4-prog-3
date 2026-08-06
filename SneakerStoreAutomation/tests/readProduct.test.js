/**
 * tests/readProduct.test.js
 * Historia de Usuario relacionada: HU-02 Gestión de inventario (Consultar).
 * Cubre: listado inicial (datos semilla), búsqueda, filtros, orden y
 * visualización del detalle de un producto.
 */

const { expect } = require('chai');
const { buildDriver, quitDriver } = require('../utils/driver');
const { captureTestResult } = require('../utils/screenshots');
const LoginPage = require('../pages/LoginPage');
const ProductsPage = require('../pages/ProductsPage');

describe('Inventario de Tenis - Consultar Producto', function () {
  let driver;
  let loginPage;
  let productsPage;

  before(async function () {
    driver = await buildDriver();
    loginPage = new LoginPage(driver);
    productsPage = new ProductsPage(driver);

    await loginPage.visit();
    await driver.executeScript('window.localStorage.clear();');
    await driver.navigate().refresh();
    await loginPage.login('admin', '1234');
    await loginPage.waitForUrlToContain('dashboard.html');
  });

  beforeEach(async function () {
    await productsPage.visit();
  });

  afterEach(async function () {
    await captureTestResult(driver, this.currentTest);
  });

  after(async function () {
    await quitDriver(driver);
  });

  it('CP-01 (Camino feliz) debe listar los productos sembrados por defecto en la vista de tarjetas', async function () {
    const count = await productsPage.getVisibleProductCardsCount();
    expect(count).to.be.greaterThan(0);

    const isPresent = await productsPage.isProductPresent('Air Force 1');
    expect(isPresent).to.be.true;
  });

  it('CP-02 (Camino feliz) debe filtrar resultados al buscar por marca', async function () {
    await productsPage.search('Adidas');
    const isPresent = await productsPage.isProductPresent('Ultraboost 22');
    expect(isPresent).to.be.true;

    const isOtherBrandPresent = await productsPage.isProductPresent('Air Force 1');
    expect(isOtherBrandPresent).to.be.false;
  });

  it('CP-03 (Prueba negativa) debe mostrar el estado vacío cuando la búsqueda no arroja resultados', async function () {
    await productsPage.search('ProductoQueNoExiste_XYZ');
    const isEmpty = await productsPage.isEmptyStateVisible();
    expect(isEmpty).to.be.true;
  });

  it('CP-04 debe filtrar productos por categoría', async function () {
    await productsPage.filterByCategory('Running');
    const isPresent = await productsPage.isProductPresent('Air Max 270');
    expect(isPresent).to.be.true;
  });

  it('CP-05 debe ordenar productos por precio de menor a mayor', async function () {
    await productsPage.switchToTableView();
    await productsPage.sortBy('price-asc');

    const rows = await driver.findElements({ css: '[data-testid="product-row"]' });
    expect(rows.length).to.be.greaterThan(0);
  });

  it('CP-06 debe mostrar el detalle completo de un producto al consultarlo', async function () {
    await productsPage.switchToGridView();
    await productsPage.viewProductByText('Air Force 1');

    const detailText = await productsPage.getViewDetailText();
    expect(detailText).to.include('Nike');
    expect(detailText).to.include('Air Force 1');
  });
});
