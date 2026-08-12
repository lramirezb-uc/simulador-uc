import { loadSimulatorData } from "./data-service.js";

import {
    calculateCareer
} from "./career-calculator.js";

import { renderHeader } from "../components/header.js";

import {
    renderSimulatorForm
} from "../components/form.js";

import {
    initializeUI
} from "./ui-controller.js";


function getUniqueModalidades(costos) {

    return [...new Set(
        costos.map(row => row.Modalidad)
    )].sort();
}


async function initializeApplication() {
    const app = document.getElementById("app");

    if (!app) {
        console.error("No se encontró el elemento #app.");
        return;
    }

    try {
        app.innerHTML = `
            <div class="simulator-container">
                <div class="card">
                    <p>
                        Cargando simulador...
                    </p>
                </div>
            </div>
        `;

        const simulatorData = await loadSimulatorData();

        const modalidades = getUniqueModalidades(
            simulatorData.costos
        );

        app.innerHTML = `
            ${renderHeader()}

            <main class="simulator-container">
                <div class="simulator-grid">
                    <div id="form-container">
                        ${renderSimulatorForm({
                            modalidades,
                            scholarships: simulatorData.scholarships
                        })}
                    </div>

                    <div id="results-container" class="results-container">
                        <div class="card">
                            <h2 class="card-title">
                                Resultado de la simulación
                            </h2>
                            <p>
                                Completa los datos y presiona
                                "Calcular simulación".
                            </p>
                        </div>
                    </div>
                </div>

                <footer class="simulator-footer">
                    Simulador de Pagos UC + CFU
                </footer>
            </main>
        `;

        initializeUI({
            simulatorData,
            calculateCareer
        });
    } catch (error) {
        console.error("Error al inicializar el simulador:", error);

        app.innerHTML = `
            <div class="simulator-container">
                <div class="card">
                    <h2 class="card-title">
                        Error al cargar el simulador
                    </h2>
                    <p>
                        No se pudieron cargar los datos
                        necesarios para iniciar la aplicación.
                    </p>
                    <small>
                        Revisa la consola del navegador
                        para obtener más información.
                    </small>
                </div>
            </div>
        `;
    }
}

initializeApplication();