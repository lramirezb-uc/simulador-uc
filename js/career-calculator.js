import { calculateFullProgram } from "./payment-calculator.js";


/**
 * Calcula el costo completo de una carrera.
 *
 * @param {Object} params
 * @param {Object} params.curriculum - Plan académico seleccionado.
 * @param {Object} params.costo - Fila de costos.csv ya resuelta
 *   (Modalidad + Sede + Carrera + Subvención) con el precio UC.
 * @param {Object} params.pricing - Configuración de precios CFU (4+1).
 * @param {Object} params.settings - Configuración general.
 * @param {number} params.discountPercentage - Descuento en porcentaje.
 *
 * @returns {Object} Resultado completo de la carrera.
 */
export function calculateCareer({
    curriculum,
    costo,
    pricing,
    settings,
    discountPercentage = 0,
}) {
    if (!curriculum) {
        throw new Error("No se proporcionó un plan académico válido.");
    }

    const periodResults = calculateFullProgram({
        curriculum,
        costo,
        pricing,
        settings
    });

    const periods = periodResults.map(period => {
        const discountAmount = Number(
            ((period.totalCostPen * discountPercentage) / 100).toFixed(2)
        );

        const netAmount = Number(
            (period.totalCostPen - discountAmount).toFixed(2)
        );

        return {
            ...period,
            totalCost: period.totalCostPen,
            discountAmount,
            netAmount,
        };
    });


    const totalCredits = periods.reduce(
        (total, period) =>
            total + period.totalCredits,
        0
    );


    const totalGrossAmount = periods.reduce(
        (total, period) =>
            total + period.totalCost,
        0
    );


    const totalDiscountAmount = periods.reduce(
        (total, period) =>
            total + period.discountAmount,
        0
    );


    const totalCareerCost = periods.reduce(
        (total, period) =>
            total + period.netAmount,
        0
    );


    return {
        totalCycles: periods.length,
        totalCredits,
        totalGrossAmount,
        totalDiscountAmount,
        totalCareerCost,
        periods
    };
}