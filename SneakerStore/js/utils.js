/**
 * utils.js
 * Funciones reutilizables de propósito general: formato, DOM helpers y
 * componentes visuales compartidos (toasts) usados por todas las páginas.
 */

const CurrencyFormatter = new Intl.NumberFormat('es-DO', {
  style: 'currency',
  currency: 'DOP'
});

const DateFormatter = new Intl.DateTimeFormat('es-DO', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit'
});

function formatCurrency(value) {
  return CurrencyFormatter.format(Number(value) || 0);
}

function formatDate(isoString) {
  if (!isoString) return '-';
  return DateFormatter.format(new Date(isoString));
}

function qs(selector, scope = document) {
  return scope.querySelector(selector);
}

function qsa(selector, scope = document) {
  return Array.from(scope.querySelectorAll(selector));
}

function escapeHtml(value) {
  const div = document.createElement('div');
  div.textContent = value ?? '';
  return div.innerHTML;
}

/**
 * Muestra una notificación tipo "toast" en la esquina de la pantalla.
 * type: 'success' | 'error' | 'warning' | 'info'
 */
function showToast(message, type = 'info', duration = 3500) {
  let container = qs('#toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const icons = {
    success: 'fa-circle-check',
    error: 'fa-circle-xmark',
    warning: 'fa-triangle-exclamation',
    info: 'fa-circle-info'
  };

  // Se retiran los toasts anteriores para que siempre haya, a lo sumo, una
  // notificación visible: evita solapamientos confusos para el usuario y
  // ambigüedad al leer el último mensaje mostrado (p. ej. en pruebas E2E).
  qsa('.toast', container).forEach((existingToast) => existingToast.remove());

  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  toast.setAttribute('data-testid', 'toast');
  toast.innerHTML = `
    <i class="fa-solid ${icons[type] || icons.info}"></i>
    <span class="toast__message">${escapeHtml(message)}</span>
  `;

  container.appendChild(toast);

  requestAnimationFrame(() => toast.classList.add('toast--visible'));

  setTimeout(() => {
    toast.classList.remove('toast--visible');
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

/**
 * Abre/cierra modales controlados por atributo [data-modal].
 */
function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (!modal) return;
  modal.classList.add('modal--open');
  document.body.classList.add('no-scroll');
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (!modal) return;
  modal.classList.remove('modal--open');
  document.body.classList.remove('no-scroll');
}

function closeAllModals() {
  qsa('.modal--open').forEach((modal) => modal.classList.remove('modal--open'));
  document.body.classList.remove('no-scroll');
}

/**
 * Genera iniciales de un nombre completo, usadas en el avatar del navbar.
 */
function getInitials(name) {
  if (!name) return '?';
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

/**
 * Protege una página: si no hay sesión activa redirige al login.
 * Debe llamarse al inicio de cada script de página protegida.
 */
function requireAuth() {
  if (!StorageService.session.isAuthenticated()) {
    window.location.href = 'index.html';
  }
}

/**
 * Inicializa elementos comunes de layout (navbar/sidebar) presentes en
 * todas las páginas internas: nombre de usuario, logout, resaltado del
 * enlace activo y toggle de sidebar en móvil.
 */
function initLayout(activePage) {
  const session = StorageService.session.getSession();
  const userNameEl = qs('#current-user-name');
  const userAvatarEl = qs('#current-user-avatar');

  if (session && userNameEl) {
    userNameEl.textContent = session.username;
  }
  if (session && userAvatarEl) {
    userAvatarEl.textContent = getInitials(session.username);
  }

  const logoutBtn = qs('#logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      StorageService.session.logout();
      window.location.href = 'index.html';
    });
  }

  qsa('.sidebar__link').forEach((link) => {
    if (link.dataset.page === activePage) {
      link.classList.add('sidebar__link--active');
    }
  });

  const sidebarToggle = qs('#sidebar-toggle');
  const sidebar = qs('#sidebar');
  if (sidebarToggle && sidebar) {
    sidebarToggle.addEventListener('click', () => {
      sidebar.classList.toggle('sidebar--open');
    });
  }

  qsa('[data-close-modal]').forEach((el) => {
    el.addEventListener('click', (event) => {
      const modalId = event.target.closest('[data-close-modal]').dataset.closeModal;
      closeModal(modalId);
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeAllModals();
  });
}

function debounce(fn, delay = 300) {
  let timeoutId;
  return function debounced(...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn.apply(this, args), delay);
  };
}
