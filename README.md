# Simulador de Pagos UC + CFU

Simulador web orientado a asesores comerciales para estimar
el costo y las cuotas asociadas a programas UC + CFU.

## Tecnologías

- HTML5
- CSS3
- JavaScript ES Modules
- JSON

## Estructura

```text
simulador-pagos-uc-cfu/
│
├── index.html
├── css/
│   └── styles.css
│
├── js/
│   ├── app.js
│   ├── payment-calculator.js
│   ├── data-service.js
│   ├── ui-controller.js
│   └── constants.js
│
├── data/
│   ├── Costos.csv
│   ├── programs.json
│   ├── curricula.json
│   ├── credit-costs.json
│   └── scholarships.json
│
├── assets/
│   ├── images/
│   ├── icons/
│   └── logos/
│
├── components/
│   ├── header.js
│   ├── form.js
│   ├── results.js
│   └── payment-summary.js
│
└── README.md#



Uso
Abrir index.html en un navegador compatible.
Seleccionar el programa UC y la malla curricular.
Ingresar o seleccionar los datos de la simulación.
Revisar el cálculo de arancel, beneficios y cuotas en el resumen.
Desarrollo
app.js: punto de entrada y arranque de la aplicación.
payment-calculator.js: lógica para calcular montos y cuotas.
data-service.js: carga los datos desde los archivos JSON.
ui-controller.js: controla la interacción de la interfaz de usuario.
constants.js: valores y configuraciones compartidas.
components/: componentes reutilizables para la interfaz.
Datos
Los archivos JSON en data/ contienen:

programas disponibles
mallas curriculares
costos de crédito
becas y beneficios

Contribución
Clonar el repositorio.
Crear una rama para la mejora.
Hacer cambios y probar localmente.
Enviar una solicitud de extracción (pull request).
Licencia
Proyecto de ejemplo / sin licencia específica definida. ``````