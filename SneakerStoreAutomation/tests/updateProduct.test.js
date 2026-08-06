/**
 * tests/updateProduct.test.js
 * Historia de Usuario relacionada: HU-02 Gestión de inventario (Editar).
 * Cubre: edición exitosa de un producto existente y validación de campos
 * al intentar guardar datos inválidos durante la edición.
 */

const { expect } = require('chai');
const { buildDriver, quitDriver } = require('../utils/driver');
const { captureTestResult } = require('../utils/screenshots');
const { Logger, startTimer } = require('../utils/report');
const LoginPage = require('../pages/LoginPage');
const ProductsPage = require('../pages/ProductsPage');

describe('Inventario de Tenis - Editar Producto', function () {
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
    seedModelName = `Editable Sneaker ${Date.now()}`;
    await productsPage.createProduct({
      brand: 'New Balance',
      model: seedModelName,
      category: 'Lifestyle',
      color: 'Verde',
      size: 42,
      price: 3599,
      quantity: 8,
      description: 'Producto creado para ser editado por la prueba automatizada.'
    });
  });

  afterEach(async function () {
    await captureTestResult(driver, this.currentTest);
  });

  after(async function () {
    await quitDriver(driver);
  });

  it('CP-01 (Camino feliz) debe editar el precio y la cantidad de un producto existente', async function () {
    const timer = startTimer();

    await productsPage.editProductByText(seedModelName);
    await productsPage.fillForm({ price: 3999, quantity: 20 });
    await productsPage.submitForm();

    const toastText = await productsPage.getToastText();
    expect(toastText.toLowerCase()).to.include('actualizado');

    await productsPage.editProductByText(seedModelName);
    const priceValue = await productsPage.getValue(productsPage.locators.priceInput);
    const quantityValue = await productsPage.getValue(productsPage.locators.quantityInput);
    expect(Number(priceValue)).to.equal(3999);
    expect(Number(quantityValue)).to.equal(20);

    Logger.success(`Edición de producto verificada en ${timer.stop()}ms`);
  });

  it('CP-02 (Prueba negativa) no debe guardar la edición si se vacía un campo obligatorio', async function () {
    await productsPage.editProductByText(seedModelName);
    await productsPage.clearWithBackspace(productsPage.locators.brandInput);
    await productsPage.submitForm();

    const brandError = await productsPage.getFieldError('brand');
    expect(brandError.toLowerCase()).to.include('obligatorio');
  });

  it('CP-03 (Prueba de límites) no debe permitir actualizar con una cantidad negativa', async function () {
    await productsPage.editProductByText(seedModelName);
    await productsPage.fillForm({ quantity: '-5' });
    await productsPage.submitForm();

    const quantityError = await productsPage.getFieldError('quantity');
    expect(quantityError).to.not.be.empty;
  });
});
