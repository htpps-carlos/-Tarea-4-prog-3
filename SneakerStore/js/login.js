/**
 * login.js
 * Controlador de la página de inicio de sesión.
 */

(function initLoginPage() {
  StorageService.init();

  // Si ya existe una sesión activa, saltar directo al dashboard.
  if (StorageService.session.isAuthenticated()) {
    window.location.href = 'dashboard.html';
    return;
  }

  const form = qs('#login-form');
  const usernameInput = qs('#username');
  const passwordInput = qs('#password');
  const usernameError = qs('#username-error');
  const passwordError = qs('#password-error');
  const generalAlert = qs('#login-alert');
  const generalAlertMessage = qs('#login-alert-message');
  const togglePasswordBtn = qs('#toggle-password');
  const submitBtn = qs('#login-submit');

  function clearErrors() {
    usernameError.textContent = '';
    passwordError.textContent = '';
    usernameInput.classList.remove('is-invalid');
    passwordInput.classList.remove('is-invalid');
    generalAlert.classList.add('hidden');
  }

  function showGeneralError(message) {
    generalAlertMessage.textContent = message;
    generalAlert.classList.remove('hidden');
  }

  togglePasswordBtn.addEventListener('click', () => {
    const isPassword = passwordInput.type === 'password';
    passwordInput.type = isPassword ? 'text' : 'password';
    togglePasswordBtn.classList.toggle('fa-eye');
    togglePasswordBtn.classList.toggle('fa-eye-slash');
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    clearErrors();

    const username = usernameInput.value.trim();
    const password = passwordInput.value;

    // Validación de campos vacíos
    let hasFieldError = false;
    if (!username) {
      usernameError.textContent = 'El usuario es obligatorio.';
      usernameInput.classList.add('is-invalid');
      hasFieldError = true;
    }
    if (!password) {
      passwordError.textContent = 'La contraseña es obligatoria.';
      passwordInput.classList.add('is-invalid');
      hasFieldError = true;
    }
    if (hasFieldError) return;

    const { username: validUsername, password: validPassword } = StorageService.session.VALID_CREDENTIALS;

    // Validación de usuario incorrecto (independiente de la contraseña)
    if (username !== validUsername) {
      usernameInput.classList.add('is-invalid');
      showGeneralError('Usuario incorrecto. Verifica e intenta de nuevo.');
      return;
    }

    // Validación de contraseña incorrecta
    if (password !== validPassword) {
      passwordInput.classList.add('is-invalid');
      showGeneralError('Contraseña incorrecta. Verifica e intenta de nuevo.');
      return;
    }

    // Credenciales correctas
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner"></span> Verificando...';

    setTimeout(() => {
      StorageService.session.login(username);
      window.location.href = 'dashboard.html';
    }, 400);
  });
})();
