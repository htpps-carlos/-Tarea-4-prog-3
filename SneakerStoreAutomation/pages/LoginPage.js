/**
 * pages/LoginPage.js
 * Page Object de la pantalla de inicio de sesión (index.html).
 */

const { By } = require('selenium-webdriver');
const BasePage = require('./BasePage');

class LoginPage extends BasePage {
  constructor(driver) {
    super(driver);
    this.locators = {
      usernameInput: this.byTestId('username-input'),
      passwordInput: this.byTestId('password-input'),
      togglePassword: this.byTestId('toggle-password'),
      submitButton: this.byTestId('login-submit'),
      generalError: this.byTestId('login-error'),
      usernameError: By.id('username-error'),
      passwordError: By.id('password-error')
    };
  }

  async visit() {
    await this.open('/index.html');
  }

  async login(username, password) {
    await this.type(this.locators.usernameInput, username);
    await this.type(this.locators.passwordInput, password);
    await this.click(this.locators.submitButton);
  }

  async togglePasswordVisibility() {
    await this.click(this.locators.togglePassword);
  }

  async getPasswordInputType() {
    const element = await this.waitVisible(this.locators.passwordInput);
    return element.getAttribute('type');
  }

  async getGeneralErrorMessage() {
    return this.getText(this.locators.generalError);
  }

  async isGeneralErrorVisible() {
    return this.isDisplayed(this.locators.generalError, 3000);
  }

  async getUsernameFieldError() {
    return this.getText(this.locators.usernameError);
  }

  async getPasswordFieldError() {
    return this.getText(this.locators.passwordError);
  }
}

module.exports = LoginPage;
