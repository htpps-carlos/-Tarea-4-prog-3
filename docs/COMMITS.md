# Historial de Commits Sugerido — SneakerStore

Lista de commits profesionales para publicar el proyecto en el repositorio [`htpps-carlos/-Tarea-4-prog-3`](https://github.com/htpps-carlos/-Tarea-4-prog-3), en orden cronológico lógico. Cada commit agrupa un conjunto coherente de archivos, siguiendo buenas prácticas (mensajes en modo imperativo, alcance claro, un propósito por commit).

> Este proyecto aún no es un repositorio Git inicializado en el entorno de trabajo. Antes de aplicar estos commits, ejecuta `git init` en la raíz y crea el primer commit; los comandos de ejemplo abajo asumen que ya existe el repositorio y el remoto configurado.

## 1. Initial project structure

```bash
git add SneakerStore/README.md SneakerStoreAutomation/.gitignore docs/
git commit -m "Initial project structure

Define la organización de carpetas del monorepo: la aplicación web
SneakerStore y el proyecto de automatización SneakerStoreAutomation,
junto con la documentación base del proyecto."
```

## 2. Create login module

```bash
git add SneakerStore/index.html SneakerStore/js/login.js SneakerStore/js/storage.js SneakerStore/js/validation.js SneakerStore/js/utils.js SneakerStore/css/
git commit -m "Create login module

Implementa la pantalla de inicio de sesión con validación de usuario
incorrecto, contraseña incorrecta y campos vacíos, gestión de sesión
en LocalStorage y mensaje de bienvenida."
```

## 3. Develop products CRUD

```bash
git add SneakerStore/products.html SneakerStore/js/products.js SneakerStore/images/
git commit -m "Develop products CRUD

Agrega el módulo de inventario de tenis: creación, consulta, edición
y eliminación de productos, con búsqueda, filtros por categoría y
marca, y ordenamiento en vista de tarjetas y tabla."
```

## 4. Implement sales module

```bash
git add SneakerStore/sales.html SneakerStore/js/sales.js SneakerStore/dashboard.html SneakerStore/js/dashboard.js
git commit -m "Implement sales module

Incorpora el registro de ventas con cálculo automático de subtotal,
ITBIS y total, descuento de inventario en tiempo real, generación de
factura y el dashboard con estadísticas del negocio."
```

## 5. Improve validations

```bash
git add SneakerStore/js/validation.js SneakerStore/js/products.js SneakerStore/js/sales.js SneakerStore/js/login.js
git commit -m "Improve validations

Refuerza las reglas de validación compartidas: campos obligatorios,
precios mayores a cero, cantidades no negativas sin letras, y bloqueo
de ventas sin stock suficiente, con mensajes de error consistentes."
```

## 6. Add Selenium automation

```bash
git add SneakerStoreAutomation/package.json SneakerStoreAutomation/.mocharc.json SneakerStoreAutomation/pages/ SneakerStoreAutomation/utils/driver.js
git commit -m "Add Selenium automation

Crea el proyecto SneakerStoreAutomation con Selenium WebDriver, Mocha
y Chai bajo el patrón Page Object Model, incluyendo el servidor
estático de pruebas y la construcción del WebDriver vía Selenium
Manager."
```

## 7. Generate HTML reports

```bash
git add SneakerStoreAutomation/tests/ SneakerStoreAutomation/utils/report.js
git commit -m "Generate HTML reports

Implementa los casos de prueba (login, CRUD de productos y ventas) y
configura Mochawesome para generar reportes HTML con tiempos de
ejecución y logs detallados de cada corrida."
```

## 8. Add screenshots

```bash
git add SneakerStoreAutomation/utils/screenshots.js
git commit -m "Add screenshots

Agrega la captura automática de evidencia visual (éxito y fallo) por
cada prueba ejecutada, integrada en los hooks afterEach de la suite."
```

## 9. Update README

```bash
git add SneakerStore/README.md SneakerStoreAutomation/README.md README.md
git commit -m "Update README

Documenta ambos proyectos: instalación, ejecución, estructura,
validaciones, cobertura de pruebas y generación de reportes."
```

## 10. Final project version

```bash
git add docs/
git commit -m "Final project version

Incorpora las historias de usuario, el mapeo de casos de prueba, la
guía de grabación del video de entrega y ajustes finales de
consistencia entre la aplicación y la suite de automatización."
```

---

### Recomendaciones al aplicar este historial

- Ejecuta cada commit únicamente después de verificar que el código correspondiente funciona (por ejemplo, corriendo `npm test` tras el commit "Add Selenium automation" en adelante).
- Si ya avanzaste el desarrollo de forma distinta, no fuerces este orden exacto: usa esta lista como referencia de granularidad y redacción, no como un script obligatorio.
- Evita `git commit --amend` y `git push --force` sobre commits ya publicados en el repositorio remoto compartido.
