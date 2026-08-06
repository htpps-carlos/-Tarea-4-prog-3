# Guía para Grabar el Video de Entrega — SneakerStore

Guía paso a paso para grabar el video de sustentación del proyecto. Duración sugerida total: **8 a 12 minutos**. Usa un grabador de pantalla (OBS Studio, Loom, Xbox Game Bar, etc.) a 1080p, con audio narrando cada paso.

## Preparación previa (no grabar)

1. Ten Google Chrome instalado y cerrado (o con una ventana limpia sin extensiones visibles).
2. Abre una terminal en la carpeta `SneakerStoreAutomation` y ejecuta `npm install` de antemano para que la instalación no aparezca en el video (o, si quieres mostrarla, hazlo en la sección 5).
3. Limpia el `LocalStorage` del navegador para la demo (DevTools → Application → Local Storage → clic derecho → Clear), así se ve el flujo de datos semilla desde cero.
4. Ten a mano el enlace del repositorio y del tablero de Jira.

## Guion sugerido

### 1. Introducción (30–45 s)
- Preséntate y menciona el nombre del proyecto: **SneakerStore — Sistema de Ventas de Tenis**.
- Explica brevemente el objetivo: aplicación web de inventario/ventas + suite de automatización con Selenium.
- Menciona las tecnologías: HTML5, CSS3, JavaScript Vanilla, LocalStorage (app) y Selenium WebDriver, Mocha, Chai, Mochawesome (automatización).

### 2. Login (1–1.5 min)
- Abre `SneakerStore/index.html` en el navegador.
- Muestra el intento de login con usuario incorrecto → error "Usuario incorrecto".
- Muestra el intento con contraseña incorrecta → error "Contraseña incorrecta".
- Muestra el envío con campos vacíos → mensajes de validación por campo.
- Inicia sesión con `admin` / `1234` → resalta la redirección y el mensaje de bienvenida.

### 3. Dashboard (1 min)
- Recorre las tarjetas de estadísticas: modelos, unidades en inventario, valor del inventario, ventas, ingresos.
- Señala la sección de últimos productos y últimas ventas.

### 4. CRUD de Tenis (2–3 min)
- Entra al módulo "Inventario de Tenis".
- Demuestra **búsqueda** (por marca/modelo), **filtro** (categoría/marca) y **orden** (precio/nombre/stock).
- Alterna entre vista de tarjetas y vista de tabla.
- **Crear** un nuevo tenis con datos válidos → muestra el toast de confirmación y el producto en el catálogo.
- Intenta crear uno con un campo vacío o precio en 0 → muestra el bloqueo y el mensaje de error.
- **Editar** el producto recién creado (cambia precio o cantidad) → muestra el cambio reflejado.
- **Eliminar** el producto (con el modal de confirmación).

### 5. Registro de Ventas (1.5–2 min)
- Entra al módulo "Ventas".
- Registra una venta válida: cliente, producto, cantidad → muestra el cálculo de subtotal/ITBIS/total y la factura generada.
- Vuelve al inventario y muestra que el stock del producto vendido disminuyó automáticamente.
- Intenta una venta con cantidad mayor al stock disponible → muestra el mensaje de error de stock insuficiente.

### 6. Automatización con Selenium (2–3 min)
- Cambia a la terminal, ubícate en `SneakerStoreAutomation`.
- Explica brevemente la estructura POM (`pages/`, `tests/`, `utils/`).
- Ejecuta `npm test` (o `HEADLESS=true npm test` si prefieres no mostrar el navegador abriéndose y cerrándose repetidamente).
- Si corres en modo visible, deja que se vea al menos un archivo de pruebas ejecutándose en el navegador (por ejemplo `npm run test:login`).
- Muestra en la terminal el resumen final: cantidad de pruebas pasando (`25 passing`).

### 7. Reporte HTML (1 min)
- Abre `SneakerStoreAutomation/reports/html/merged-report.html` en el navegador.
- Recorre el resumen de resultados, los gráficos y el detalle de una prueba (tiempo de ejecución, aserciones).

### 8. Capturas automáticas (30–45 s)
- Abre la carpeta `SneakerStoreAutomation/screenshots/`.
- Muestra un par de capturas: una de una prueba exitosa (`passed__...png`) y explica que también se generan capturas ante fallos (`failed__...png`).

### 9. Repositorio en GitHub (30–45 s)
- Abre `https://github.com/htpps-carlos/-Tarea-4-prog-3`.
- Recorre la estructura de carpetas y muestra el historial de commits.

### 10. Historias en Jira (30–45 s)
- Abre el tablero de Jira con las 5 historias de usuario cargadas (ver `docs/HISTORIAS_USUARIO.md`).
- Abre una historia y muestra sus criterios de aceptación y casos de prueba.

## Cierre (15–20 s)
- Resume brevemente lo mostrado y agradece la atención.

## Checklist final antes de subir el video

- [ ] Se muestra el login con sus 3 validaciones (usuario, contraseña, campos vacíos).
- [ ] Se muestra el Dashboard con estadísticas.
- [ ] Se muestra el CRUD completo (crear, consultar, editar, eliminar).
- [ ] Se muestra el registro de una venta con factura y descuento de inventario.
- [ ] Se muestra la ejecución de la suite de Selenium.
- [ ] Se muestra el reporte HTML de Mochawesome.
- [ ] Se muestran las capturas automáticas.
- [ ] Se muestra el repositorio en GitHub.
- [ ] Se muestran las historias de usuario en Jira.
- [ ] El audio es claro y el video no supera los 12 minutos.
