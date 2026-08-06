/**
 * tests/login.test.js
 * Historia de Usuario relacionada: HU-01 Inicio de sesión.
 * Cubre: login exitoso, usuario incorrecto, contraseña incorrecta,
 * campos vacíos, mostrar/ocultar contraseña y cierre de sesión.
 */

const { expect } = require('chai');
const { buildDriver, quitDriver } = require('../utils/driver');
const { captureTestResult } = require('../utils/screenshots');
const { Logger, startTimer } = require('../utils/report');
const LoginPage = require('../pages/LoginPage');
const DashboardPage = require('../pages/DashboardPage');

describe('Login - SneakerStore', function () {
  let driver;
  let loginPage;
  let dashboardPage;

  before(async function () {
    driver = await buildDriver();
    loginPage = new LoginPage(driver);
    dashboardPage = new DashboardPage(driver);
  });

  beforeEach(async function () {
    // Primera visita: puede redirigir a dashboard.html si quedó una sesión
    // activa de la prueba anterior. Se limpia el storage y se vuelve a
    // visitar para garantizar que cada prueba arranca en index.html sin sesión.
    await loginPage.visit();
    await driver.executeScript('window.localStorage.clear();');
    await loginPage.visit();
  });

  afterEach(async function () {
    await captureTestResult(driver, this.currentTest);
  });

  after(async function () {
    await quitDriver(driver);
  });

  it('CP-01 (Camino feliz) debe iniciar sesión con credenciales válidas y mostrar el mensaje de bienvenida', async function () {
    const timer = startTimer();
    await loginPage.login('admin', '1234');
    await loginPage.waitForUrlToContain('dashboard.html');

    const url = await loginPage.getCurrentUrl();
    expect(url).to.include('dashboard.html');

    const welcomeMessage = await dashboardPage.getWelcomeMessage();
    expect(welcomeMessage.toLowerCase()).to.include('bienvenido');
    expect(welcomeMessage.toLowerCase()).to.include('admin');

    Logger.success(`Login exitoso verificado en ${timer.stop()}ms`);
  });

  it('CP-02 (Prueba negativa) debe rechazar un usuario incorrecto y mostrar un mensaje de error', async function () {
    await loginPage.login('usuario_invalido', '1234');

    const isErrorVisible = await loginPage.isGeneralErrorVisible();
    expect(isErrorVisible).to.be.true;

    const errorMessage = await loginPage.getGeneralErrorMessage();
    expect(errorMessage.toLowerCase()).to.include('usuario incorrecto');

    const url = await loginPage.getCurrentUrl();
    expect(url).to.include('index.html');
  });

  it('CP-03 (Prueba negativa) debe rechazar una contraseña incorrecta y mostrar un mensaje de error', async function () {
    await loginPage.login('admin', 'clave_incorrecta');

    const isErrorVisible = await loginPage.isGeneralErrorVisible();
    expect(isErrorVisible).to.be.true;

    const errorMessage = await loginPage.getGeneralErrorMessage();
    expect(errorMessage.toLowerCase()).to.include('contraseña incorrecta');
  });

  it('CP-04 (Prueba de límites) debe validar que los campos usuario y contraseña sean obligatorios', async function () {
    await loginPage.login('', '');

    const usernameError = await loginPage.getUsernameFieldError();
    const passwordError = await loginPage.getPasswordFieldError();

    expect(usernameError).to.include('obligatorio');
    expect(passwordError).to.include('obligatoria');
  });

  it('CP-05 debe permitir mostrar y ocultar la contraseña ingresada', async function () {
    await loginPage.type(loginPage.locators.passwordInput, '1234');

    const initialType = await loginPage.getPasswordInputType();
    expect(initialType).to.equal('password');

    await loginPage.togglePasswordVisibility();

    const toggledType = await loginPage.getPasswordInputType();
    expect(toggledType).to.equal('text');
  });

  it('CP-06 debe cerrar la sesión correctamente y redirigir al login', async function () {
    await loginPage.login('admin', '1234');
    await loginPage.waitForUrlToContain('dashboard.html');

    await dashboardPage.logout();
    await loginPage.waitForUrlToContain('index.html');

    const url = await loginPage.getCurrentUrl();
    expect(url).to.include('index.html');
  });
});
