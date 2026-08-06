/**
 * utils/screenshots.js
 *
 * Captura pantallazos del navegador y los guarda en /screenshots con un
 * nombre determinístico: <estado>__<nombre-del-test>__<timestamp>.png
 * Se usa tanto para evidenciar pruebas que PASAN como pruebas que FALLAN
 * (requisito de reportes del proyecto).
 */

const fs = require('fs');
const path = require('path');

const SCREENSHOTS_DIR = path.resolve(__dirname, '..', 'screenshots');

function ensureDirExists() {
  if (!fs.existsSync(SCREENSHOTS_DIR)) {
    fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });
  }
}

function sanitizeName(name) {
  return String(name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

/**
 * Toma una captura de pantalla del estado actual del navegador.
 * @param {import('selenium-webdriver').WebDriver} driver
 * @param {string} testName Nombre descriptivo de la prueba/paso.
 * @param {'passed'|'failed'|'info'} status
 * @returns {Promise<string>} ruta absoluta del archivo generado
 */
async function takeScreenshot(driver, testName, status = 'info') {
  ensureDirExists();
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const fileName = `${status}__${sanitizeName(testName)}__${timestamp}.png`;
  const filePath = path.join(SCREENSHOTS_DIR, fileName);

  const image = await driver.takeScreenshot();
  fs.writeFileSync(filePath, image, 'base64');
  return filePath;
}

/**
 * Toma una captura automáticamente en función del resultado de un test de
 * Mocha (pensado para usarse dentro de un hook `afterEach(function () {...})`
 * con `this.currentTest`). Evita repetir la lógica de estado en cada
 * archivo de pruebas.
 * @param {import('selenium-webdriver').WebDriver} driver
 * @param {Mocha.Test} mochaTest típicamente `this.currentTest`
 */
async function captureTestResult(driver, mochaTest) {
  const status = mochaTest.state === 'failed' ? 'failed' : 'passed';
  return takeScreenshot(driver, mochaTest.fullTitle(), status);
}

module.exports = {
  SCREENSHOTS_DIR,
  takeScreenshot,
  captureTestResult
};
