# Historias de Usuario — SneakerStore

Documento con las 5 historias de usuario del proyecto, listas para copiar directamente en Jira (tipo de issue: **Historia/Story**). Cada una incluye título, descripción, actor, prioridad, tipo, precondiciones, postcondiciones, criterios de aceptación, criterios de rechazo y casos de prueba (camino feliz, prueba negativa y prueba de límites), cubiertos por la suite de `SneakerStoreAutomation`.

---

## HU-01 — Inicio de sesión en el sistema

**Título:** Como administrador, quiero iniciar sesión con usuario y contraseña para acceder al panel de gestión de SneakerStore.

**Descripción:**
Como administrador de la tienda, quiero autenticarme con un usuario y contraseña válidos, de manera que pueda acceder de forma segura al panel administrativo y gestionar el inventario y las ventas. El sistema debe validar las credenciales, informar errores claros cuando sean incorrectas o estén vacías, mostrar un mensaje de bienvenida al ingresar y permitir cerrar sesión en cualquier momento.

**Actor:** Administrador de la tienda.

**Prioridad:** Alta.

**Tipo:** Historia de Usuario (Funcional).

**Precondiciones:**
- El usuario tiene acceso a la URL de la aplicación SneakerStore.
- Existen credenciales válidas configuradas en el sistema (`admin` / `1234`).
- No existe una sesión activa previa.

**Postcondiciones:**
- Si las credenciales son válidas, se crea una sesión activa en `LocalStorage` y el usuario es redirigido al Dashboard.
- Si las credenciales son inválidas, no se crea sesión y el usuario permanece en la pantalla de login con un mensaje de error.
- Al cerrar sesión, se elimina la sesión activa y el usuario regresa a la pantalla de login.

**Criterios de aceptación:**
1. Dado que el usuario ingresa `admin` / `1234`, cuando presiona "Iniciar sesión", entonces es redirigido al Dashboard y ve un mensaje de bienvenida con su nombre de usuario.
2. Dado que el usuario ingresa un usuario inexistente, cuando intenta iniciar sesión, entonces el sistema muestra el mensaje "Usuario incorrecto" y no lo autentica.
3. Dado que el usuario ingresa la contraseña incorrecta, cuando intenta iniciar sesión, entonces el sistema muestra el mensaje "Contraseña incorrecta" y no lo autentica.
4. Dado que el usuario deja los campos vacíos, cuando intenta iniciar sesión, entonces se muestran mensajes de error por campo obligatorio y no se envía el formulario.
5. Dado que el usuario tiene una sesión activa, cuando presiona "Cerrar sesión", entonces la sesión se elimina y regresa al login.

**Criterios de rechazo:**
- El sistema NO debe autenticar con usuario correcto y contraseña incorrecta (o viceversa).
- El sistema NO debe permitir enviar el formulario con campos vacíos.
- El sistema NO debe exponer si el error es de usuario o contraseña de forma ambigua (los mensajes deben ser específicos).
- El sistema NO debe mantener accesible el panel administrativo tras cerrar sesión (debe redirigir al login al intentar volver a `dashboard.html` sin sesión activa).

**Casos de prueba:**

| Tipo | Caso | Resultado esperado | Automatizado en |
| --- | --- | --- | --- |
| Camino feliz | Login con `admin` / `1234` | Redirección a `dashboard.html` + mensaje de bienvenida | `tests/login.test.js` → CP-01 |
| Prueba negativa | Login con usuario inexistente | Mensaje "Usuario incorrecto" | `tests/login.test.js` → CP-02 |
| Prueba negativa | Login con contraseña incorrecta | Mensaje "Contraseña incorrecta" | `tests/login.test.js` → CP-03 |
| Prueba de límites | Login con campos vacíos | Mensajes de error por campo obligatorio | `tests/login.test.js` → CP-04 |

---

## HU-02 — Gestión del inventario de tenis (CRUD)

**Título:** Como administrador, quiero crear, consultar, editar y eliminar tenis del inventario para mantener el catálogo actualizado.

**Descripción:**
Como administrador, necesito registrar nuevos modelos de tenis con toda su información (marca, modelo, categoría, color, talla, precio, cantidad, descripción e imagen), consultar el catálogo existente, modificar los datos de un producto ya registrado y eliminar productos que ya no se comercializan, de forma que el inventario mostrado en el sistema siempre refleje la realidad de la tienda.

**Actor:** Administrador de la tienda.

**Prioridad:** Alta.

**Tipo:** Historia de Usuario (Funcional — CRUD).

**Precondiciones:**
- El administrador ha iniciado sesión correctamente.
- Se encuentra en el módulo "Inventario de Tenis".

**Postcondiciones:**
- Al crear un producto válido, este aparece inmediatamente en el catálogo (vista de tarjetas y tabla) con un ID autogenerado.
- Al editar un producto, los cambios se reflejan de inmediato en el catálogo y no se altera su ID.
- Al eliminar un producto (con confirmación), este desaparece del catálogo.
- Los datos persisten en `LocalStorage` entre recargas de página.

**Criterios de aceptación:**
1. Dado un formulario de producto con todos los campos válidos, cuando el administrador presiona "Guardar", entonces el producto se crea y aparece en el catálogo con un mensaje de confirmación.
2. Dado un producto existente, cuando el administrador presiona "Editar", modifica campos válidos y guarda, entonces los cambios se reflejan en el catálogo.
3. Dado un producto existente, cuando el administrador presiona "Eliminar" y confirma, entonces el producto se elimina del catálogo.
4. Dado un producto existente, cuando el administrador presiona "Ver detalle", entonces se muestra toda su información en un modal.
5. Dado el formulario de creación/edición, cuando se deja un campo obligatorio vacío, se ingresa un precio ≤ 0, o se ingresan letras/negativos en cantidad o talla, entonces el sistema rechaza el guardado y muestra mensajes de error específicos por campo.

**Criterios de rechazo:**
- El sistema NO debe crear ni actualizar un producto si falta algún campo obligatorio (marca, modelo, categoría, color, talla, precio, cantidad, descripción).
- El sistema NO debe aceptar un precio igual o menor a cero.
- El sistema NO debe aceptar letras o valores negativos en el campo de cantidad o talla.
- El sistema NO debe eliminar un producto sin confirmación explícita del administrador.

**Casos de prueba:**

| Tipo | Caso | Resultado esperado | Automatizado en |
| --- | --- | --- | --- |
| Camino feliz | Crear producto con datos válidos | Producto creado y visible en catálogo | `tests/createProduct.test.js` → CP-01 |
| Prueba negativa | Crear producto con campos vacíos | Errores de validación, producto no creado | `tests/createProduct.test.js` → CP-02 |
| Prueba de límites | Precio = 0 | Error "debe ser mayor que cero", producto no creado | `tests/createProduct.test.js` → CP-03 |
| Prueba de límites | Cantidad con letras | Error "no puede contener letras", producto no creado | `tests/createProduct.test.js` → CP-04 |
| Camino feliz | Consultar catálogo, buscar, filtrar, ordenar y ver detalle | Resultados correctos en cada operación | `tests/readProduct.test.js` → CP-01 a CP-06 |
| Camino feliz | Editar precio y cantidad de un producto | Cambios reflejados correctamente | `tests/updateProduct.test.js` → CP-01 |
| Prueba negativa | Editar dejando un campo obligatorio vacío | Error de validación, cambios no guardados | `tests/updateProduct.test.js` → CP-02 |
| Prueba de límites | Editar con cantidad negativa | Error de validación | `tests/updateProduct.test.js` → CP-03 |
| Camino feliz | Eliminar producto confirmando | Producto eliminado del catálogo | `tests/deleteProduct.test.js` → CP-01 |
| Prueba negativa | Cancelar eliminación | Producto permanece en el catálogo | `tests/deleteProduct.test.js` → CP-02 |

---

## HU-03 — Registro de ventas con actualización automática de inventario

**Título:** Como administrador, quiero registrar la venta de un tenis para generar una factura y descontar automáticamente el inventario disponible.

**Descripción:**
Como administrador, necesito registrar la venta de un producto indicando cliente, producto y cantidad, de forma que el sistema calcule automáticamente el subtotal, el ITBIS (18%) y el total, descuente la cantidad vendida del inventario, genere una factura de confirmación y evite ventas cuando no exista stock suficiente.

**Actor:** Administrador de la tienda / Cajero.

**Prioridad:** Alta.

**Tipo:** Historia de Usuario (Funcional — Transaccional).

**Precondiciones:**
- El administrador ha iniciado sesión correctamente.
- Existe al menos un producto en el inventario con cantidad disponible mayor a cero.
- El administrador se encuentra en el módulo "Ventas".

**Postcondiciones:**
- Al registrar una venta válida, se crea un nuevo registro de venta con número consecutivo, se descuenta el inventario del producto vendido y se muestra la factura.
- Si no hay stock suficiente, no se crea la venta ni se modifica el inventario.
- El Dashboard refleja el nuevo total de ventas e ingresos inmediatamente después de una venta exitosa.

**Criterios de aceptación:**
1. Dado un producto con stock suficiente, cuando el administrador completa cliente, producto y cantidad válidos y confirma, entonces se registra la venta, se genera la factura con subtotal/ITBIS/total correctos y el inventario disminuye en la cantidad vendida.
2. Dado un producto con stock insuficiente, cuando el administrador intenta vender una cantidad mayor a la disponible, entonces el sistema rechaza la operación y muestra un mensaje de error de stock insuficiente.
3. Dado el formulario de venta, cuando se deja el cliente o el producto sin seleccionar, entonces el sistema muestra errores de campo obligatorio.
4. Dado el formulario de venta, cuando se ingresa una cantidad igual a cero, entonces el sistema rechaza la venta.

**Criterios de rechazo:**
- El sistema NO debe registrar una venta si la cantidad solicitada supera el stock disponible.
- El sistema NO debe registrar una venta con campos obligatorios vacíos (cliente, producto, cantidad).
- El sistema NO debe permitir cantidades negativas, en cero o no numéricas.
- El sistema NO debe descontar inventario si la venta no se completó exitosamente.

**Casos de prueba:**

| Tipo | Caso | Resultado esperado | Automatizado en |
| --- | --- | --- | --- |
| Camino feliz | Registrar venta con stock suficiente | Venta creada, factura generada, inventario descontado | `tests/sales.test.js` → CP-01 |
| Prueba negativa | Vender más unidades de las disponibles | Error "stock insuficiente", venta no creada | `tests/sales.test.js` → CP-02 |
| Prueba de límites | Formulario de venta vacío | Errores de campo obligatorio | `tests/sales.test.js` → CP-03 |
| Prueba de límites | Cantidad igual a cero | Error de validación, venta no creada | `tests/sales.test.js` → CP-04 |

---

## HU-04 — Búsqueda, filtrado y ordenamiento del catálogo

**Título:** Como administrador, quiero buscar, filtrar y ordenar el catálogo de tenis para encontrar productos rápidamente.

**Descripción:**
Como administrador, con un catálogo que puede crecer considerablemente, necesito poder buscar productos por texto libre (marca, modelo, categoría o color), filtrar por categoría y marca, y ordenar los resultados por precio, nombre o stock, tanto en la vista de tarjetas como en la vista de tabla, para ubicar rápidamente el producto que necesito gestionar.

**Actor:** Administrador de la tienda.

**Prioridad:** Media.

**Tipo:** Historia de Usuario (Funcional — Consulta).

**Precondiciones:**
- El administrador ha iniciado sesión correctamente.
- Existen productos registrados en el inventario.

**Postcondiciones:**
- La lista de productos mostrada refleja siempre los criterios de búsqueda/filtro/orden activos.
- Cambiar de vista (tarjetas/tabla) conserva los filtros aplicados.

**Criterios de aceptación:**
1. Dado un término de búsqueda que coincide con algún producto, cuando el administrador escribe en el buscador, entonces solo se muestran los productos coincidentes.
2. Dado un término de búsqueda sin coincidencias, cuando el administrador busca, entonces se muestra un estado vacío informativo.
3. Dado un filtro de categoría o marca seleccionado, cuando el administrador lo aplica, entonces solo se listan los productos que cumplen ese criterio.
4. Dado un criterio de orden (precio, nombre o stock), cuando el administrador lo selecciona, entonces la lista se reordena en consecuencia.

**Criterios de rechazo:**
- El sistema NO debe mostrar productos que no cumplan el filtro activo.
- El sistema NO debe fallar o mostrar una lista vacía incorrecta cuando se combinan búsqueda y filtros compatibles entre sí.

**Casos de prueba:**

| Tipo | Caso | Resultado esperado | Automatizado en |
| --- | --- | --- | --- |
| Camino feliz | Buscar por marca | Solo se listan productos de esa marca | `tests/readProduct.test.js` → CP-02 |
| Prueba negativa | Buscar término inexistente | Estado vacío mostrado | `tests/readProduct.test.js` → CP-03 |
| Camino feliz | Filtrar por categoría | Solo se listan productos de esa categoría | `tests/readProduct.test.js` → CP-04 |
| Camino feliz | Ordenar por precio ascendente | Lista reordenada correctamente | `tests/readProduct.test.js` → CP-05 |

---

## HU-05 — Visualización de estadísticas en el Dashboard

**Título:** Como administrador, quiero ver un dashboard con estadísticas clave al iniciar sesión para tener una visión general del negocio.

**Descripción:**
Como administrador, al ingresar al sistema quiero visualizar de inmediato indicadores clave: cantidad total de modelos de tenis, unidades totales en inventario, valor monetario del inventario, cantidad de ventas realizadas, ingresos totales generados, y los últimos productos y ventas registrados, de forma que pueda evaluar rápidamente el estado del negocio sin navegar por múltiples pantallas.

**Actor:** Administrador de la tienda.

**Prioridad:** Media.

**Tipo:** Historia de Usuario (Funcional — Reporting).

**Precondiciones:**
- El administrador ha iniciado sesión correctamente.

**Postcondiciones:**
- Las estadísticas mostradas reflejan el estado real y actualizado del inventario y las ventas al momento de cargar el Dashboard.

**Criterios de aceptación:**
1. Dado que el administrador inicia sesión, cuando llega al Dashboard, entonces ve un mensaje de bienvenida con su nombre de usuario.
2. Dado el estado actual del inventario, cuando se carga el Dashboard, entonces las tarjetas de estadísticas muestran valores numéricos correctos (modelos, unidades, valor de inventario, ventas, ingresos).
3. Dado que existen productos y ventas registrados, cuando se carga el Dashboard, entonces se listan los últimos productos agregados y las últimas ventas realizadas, ordenados del más reciente al más antiguo.

**Criterios de rechazo:**
- El sistema NO debe mostrar estadísticas desactualizadas tras crear, editar o eliminar un producto, o tras registrar una venta.
- El sistema NO debe permitir el acceso al Dashboard sin una sesión activa.

**Casos de prueba:**

| Tipo | Caso | Resultado esperado | Automatizado en |
| --- | --- | --- | --- |
| Camino feliz | Iniciar sesión y llegar al Dashboard | Mensaje de bienvenida + estadísticas visibles | `tests/login.test.js` → CP-01 |
| Camino feliz | Registrar una venta y verificar impacto en estadísticas | Contador de ventas e ingresos incrementados | `tests/sales.test.js` → CP-01 (verificación indirecta vía `getSalesCount`) |
| Prueba de límites | Acceder a `dashboard.html` sin sesión activa | Redirección forzada a `index.html` | Cubierto por `requireAuth()` en `js/utils.js`; validable manualmente navegando directo a la URL |
