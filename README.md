# 🛒 SneakerStore — Proyecto Completo (Tarea 4)

Repositorio: [`htpps-carlos/-Tarea-4-prog-3`](https://github.com/htpps-carlos/-Tarea-4-prog-3)

Proyecto académico compuesto por **dos subproyectos independientes**:

| Carpeta | Descripción |
| ------- | ----------- |
| [`SneakerStore/`](SneakerStore) | Aplicación web de gestión de ventas de tenis (HTML5 + CSS3 + JavaScript Vanilla + LocalStorage) |
| [`SneakerStoreAutomation/`](SneakerStoreAutomation) | Suite de pruebas automatizadas E2E (Selenium WebDriver + Mocha + Chai + Mochawesome, patrón POM) |
| [`docs/`](docs) | Historias de usuario (formato Jira), lista de commits sugerida y guía de grabación del video |

## 🚀 Inicio rápido

```bash
# 1) Abrir la aplicación web
#    Simplemente abre SneakerStore/index.html en el navegador
#    (usuario: admin / contraseña: 1234)

# 2) Ejecutar la suite de automatización
cd SneakerStoreAutomation
npm install
npm test
```

El comando `npm test` levanta automáticamente un servidor estático local que sirve `SneakerStore/`, ejecuta las 25 pruebas E2E contra la aplicación real y genera el reporte HTML en `SneakerStoreAutomation/reports/html/merged-report.html`.

## 📚 Documentación

- [`SneakerStore/README.md`](SneakerStore/README.md) — documentación completa de la aplicación web: módulos, validaciones, diseño y estructura.
- [`SneakerStoreAutomation/README.md`](SneakerStoreAutomation/README.md) — documentación completa de la suite de pruebas: POM, instalación, ejecución, reportes y capturas.
- [`docs/HISTORIAS_USUARIO.md`](docs/HISTORIAS_USUARIO.md) — las 5 historias de usuario del proyecto, listas para copiar en Jira.
- [`docs/COMMITS.md`](docs/COMMITS.md) — historial de commits profesionales sugerido para publicar el proyecto.
- [`docs/GUIA_VIDEO.md`](docs/GUIA_VIDEO.md) — guion y checklist para grabar el video de sustentación.

## 🧱 Arquitectura general

```
tarea 4/
├── SneakerStore/              # Aplicación web (sin frameworks, sin backend)
│   ├── css/
│   ├── js/
│   ├── images/
│   └── *.html
├── SneakerStoreAutomation/    # Proyecto Node.js de automatización (POM)
│   ├── pages/
│   ├── tests/
│   ├── utils/
│   └── reports/ (generado)
├── docs/                       # Documentación de entrega
└── README.md                   # Este archivo
```

## ✅ Estado del proyecto

- Aplicación web funcional: login, dashboard, CRUD de tenis, módulo de ventas — 100% operativa sobre LocalStorage.
- Suite de automatización: **25/25 pruebas pasando** (login, CRUD completo de productos, ventas), con reporte HTML, capturas de pantalla y logs generados automáticamente.
- Documentación de entrega (historias de usuario, commits, guía de video) completa en `docs/`.
