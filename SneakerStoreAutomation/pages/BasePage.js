/**
 * pages/BasePage.js
 *
 * Clase base del patrón Page Object Model (POM). Concentra las
 * interacciones genéricas con Selenium (esperas, clicks, escritura,
 * lectura de texto, manejo de modales) para que las páginas concretas
 * (LoginPage, DashboardPage, ProductsPage, SalesPage) solo describan
 * QUÉ elementos existen y QUÉ flujos de negocio ejecutan, sin repetir
 * lógica de espera/interacción.
 */

const { By, until, Key } = require('selenium-webdriver');
const { Select } = require('selenium-webdriver/lib/select');
const { BASE_URL } = require('../utils/driver');

const DEFAULT_TIMEOUT = 10000;

class BasePage {
  constructor(driver) {
    this.driver = driver;
  }

  /* ------------------------------------------------------------ */
  /* Navegación                                                     */
  /* ------------------------------------------------------------ */

  async open(routePath = '/') {
    await this.driver.get(`${BASE_URL}${routePath}`);
  }

  async getCurrentUrl() {
    return this.driver.getCurrentUrl();
  }

  async waitForUrlToContain(fragment, timeout = DEFAULT_TIMEOUT) {
    await this.driver.wait(until.urlContains(fragment), timeout, `La URL nunca contuvo "${fragment}"`);
  }

  /* ------------------------------------------------------------ */
  /* Localización y esperas                                         */
  /* ------------------------------------------------------------ */

  byTestId(testId) {
    return By.css(`[data-testid="${testId}"]`);
  }

  async waitVisible(locator, timeout = DEFAULT_TIMEOUT) {
    const element = await this.driver.wait(until.elementLocated(locator), timeout);
    await this.driver.wait(until.elementIsVisible(element), timeout);
    return element;
  }

  async waitAllVisible(locator, timeout = DEFAULT_TIMEOUT) {
    await this.driver.wait(until.elementLocated(locator), timeout);
    return this.driver.findElements(locator);
  }

  async isDisplayed(locator, timeout = 3000) {
    try {
      const element = await this.waitVisible(locator, timeout);
      return element.isDisplayed();
    } catch (error) {
      return false;
    }
  }

  /* ------------------------------------------------------------ */
  /* Interacción                                                    */
  /* ------------------------------------------------------------ */

  async click(locator) {
    const element = await this.waitVisible(locator);
    await this.driver.wait(until.elementIsEnabled(element), DEFAULT_TIMEOUT);
    await element.click();
    return element;
  }

  async type(locator, text) {
    const element = await this.waitVisible(locator);
    await element.clear();
    await element.sendKeys(text);
    return element;
  }

  async selectByVisibleText(locator, text) {
    const element = await this.waitVisible(locator);
    const select = new Select(element);
    await select.selectByVisibleText(text);
    return element;
  }

  async selectByValue(locator, value) {
    const element = await this.waitVisible(locator);
    const select = new Select(element);
    await select.selectByValue(value);
    return element;
  }

  /**
   * Selecciona la primera <option> cuyo texto visible CONTIENE el texto
   * dado (a diferencia de selectByVisibleText, que exige coincidencia
   * exacta). Útil cuando el texto de la opción se genera dinámicamente
   * con datos adicionales (p. ej. "Marca Modelo — Stock: N").
   */
  async selectByPartialText(locator, partialText) {
    const element = await this.waitVisible(locator);
    const options = await element.findElements(By.css('option'));
    for (let index = 0; index < options.length; index += 1) {
      const text = (await options[index].getText()).trim();
      if (text.includes(partialText)) {
        const select = new Select(element);
        await select.selectByIndex(index);
        return element;
      }
    }
    throw new Error(`No se encontró ninguna opción que contenga el texto "${partialText}"`);
  }

  async getText(locator) {
    const element = await this.waitVisible(locator);
    return (await element.getText()).trim();
  }

  async getValue(locator) {
    const element = await this.waitVisible(locator);
    return element.getAttribute('value');
  }

  async clearWithBackspace(locator) {
    const element = await this.waitVisible(locator);
    const value = await element.getAttribute('value');
    for (let i = 0; i < value.length; i += 1) {
      await element.sendKeys(Key.BACK_SPACE);
    }
    return element;
  }

  /* ------------------------------------------------------------ */
  /* Modales                                                        */
  /* ------------------------------------------------------------ */

  async waitForModalOpen(modalId, timeout = DEFAULT_TIMEOUT) {
    await this.driver.wait(async () => {
      const classAttr = await this.driver.findElement(By.id(modalId)).getAttribute('class');
      return classAttr.includes('modal--open');
    }, timeout, `El modal "${modalId}" nunca se abrió`);
  }

  async waitForModalClosed(modalId, timeout = DEFAULT_TIMEOUT) {
    await this.driver.wait(async () => {
      const classAttr = await this.driver.findElement(By.id(modalId)).getAttribute('class');
      return !classAttr.includes('modal--open');
    }, timeout, `El modal "${modalId}" nunca se cerró`);
  }

  /* ------------------------------------------------------------ */
  /* Toasts / alertas                                                */
  /* ------------------------------------------------------------ */

  /**
   * Devuelve el texto del toast más RECIENTE. Los toasts previos pueden
   * seguir presentes en el DOM (se auto-ocultan tras ~3.5s), por lo que
   * tomar el primer elemento encontrado podría leer una notificación
   * obsoleta de un paso anterior de la prueba.
   */
  async getToastText(timeout = DEFAULT_TIMEOUT) {
    const locator = By.css('[data-testid="toast"] .toast__message');
    // Se espera explícitamente a que el toast tenga contenido de texto (no
    // solo a que exista en el DOM), ya que puede quedar montado un
    // instante antes de que el navegador termine de pintar su contenido.
    await this.driver.wait(async () => {
      const elements = await this.driver.findElements(locator);
      if (elements.length === 0) return false;
      const text = await elements[elements.length - 1].getText();
      return text.trim().length > 0;
    }, timeout, 'El toast nunca mostró contenido de texto');

    const elements = await this.driver.findElements(locator);
    const lastElement = elements[elements.length - 1];
    return (await lastElement.getText()).trim();
  }
}

module.exports = BasePage;
