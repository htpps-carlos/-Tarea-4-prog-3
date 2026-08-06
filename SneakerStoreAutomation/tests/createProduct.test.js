/**
 * tests/createProduct.test.js
 * Historia de Usuario relacionada: HU-02 Gestión de inventario (Crear).
 * Cubre: creación exitosa, validación de campos obligatorios y validación
 * de límites numéricos (precio > 0, cantidad no negativa, sin letras).
 */

const { expect } = require('chai');
const { buildDriver, quitDriver } = require('../utils/driver');
const { captureTestResult } = require('../utils/screenshots');
const { Logger, startTimer } = require('../utils/report');
const LoginPage = require('../pages/LoginPage');
const ProductsPage = require('../pages/ProductsPage');

describe('Inventario de Tenis - Crear Producto', function () {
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

  it('CP-01 (Camino feliz) debe crear un nuevo tenis con datos válidos', async function () {
    const timer = startTimer();
    const uniqueModel = `Zoom Runner ${Date.now()}`;

    await productsPage.createProduct({
      brand: 'Nike',
      model: uniqueModel,
      category: 'Running',
      color: 'Azul/Blanco',
      size: 41,
      price: 5499.99,
      quantity: 12,
      description: 'Tenis de prueba automatizada creado por Selenium.',
      image: 'images/sneaker-1.svg'
    });

    const toastText = await productsPage.getToastText();
    expect(toastText.toLowerCase()).to.include('creado');

    const isPresent = await productsPage.isProductPresent(uniqueModel);
    expect(isPresent).to.be.true;

    Logger.success(`Producto creado y verificado en ${timer.stop()}ms`);
  });

  it('CP-02 (Prueba negativa) no debe crear un producto con campos obligatorios vacíos', async function () {
    await productsPage.openCreateModal();
    await productsPage.submitForm();

    const alertMessage = await productsPage.getFormAlertMessage();
    expect(alertMessage).to.not.be.empty;

    const brandError = await productsPage.getFieldError('brand');
    expect(brandError.toLowerCase()).to.include('obligatorio');
  });

  it('CP-03 (Prueba de límites) no debe permitir un precio igual o menor a cero', async function () {
    const uniqueModel = `Precio Invalido ${Date.now()}`;
    await productsPage.createProduct({
      brand: 'Adidas',
      model: uniqueModel,
      category: 'Casual',
      color: 'Negro',
      size: 40,
      price: 0,
      quantity: 5,
      description: 'Producto con precio inválido para pruebas de límites.'
    });

    const priceError = await productsPage.getFieldError('price');
    expect(priceError.toLowerCase()).to.include('mayor que cero');

    const isPresent = await productsPage.isProductPresent(uniqueModel);
    expect(isPresent).to.be.false;
  });

  it('CP-04 (Prueba de límites) no debe permitir letras ni valores negativos en la cantidad', async function () {
    const uniqueModel = `Cantidad Invalida ${Date.now()}`;
    await productsPage.createProduct({
      brand: 'Puma',
      model: uniqueModel,
      category: 'Lifestyle',
      color: 'Gris',
      size: 39,
      price: 2999,
      quantity: 'abc',
      description: 'Producto con cantidad inválida para pruebas de límites.'
    });

    const quantityError = await productsPage.getFieldError('quantity');
    expect(quantityError.toLowerCase()).to.include('letras');

    const isPresent = await productsPage.isProductPresent(uniqueModel);
    expect(isPresent).to.be.false;
  });
});
