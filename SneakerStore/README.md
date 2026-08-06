# 🛒 SneakerStore — Sistema de Ventas de Tenis

Aplicación web para la gestión de inventario y ventas de una tienda de tenis, desarrollada como proyecto académico (Tarea 4). Construida 100% con **HTML5, CSS3 y JavaScript Vanilla**, sin frameworks ni backend: toda la información persiste en el **LocalStorage** del navegador.

## 📋 Descripción

SneakerStore permite a un administrador autenticarse, visualizar estadísticas clave en un dashboard, gestionar el catálogo de tenis (CRUD completo) y registrar ventas con cálculo automático de ITBIS, actualización de inventario en tiempo real y generación de factura.

## 🚀 Tecnologías

| Tecnología    | Uso                                              |
| ------------- | ------------------------------------------------- |
| HTML5         | Estructura semántica de las 4 páginas de la app  |
| CSS3          | Diseño responsive, tema oscuro, animaciones      |
| JavaScript ES6+ | Lógica de negocio, validaciones, manipulación del DOM |
| LocalStorage  | Persistencia de sesión, productos y ventas       |
| Font Awesome 6 | Iconografía                                      |

No se utilizan frameworks (React, Vue, Angular) ni bases de datos externas.

## 📁 Estructura del proyecto

```
SneakerStore/
├── css/
│   ├── styles.css        # Estilos base: layout, componentes, tema
│   └── animations.css    # Animaciones y transiciones
├── js/
│   ├── storage.js        # Capa de acceso a LocalStorage (sesión, productos, ventas)
│   ├── validation.js     # Reglas de validación de formularios
│   ├── utils.js          # Helpers: formato, DOM, toasts, modales, layout
│   ├── login.js           # Controlador de index.html
│   ├── dashboard.js       # Controlador de dashboard.html
│   ├── products.js        # Controlador de products.html (CRUD)
│   └── sales.js           # Controlador de sales.html
├── images/
│   └── sneaker-*.svg      # Imágenes de productos (placeholders vectoriales)
├── index.html              # Login
├── dashboard.html           # Dashboard con estadísticas
├── products.html             # Inventario / CRUD de tenis
├── sales.html                 # Módulo de ventas
└── README.md
```

## 🔐 Acceso al sistema

| Usuario | Contraseña |
| ------- | ---------- |
| `admin` | `1234`     |

El sistema valida usuario incorrecto, contraseña incorrecta y campos vacíos, mostrando mensajes de error específicos. Al ingresar correctamente se muestra un mensaje de bienvenida en el Dashboard. El botón **Cerrar sesión** (visible en el sidebar de todas las páginas internas) elimina la sesión activa y redirige al login.

## ▶️ Cómo ejecutar

No requiere instalación de dependencias. Basta con abrir `index.html` en un navegador moderno (Chrome, Edge, Firefox):

1. Descarga o clona el repositorio.
2. Abre la carpeta `SneakerStore/`.
3. Haz doble clic en `index.html`, o sírvela con un servidor estático local, por ejemplo:

   ```bash
   npx serve .
   # o
   python -m http.server 5500
   ```

4. Ingresa con `admin` / `1234`.

> Al primer ingreso, la aplicación siembra automáticamente 6 productos de ejemplo (`storage.js → seedIfEmpty`) para que el dashboard y el catálogo no se vean vacíos.

## 🧭 Módulos

### Dashboard
- Cantidad total de modelos de tenis registrados.
- Unidades totales en inventario.
- Valor monetario total del inventario.
- Cantidad de ventas realizadas.
- Ingresos totales generados.
- Últimos productos agregados y últimas ventas registradas.

### Inventario de Tenis (CRUD)
Cada tenis tiene: ID automático, marca, modelo, categoría, color, talla, precio, cantidad disponible, descripción e imagen.

- **Crear**: modal con formulario validado.
- **Consultar**: vista de tarjetas (cards) o tabla, y modal de detalle.
- **Editar**: mismo formulario, precargado con los datos actuales.
- **Eliminar**: modal de confirmación.
- **Buscar**: por marca, modelo, categoría o color (en tiempo real).
- **Filtrar**: por categoría y por marca.
- **Ordenar**: por precio, nombre o stock (ascendente/descendente), incluyendo orden por columna en la vista de tabla.

### Ventas
- Registro de venta: cliente, producto, cantidad.
- Cálculo automático de subtotal, ITBIS (18%) y total, con vista previa en vivo dentro del modal.
- Al confirmar, descuenta automáticamente el inventario del producto vendido.
- Si la cantidad solicitada supera el stock disponible, se bloquea la venta y se muestra un mensaje de error.
- Genera una factura (modal de confirmación) con el detalle completo de la transacción.
- Tabla histórica de ventas con búsqueda y reimpresión de factura.

## ✅ Validaciones implementadas

- Todos los campos obligatorios (marca, modelo, categoría, color, talla, precio, cantidad, descripción, cliente, producto).
- Precio debe ser mayor que cero.
- Cantidad debe ser mayor o igual a cero (inventario) o mayor que cero (ventas).
- No se permiten letras en campos numéricos (talla, cantidad).
- No se permiten valores negativos.
- No se permite registrar una venta sin stock suficiente.
- No se permite guardar formularios con datos vacíos.
- Mensajes de error amigables y específicos por campo, más una alerta general por formulario.

## 🎨 Diseño

Interfaz oscura, moderna e inspirada en Nike / Adidas / FootLocker: tipografía bold, acentos en naranja y cian, tarjetas con sombra e hover, tabla con encabezados ordenables, sidebar fijo con navegación activa, navbar superior con avatar de usuario, modales centrados con transición de escala, toasts de notificación y animaciones de entrada (`fadeInUp`, `scaleIn`, `slideInRight`). Totalmente responsive: el sidebar colapsa a menú hamburguesa en pantallas menores a 992px.

## 📸 Capturas del sistema

| Login | Dashboard |
| --- | --- |
| ![Login](../docs/screenshots/01-login.png) | ![Dashboard](../docs/screenshots/02-dashboard.png) |

| Inventario (tarjetas) | Inventario (tabla) |
| --- | --- |
| ![Inventario en tarjetas](../docs/screenshots/03-products-grid.png) | ![Inventario en tabla](../docs/screenshots/04-products-table.png) |

| Formulario de producto | Factura de venta |
| --- | --- |
| ![Modal de nuevo producto](../docs/screenshots/05-product-modal.png) | ![Factura generada](../docs/screenshots/07-invoice.png) |

## 🏗️ Buenas prácticas aplicadas

- Separación de responsabilidades: `storage.js` (datos) / `validation.js` (reglas) / `utils.js` (UI genérica) / controladores por página.
- Funciones puras y reutilizables (formateo de moneda/fecha, validadores genéricos).
- Manejo defensivo de errores al leer/escribir LocalStorage.
- Nomenclatura descriptiva (`ProductStorageService`, `ValidationService`, etc.).
- Atributos `data-testid` en los elementos clave de la interfaz para permitir automatización confiable con Selenium (ver proyecto `SneakerStoreAutomation`).

## 🔗 Proyecto relacionado

Las pruebas automatizadas end-to-end de esta aplicación se encuentran en [`../SneakerStoreAutomation`](../SneakerStoreAutomation), un proyecto Node.js independiente basado en Selenium WebDriver + Mocha + Chai + Mochawesome.
