/**
 * ============================================================
 * TEST CALCULATOR
 * ============================================================
 */

import {
    loadPrograms,
    loadCurricula,
    loadPricing,
    loadSettings
} from "./data-service.js";


import {
    getProgram,
    getProgramPlans,
    getCurriculum,
    calculateFullProgram,
    calculateProgramTotals
} from "./payment-calculator.js";


const PROGRAM_ID =
    "industrial-engineering";

const PLAN_ID =
    "four-plus-one";


function formatNumber(
    value
) {

    return new Intl.NumberFormat(
        "es-PE",
        {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }
    ).format(value);

}


function formatPen(
    value
) {

    return `S/ ${formatNumber(value)}`;

}


function formatUsd(
    value
) {

    return `US$ ${formatNumber(value)}`;

}


async function runTests() {

    console.clear();


    console.log(
        "================================================"
    );

    console.log(
        "SIMULADOR UC + CFU"
    );

    console.log(
        "PRUEBA DEL MOTOR"
    );

    console.log(
        "================================================"
    );


    try {

        /**
         * Cargar datos.
         */

        const [
            programs,
            curricula,
            pricing,
            settings
        ] = await Promise.all([

            loadPrograms(),

            loadCurricula(),

            loadPricing(),

            loadSettings()

        ]);


        console.log(
            "✓ Datos cargados."
        );


        /**
         * Buscar carrera.
         */

        const program =
            getProgram(
                programs,
                PROGRAM_ID
            );


        console.log(
            `✓ Carrera: ${program.name}`
        );


        /**
         * Mostrar planes.
         */

        const plans =
            getProgramPlans(
                program
            );


        console.log(
            "✓ Planes disponibles:"
        );


        console.table(
            plans
        );


        /**
         * Buscar plan.
         */

        const curriculum =
            getCurriculum(

                curricula,

                PROGRAM_ID,

                PLAN_ID

            );


        console.log(
            `✓ Plan seleccionado: ` +
            `${curriculum.name}`
        );


        /**
         * Calcular toda la carrera.
         */

        const results =
            calculateFullProgram({

                curriculum,

                pricing,

                settings

            });


        /**
         * Mostrar periodos.
         */

        console.log(
            "\n================================================"
        );

        console.log(
            "RESUMEN POR PERIODO"
        );

        console.log(
            "================================================"
        );


        console.table(

            results.map(
                result => ({

                    Periodo:
                        result.periodLabel,

                    Tipo:
                        result.periodType,

                    "Créditos UC":
                        result.ucCredits,

                    "Créditos CFU":
                        result.cfuCredits,

                    "Total créditos":
                        result.totalCredits,

                    "Costo UC":
                        formatPen(
                            result.ucCost
                        ),

                    "Costo CFU USD":
                        formatUsd(
                            result.cfuCostUsd
                        ),

                    "Costo CFU PEN":
                        formatPen(
                            result.cfuCostPen
                        ),

                    "TOTAL":
                        formatPen(
                            result.totalCostPen
                        )

                })
            )

        );


        /**
         * Totales.
         */

        const totals =
            calculateProgramTotals(
                results
            );


        console.log(
            "\n================================================"
        );

        console.log(
            "TOTAL DE LA CARRERA"
        );

        console.log(
            "================================================"
        );


        console.log(
            `Créditos UC: ${totals.ucCredits}`
        );


        console.log(
            `Créditos CFU: ${totals.cfuCredits}`
        );


        console.log(
            `Créditos totales: ${totals.totalCredits}`
        );


        console.log(
            `Costo UC: ${formatPen(totals.ucCost)}`
        );


        console.log(
            `Costo CFU: ${formatUsd(totals.cfuCostUsd)}`
        );


        console.log(
            `Costo CFU convertido: ` +
            `${formatPen(totals.cfuCostPen)}`
        );


        console.log(
            `COSTO TOTAL: ` +
            `${formatPen(totals.totalCostPen)}`
        );


        console.log(
            `Tipo de cambio: ` +
            `${settings.exchangeRate.value}`
        );


        console.log(
            "\n✓ PRUEBA FINALIZADA"
        );


    } catch (error) {

        console.error(
            "\n✗ ERROR:"
        );

        console.error(
            error
        );

    }

}


runTests();