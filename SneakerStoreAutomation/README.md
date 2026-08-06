# 🤖 SneakerStoreAutomation — Suite de Pruebas Automatizadas E2E

Proyecto Node.js independiente que automatiza las pruebas end-to-end de [`SneakerStore`](../SneakerStore) utilizando **Selenium WebDriver**, **Mocha**, **Chai** y **Mochawesome**, siguiendo el patrón **Page Object Model (POM)**. No utiliza Selenium IDE: todos los flujos están escritos en JavaScript.

## 🚀 Tecnologías

| Tecnología             | Uso                                                        |
| ----------------------- | ----------------------------------------------------------- |
| Node.js                | Entorno de ejecución                                       |
| Selenium WebDriver 4.x  | Automatización del navegador Chrome                         |
| Selenium Manager        | Gestión automática del binario de ChromeDriver ("WebDriver Manager"), incluido de forma nativa en `selenium-webdriver` ≥ 4.6 |
| Mocha                  | Framework de pruebas (test runner)                          |
| Chai                   | Aserciones (`expect`)                                       |
| Mochawesome             | Reporte HTML visual de resultados                            |
| mochawesome-merge / marge | Combinar y generar el reporte HTML final                   |

> **Nota sobre "WebDriver Manager":** en lugar del paquete `chromedriver` (que fija una versión específica y puede desincronizarse de la versión de Chrome instalada), este proyecto usa **Selenium Manager**, la herramienta de gestión de drivers incluida en `selenium-webdriver` desde la versión 4.6. Cumple el mismo rol: detecta el Chrome instalado y descarga/cachea automáticamente el ChromeDriver compatible antes de cada ejecución, sin configuración manual.

## 📁 Estructura del proyecto

```
SneakerStoreAutomation/
├── pages/                    # Page Object Model
│   ├── BasePage.js           # Clase base: esperas, clicks, selects, modales, toasts
│   ├── LoginPage.js
│   ├── DashboardPage.js
│   ├── ProductsPage.js
│   └── SalesPage.js
├── tests/                    # Casos de prueba (Mocha + Chai)
│   ├── login.test.js
│   ├── createProduct.test.js
│   ├── readProduct.test.js
│   ├── updateProduct.test.js
│   ├── deleteProduct.test.js
│   └── sales.test.js
├── utils/
│   ├── driver.js             # Servidor estático + construcción de WebDriver + root hooks globales
│   ├── screenshots.js        # Capturas de pantalla (éxito/fallo)
│   └── report.js             # Logger con timestamps + cronómetro de ejecución
├── reports/                  # Salida generada: JSON, HTML, logs (no versionado)
├── screenshots/               # Capturas generadas por las pruebas (no versionado)
├── .mocharc.json              # Configuración de Mocha (timeout, reporter, root hooks)
├── .gitignore
├── package.json
└── README.md
```

## 🧩 Patrón Page Object Model (POM)

`BasePage` centraliza toda interacción genérica con Selenium (esperas explícitas, clicks, escritura, manejo de `<select>`, apertura/cierre de modales, lectura de toasts). Cada página concreta (`LoginPage`, `DashboardPage`, `ProductsPage`, `SalesPage`) extiende `BasePage` y solo declara **localizadores** (basados en atributos `data-testid` de la aplicación) y **flujos de negocio** (`login()`, `createProduct()`, `registerSale()`, etc.). Los archivos de `tests/` nunca usan selectores CSS/XPath directamente: siempre pasan por los Page Objects, evitando así duplicación de código.

## ▶️ Instalación

Requisitos previos: **Node.js 18+** y **Google Chrome** instalado.

```bash
cd SneakerStoreAutomation
npm install
```

Esto instala `selenium-webdriver`, `mocha`, `chai`, `mochawesome` y utilidades de reporte. No es necesario instalar ChromeDriver manualmente: Selenium Manager lo resuelve en tiempo de ejecución.

## ▶️ Cómo ejecutar las pruebas

El `before`/`after` global (definidos en `utils/driver.js` mediante los root hooks `mochaGlobalSetup`/`mochaGlobalTeardown` de Mocha) levantan automáticamente un servidor HTTP estático que sirve la carpeta `../SneakerStore` en `http://127.0.0.1:5678`, por lo que **no hace falta abrir la app manualmente**.

```bash
# Ejecutar toda la suite (navegador visible)
npm test

# Ejecutar en modo headless (recomendado para CI)
HEADLESS=true npm test        # Git Bash / Linux / macOS
$env:HEADLESS="true"; npm test   # PowerShell

# Ejecutar únicamente un módulo
npm run test:login
npm run test:products
npm run test:sales
```

Variables de entorno soportadas:

| Variable   | Descripción                                             | Valor por defecto |
| ---------- | --------------------------------------------------------- | ------------------ |
| `HEADLESS` | `true` para correr Chrome sin interfaz gráfica            | `false`             |
| `PORT`     | Puerto del servidor estático que sirve `SneakerStore`      | `5678`              |

## 📊 Cómo generar y ver los reportes

El script `posttest` se ejecuta automáticamente al finalizar `npm test` y:

1. Combina los reportes JSON individuales (`mochawesome-merge`) en `reports/mochawesome/merged.json`.
2. Genera el reporte HTML final (`marge`) en `reports/html/merged-report.html`, con estilos inline y gráficos de resumen (pass/fail, duración).

Para regenerarlo manualmente:

```bash
npm run report:merge
npm run report:generate
```

Luego abre `reports/html/merged-report.html` en el navegador.

El reporte HTML incluye, por cada prueba: estado (pass/fail), **tiempo de ejecución**, mensajes de aserción y stack trace en caso de fallo. Los **logs** con timestamp de cada paso se guardan además en `reports/logs/execution.log` (generados por `utils/report.js`).

## 📸 Capturas de pantalla

`utils/screenshots.js` expone `captureTestResult(driver, mochaTest)`, invocado en el hook `afterEach` de cada archivo de prueba. Genera automáticamente una captura en `/screenshots` tanto si el test **pasa** como si **falla**, con nomenclatura:

```
<passed|failed>__<nombre-del-test>__<timestamp>.png
```

Esto permite adjuntar evidencia visual de cada ejecución, exigida por los criterios del proyecto.

## ✅ Cobertura de pruebas

| Archivo                    | Historia de Usuario | Casos cubiertos                                                                 |
| --------------------------- | -------------------- | --------------------------------------------------------------------------------- |
| `login.test.js`             | HU-01                | Login exitoso, usuario incorrecto, contraseña incorrecta, campos vacíos, mostrar/ocultar contraseña, cerrar sesión |
| `createProduct.test.js`     | HU-02                | Creación exitosa, campos obligatorios vacíos, precio ≤ 0, letras/negativos en cantidad |
| `readProduct.test.js`       | HU-02                | Listado inicial, búsqueda, estado vacío, filtro por categoría, orden por precio, ver detalle |
| `updateProduct.test.js`     | HU-02                | Edición exitosa, campo obligatorio vacío al editar, cantidad negativa            |
| `deleteProduct.test.js`     | HU-02                | Eliminación exitosa con confirmación, cancelar eliminación                        |
| `sales.test.js`             | HU-03                | Venta exitosa + factura + descuento de inventario, stock insuficiente, campos obligatorios, cantidad cero |

Cada archivo incluye al menos: **un camino feliz**, **una prueba negativa** y **una prueba de límites**, según lo requerido por el proyecto.

## 🧪 Ejecución verificada

Esta suite fue ejecutada de punta a punta contra la aplicación real (`../SneakerStore`) durante el desarrollo del proyecto, con **25/25 pruebas pasando** en modo headless sobre Google Chrome (tiempo total ≈ 2 minutos), generando exitosamente 25 capturas de pantalla, el log de ejecución y el reporte HTML final. Esto confirma que la aplicación web y la suite de automatización son coherentes entre sí.

## 🔗 Proyecto relacionado

La aplicación bajo prueba se encuentra en [`../SneakerStore`](../SneakerStore).
