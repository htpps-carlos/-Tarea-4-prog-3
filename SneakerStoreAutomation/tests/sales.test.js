/**
 * tests/sales.test.js
 * Historia de Usuario relacionada: HU-03 Registro de ventas.
 * Cubre: registro exitoso de venta con generación de factura,
 * actualización automática del inventario, bloqueo de ventas sin stock
 * suficiente y validación de campos obligatorios.
 */

const { expect } = require('chai');
const { buildDriver, quitDriver } = require('../utils/driver');
const { captureTestResult } = require('../utils/screenshots');
const { Logger, startTimer } = require('../utils/report');
const LoginPage = require('../pages/LoginPage');
const ProductsPage = require('../pages/ProductsPage');
const SalesPage = require('../pages/SalesPage');

describe('Ventas - SneakerStore', function () {
  let driver;
  let loginPage;
  let productsPage;
  let salesPage;
  let productModelName;

  before(async function () {
    driver = await buildDriver();
    loginPage = new LoginPage(driver);
    productsPage = new ProductsPage(driver);
    salesPage = new SalesPage(driver);

    await loginPage.visit();
    await driver.executeScript('window.localStorage.clear();');
    await driver.navigate().refresh();
    await loginPage.login('admin', '1234');
    await loginPage.waitForUrlToContain('dashboard.html');
  });

  beforeEach(async function () {
    // Se crea un producto exclusivo por prueba con stock conocido (10
    // unidades) para que las aserciones de inventario sean deterministas.
    productModelName = `Venta Test ${Date.now()}`;
    await productsPage.visit();
    await productsPage.createProduct({
      brand: 'Nike',
      model: productModelName,
      category: 'Basketball',
      color: 'Rojo/Negro',
      size: 44,
      price: 4500,
      quantity: 10,
      description: 'Producto reservado para pruebas automatizadas del módulo de ventas.'
    });
  });

  afterEach(async function () {
    await captureTestResult(driver, this.currentTest);
  });

  after(async function () {
    await quitDriver(driver);
  });

  it('CP-01 (Camino feliz) debe registrar una venta, generar factura y descontar el inventario', async function () {
    const timer = startTimer();

    await salesPage.visit();
    const salesBefore = await salesPage.getSalesCount();

    await salesPage.registerSale({
      customer: 'Carlos Pérez',
      productText: productModelName,
      quantity: 3
    });

    const invoiceVisible = await salesPage.isInvoiceVisible();
    expect(invoiceVisible).to.be.true;

    const invoiceText = await salesPage.getInvoiceText();
    expect(invoiceText).to.include('Carlos Pérez');
    expect(invoiceText).to.include('ITBIS');

    await salesPage.closeInvoice();

    const salesAfter = await salesPage.getSalesCount();
    expect(salesAfter).to.equal(salesBefore + 1);

    const isSaleListed = await salesPage.isSalePresent('Carlos Pérez');
    expect(isSaleListed).to.be.true;

    // Verificar que el inventario del producto se descontó automáticamente (10 - 3 = 7)
    await productsPage.visit();
    await productsPage.editProductByText(productModelName);
    const remainingStock = await productsPage.getValue(productsPage.locators.quantityInput);
    expect(Number(remainingStock)).to.equal(7);

    Logger.success(`Venta registrada y stock actualizado verificado en ${timer.stop()}ms`);
  });

  it('CP-02 (Prueba negativa) no debe permitir vender más unidades de las disponibles en stock', async function () {
    await salesPage.visit();

    await salesPage.registerSale({
      customer: 'Cliente Sin Stock',
      productText: productModelName,
      quantity: 999
    });

    const alertMessage = await salesPage.getFormAlertMessage();
    expect(alertMessage.toLowerCase()).to.include('stock');

    const isSaleListed = await salesPage.isSalePresent('Cliente Sin Stock');
    expect(isSaleListed).to.be.false;
  });

  it('CP-03 (Prueba de límites) debe validar los campos obligatorios del formulario de venta', async function () {
    await salesPage.visit();
    await salesPage.openNewSaleModal();
    await salesPage.submitSaleForm();

    const customerError = await salesPage.getFieldError('customer');
    expect(customerError.toLowerCase()).to.include('obligatorio');
  });

  it('CP-04 (Prueba de límites) no debe aceptar una cantidad igual a cero en la venta', async function () {
    await salesPage.visit();
    await salesPage.registerSale({
      customer: 'Cliente Cantidad Cero',
      productText: productModelName,
      quantity: 0
    });

    const quantityError = await salesPage.getFieldError('quantity');
    expect(quantityError).to.not.be.empty;

    const isSaleListed = await salesPage.isSalePresent('Cliente Cantidad Cero');
    expect(isSaleListed).to.be.false;
  });
});
