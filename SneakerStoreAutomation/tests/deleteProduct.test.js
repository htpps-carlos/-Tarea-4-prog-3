/**
 * tests/deleteProduct.test.js
 * Historia de Usuario relacionada: HU-02 Gestión de inventario (Eliminar).
 * Cubre: eliminación exitosa con confirmación y cancelación de la
 * eliminación (el producto debe permanecer si se cancela).
 */

const { expect } = require('chai');
const { By } = require('selenium-webdriver');
const { buildDriver, quitDriver } = require('../utils/driver');
const { captureTestResult } = require('../utils/screenshots');
const { Logger, startTimer } = require('../utils/report');
const LoginPage = require('../pages/LoginPage');
const ProductsPage = require('../pages/ProductsPage');

describe('Inventario de Tenis - Eliminar Producto', function () {
  let driver;
  let loginPage;
  let productsPage;
  let seedModelName;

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
    seedModelName = `Eliminable Sneaker ${Date.now()}`;
    await productsPage.createProduct({
      brand: 'Puma',
      model: seedModelName,
      category: 'Training',
      color: 'Rojo',
      size: 43,
      price: 2899,
      quantity: 6,
      description: 'Producto creado para ser eliminado por la prueba automatizada.'
    });
  });

  afterEach(async function () {
    await captureTestResult(driver, this.currentTest);
  });

  after(async function () {
    await quitDriver(driver);
  });

  it('CP-01 (Camino feliz) debe eliminar un producto tras confirmar en el modal', async function () {
    const timer = startTimer();

    await productsPage.deleteProductByText(seedModelName);
    await productsPage.confirmDelete();

    const toastText = await productsPage.getToastText();
    expect(toastText.toLowerCase()).to.include('eliminado');

    const isPresent = await productsPage.isProductPresent(seedModelName);
    expect(isPresent).to.be.false;

    Logger.success(`Eliminación de producto verificada en ${timer.stop()}ms`);
  });

  it('CP-02 (Prueba negativa) no debe eliminar el producto si se cancela la confirmación', async function () {
    await productsPage.deleteProductByText(seedModelName);
    await productsPage.click(By.css('[data-close-modal="modal-product-delete"]'));
    await productsPage.waitForModalClosed('modal-product-delete');

    const isPresent = await productsPage.isProductPresent(seedModelName);
    expect(isPresent).to.be.true;
  });
});
