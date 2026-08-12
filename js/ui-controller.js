import { SELECTORS } from "./constants.js";
import { renderResults } from "../components/results.js";


/**
 * Devuelve los valores únicos de una columna, sobre un
 * subconjunto ya filtrado de filas de costos.
 */
function getUniqueValues(rows, key) {

    return [...new Set(
        rows.map(row => row[key])
    )].sort();
}


/**
 * Llena un <select> con opciones y lo habilita.
 * Si no hay opciones, lo deja deshabilitado con un placeholder.
 */
function populateSelect(selectElement, options, {
    placeholderEmpty,
    placeholderReady
}) {

    if (!options.length) {

        selectElement.innerHTML = `
            <option value="">${placeholderEmpty}</option>
        `;

        selectElement.disabled = true;

        return;
    }

    selectElement.innerHTML = `
        <option value="">${placeholderReady}</option>
        ${options
            .map(option => `
                <option value="${option}">${option}</option>
            `)
            .join("")}
    `;

    selectElement.disabled = false;
}


/**
 * Resetea un select dependiente a su estado inicial deshabilitado.
 */
function resetSelect(selectElement, placeholder) {

    selectElement.innerHTML = `
        <option value="">${placeholder}</option>
    `;

    selectElement.disabled = true;
}


export function initializeUI({
    simulatorData,
    calculateCareer
}) {
    const form = document.getElementById(
        SELECTORS.simulatorForm
    );

    const resultsContainer = document.getElementById(
        SELECTORS.resultsContainer
    );

    const modalitySelect = document.getElementById(
        SELECTORS.modalitySelect
    );

    const sedeSelect = document.getElementById(
        SELECTORS.sedeSelect
    );

    const programSelect = document.getElementById(
        SELECTORS.programSelect
    );

    const planSelect = document.getElementById(
        SELECTORS.planSelect
    );

    const subvencionSelect = document.getElementById(
        SELECTORS.subvencionSelect
    );

    const creditsInput = document.getElementById(
        SELECTORS.creditsInput
    );

    const scholarshipSelect = document.getElementById(
        SELECTORS.scholarshipSelect
    );

    const creditsContainer = document.getElementById("credits-input-container");
    const exchangeRateContainer = document.getElementById("exchange-rate-container");
    const fourPlusOneInfo = document.getElementById("four-plus-one-info");


    if (
        !form ||
        !resultsContainer ||
        !modalitySelect ||
        !sedeSelect ||
        !programSelect ||
        !planSelect ||
        !subvencionSelect ||
        !creditsInput ||
        !scholarshipSelect
    ) {
        console.error(
            "No se encontraron todos los elementos de la interfaz de simulación."
        );
        return;
    }

    const costos = simulatorData.costos;


    // --- Cascada: Modalidad → Sede ---
    modalitySelect.addEventListener("change", () => {

        const modalidad = modalitySelect.value;

        resetSelect(programSelect, "Primero elige modalidad y sede");
        resetSelect(subvencionSelect, "Primero elige la carrera");

        if (!modalidad) {
            resetSelect(sedeSelect, "Primero elige la modalidad");
            return;
        }

        const sedesDisponibles = getUniqueValues(
            costos.filter(row => row.Modalidad === modalidad),
            "Sede"
        );

        populateSelect(sedeSelect, sedesDisponibles, {
            placeholderEmpty: "Sin sedes para esta modalidad",
            placeholderReady: "Seleccionar sede"
        });
    });


    // --- Cascada: Sede → Carrera ---
    sedeSelect.addEventListener("change", () => {

        const modalidad = modalitySelect.value;
        const sede = sedeSelect.value;

        resetSelect(subvencionSelect, "Primero elige la carrera");

        if (!sede) {
            resetSelect(programSelect, "Primero elige modalidad y sede");
            return;
        }

        const carrerasDisponibles = getUniqueValues(
            costos.filter(row =>
                row.Modalidad === modalidad &&
                row.Sede === sede
            ),
            "Carrera"
        );

        populateSelect(programSelect, carrerasDisponibles, {
            placeholderEmpty: "Sin carreras para esta sede",
            placeholderReady: "Seleccionar carrera"
        });
    });


    // --- Cascada: Carrera → Subvención ---
    programSelect.addEventListener("change", () => {

        const modalidad = modalitySelect.value;
        const sede = sedeSelect.value;
        const carrera = programSelect.value;

        if (!carrera) {
            resetSelect(subvencionSelect, "Primero elige la carrera");
            return;
        }

        const filasCarrera = costos.filter(row =>
            row.Modalidad === modalidad &&
            row.Sede === sede &&
            row.Carrera === carrera
        );

        if (!filasCarrera.length) {
            resetSelect(subvencionSelect, "Sin subvenciones para esta carrera");
            return;
        }

        subvencionSelect.innerHTML = `
            <option value="">Seleccionar Escala</option>
            ${filasCarrera
                .map(row => `
                    <option value="${row.SubvencionCodigo}">
                        ${row.SubvencionCodigo}
                    </option>
                `)
                .join("")}
        `;

        subvencionSelect.disabled = false;
    });

    // --- Plan → muestra Créditos (Regular) o Tipo de cambio + info (4+1) ---
    planSelect.addEventListener("change", () => {

        const selectedPlan = planSelect.value;

        const isRegular =
            selectedPlan === "regular";

        const isFourPlusOne =
            selectedPlan === "four-plus-one";

        /*
        * ============================================
        * CRÉDITOS
        * ============================================
        *
        * Visible únicamente en REGULAR.
        */
        if (creditsContainer) {

            creditsContainer.classList.toggle(
                "is-hidden",
                !isRegular
            );
        }

        if (creditsInput) {

            creditsInput.required = isRegular;

            /*
            * Si cambia a 4+1, limpiamos
            * los créditos ingresados anteriormente.
            */
            if (!isRegular) {
                creditsInput.value = "";
            }
        }


        /*
        * ============================================
        * TIPO DE CAMBIO
        * ============================================
        *
        * Visible únicamente en 4+1.
        */
        if (exchangeRateContainer) {

            exchangeRateContainer.classList.toggle(
                "is-hidden",
                !isFourPlusOne
            );
        }


        /*
        * ============================================
        * INFORMACIÓN 4+1
        * ============================================
        *
        * Visible únicamente en 4+1.
        */
        if (fourPlusOneInfo) {

            fourPlusOneInfo.classList.toggle(
                "is-hidden",
                !isFourPlusOne
            );
        }

    });


    form.addEventListener("submit", event => {

        event.preventDefault();


        const modalidad =
            modalitySelect.value;

        const sede =
            sedeSelect.value;

        const carrera =
            programSelect.value;

        const planId =
            planSelect.value;

        const subvencionCodigo =
            subvencionSelect.value;

        const selectedScholarship =
            simulatorData.scholarships.find(
                scholarship =>
                    scholarship.id ===
                    scholarshipSelect.value
            );


        let selectedCurriculum;

        if (planId === "four-plus-one") {

            selectedCurriculum = simulatorData.curricula.find(
                curriculum =>
                    curriculum.programId === carrera &&
                    curriculum.planId === planId
            );

            if (!selectedCurriculum) {

                resultsContainer.innerHTML = `
                    <div class="card">
                        <p>
                            No existe una malla 4+1 configurada
                            para la carrera seleccionada.
                        </p>
                    </div>
                `;

                return;
            }

        } else {

            const creditos = Number(creditsInput.value);

            if (!creditos || creditos <= 0) {

                resultsContainer.innerHTML = `
                    <div class="card">
                        <p>
                            Ingresa una cantidad de créditos válida.
                        </p>
                    </div>
                `;

                return;
            }

            // Plan Regular: no depende de curricula.json — el periodo
            // se arma al vuelo con los créditos que ingresó el usuario.
            selectedCurriculum = {
                programId: carrera,
                planId: "regular",
                name: `${carrera} - Regular`,
                periods: [
                    {
                        id: "custom-period",
                        label: "Créditos matriculados",
                        type: "cycle",
                        order: 1,
                        credits: {
                            uc: creditos,
                            cfu: 0
                        }
                    }
                ]
            };
        }



        const selectedCosto =
            costos.find(row =>
                row.Modalidad === modalidad &&
                row.Sede === sede &&
                row.Carrera === carrera &&
                row.SubvencionCodigo === subvencionCodigo
            );


        if (!selectedCosto) {

            resultsContainer.innerHTML = `
                <div class="card">
                    <p>
                        No se encontró un precio configurado
                        para esta combinación.
                    </p>
                </div>
            `;

            return;
        }


        const discountPercentage =
            selectedScholarship?.discountPercentage ?? 0;


        try {

            const careerResult =
                calculateCareer({
                    curriculum: selectedCurriculum,
                    costo: selectedCosto,
                    settings: simulatorData.settings,
                    discountPercentage,
                    pricing: simulatorData.pricing
                });


            resultsContainer.innerHTML =
                renderResults({
                    periods: careerResult.periods,
                    overview: careerResult,
                    planId
                });

        } catch (error) {

            console.error(error);

            resultsContainer.innerHTML = `
                <div class="card">
                    <p>
                        No se pudo calcular la simulación.
                    </p>
                </div>
            `;
        }
    });
}