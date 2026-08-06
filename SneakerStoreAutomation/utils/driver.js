/**
 * utils/driver.js
 *
 * Responsable de:
 *  1) Servir la aplicación SneakerStore (carpeta estática) por HTTP para
 *     que las pruebas naveguen contra una URL real en lugar de file://
 *     (evita inconsistencias de LocalStorage entre navegadores).
 *  2) Construir y destruir instancias de Chrome WebDriver.
 *
 * El servidor estático se inicia UNA sola vez para toda la ejecución
 * mediante los "root hooks" globales de Mocha (mochaGlobalSetup /
 * mochaGlobalTeardown), configurados en .mocharc.json ("require").
 */

const path = require('path');
const fs = require('fs');
const http = require('http');
const { Builder } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');

// NOTA: No se depende del paquete npm "chromedriver" (que fija una versión
// específica y puede desincronizarse del Chrome instalado). En su lugar se
// usa Selenium Manager, incluido de forma nativa en selenium-webdriver
// >= 4.6, que cumple el rol de "WebDriver Manager": detecta la versión de
// Chrome instalada y descarga/cachea automáticamente el binario de
// ChromeDriver compatible antes de cada ejecución.

const APP_DIR = path.resolve(__dirname, '..', '..', 'SneakerStore');
const PORT = Number(process.env.PORT) || 5678;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const HEADLESS = process.env.HEADLESS === 'true';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
  '.ico': 'image/x-icon'
};

let server;

function createStaticServer() {
  return http.createServer((req, res) => {
    const requestedPath = decodeURIComponent(req.url.split('?')[0]);
    const relativePath = requestedPath === '/' ? '/index.html' : requestedPath;
    const filePath = path.join(APP_DIR, relativePath);

    if (!filePath.startsWith(APP_DIR)) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }

    fs.readFile(filePath, (error, content) => {
      if (error) {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('404 - Archivo no encontrado');
        return;
      }
      const ext = path.extname(filePath);
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      res.end(content);
    });
  });
}

/**
 * Root hook global de Mocha: se ejecuta UNA vez antes de toda la suite.
 */
async function mochaGlobalSetup() {
  server = createStaticServer();
  await new Promise((resolve) => server.listen(PORT, resolve));
  // eslint-disable-next-line no-console
  console.log(`\n[SneakerStoreAutomation] Servidor estático activo en ${BASE_URL} (carpeta: ${APP_DIR})`);
}

/**
 * Root hook global de Mocha: se ejecuta UNA vez al finalizar toda la suite.
 */
async function mochaGlobalTeardown() {
  if (!server) return;
  await new Promise((resolve) => server.close(resolve));
  // eslint-disable-next-line no-console
  console.log('[SneakerStoreAutomation] Servidor estático detenido.');
}

/**
 * Construye una nueva instancia de Chrome WebDriver con opciones estándar
 * para el proyecto: ventana maximizada, sin banners de automatización
 * intrusivos y modo headless opcional (variable de entorno HEADLESS=true).
 */
async function buildDriver() {
  const options = new chrome.Options();
  options.addArguments('--start-maximized');
  options.addArguments('--disable-notifications');
  options.addArguments('--disable-infobars');
  options.addArguments('--no-sandbox');
  options.addArguments('--disable-dev-shm-usage');

  if (HEADLESS) {
    options.addArguments('--headless=new');
    options.addArguments('--window-size=1440,900');
  }

  const driver = await new Builder().forBrowser('chrome').setChromeOptions(options).build();
  await driver.manage().setTimeouts({ implicit: 5000 });
  return driver;
}

async function quitDriver(driver) {
  if (driver) {
    await driver.quit();
  }
}

module.exports = {
  BASE_URL,
  buildDriver,
  quitDriver,
  mochaGlobalSetup,
  mochaGlobalTeardown
};
