/**
 * ============================================================
 * PAYMENT CALCULATOR
 * ============================================================
 *
 * Motor financiero del simulador.
 *
 * UC:
 * créditos UC × precio por crédito UC
 *
 * CFU:
 * créditos CFU × precio por crédito CFU
 *
 * CFU USD × tipo de cambio = CFU PEN
 *
 * Finalmente:
 * costo UC + costo CFU convertido
 *
 * Además, cada periodo genera 5 cuotas:
 *
 * Cuota 1:
 * 4 créditos + conceptos adicionales
 *
 * Cuotas 2 a 5:
 * saldo de créditos dividido entre 4
 *
 * ============================================================
 */


/**
 * ============================================================
 * GET PROGRAM
 * ============================================================
 */

export function getProgram(
    programsData,
    programId
) {

    const programs =
        Array.isArray(programsData)
            ? programsData
            : programsData.programs;


    const program =
        programs.find(
            item =>
                item.id === programId
        );


    if (!program) {

        throw new Error(
            `Programa no encontrado: ${programId}`
        );

    }


    return program;
}


/**
 * ============================================================
 * GET PROGRAM PLANS
 * ============================================================
 */

export function getProgramPlans(
    program
) {

    return program.plans || [];

}


/**
 * ============================================================
 * GET CURRICULUM
 * ============================================================
 */

export function getCurriculum(
    curriculaData,
    programId,
    planId
) {

    const curricula =
        Array.isArray(curriculaData)
            ? curriculaData
            : curriculaData.curricula;


    const curriculum =
        curricula.find(
            item =>
                item.programId === programId &&
                item.planId === planId
        );


    if (!curriculum) {

        throw new Error(
            `No se encontró la malla para ` +
            `programId="${programId}" ` +
            `planId="${planId}".`
        );

    }


    return curriculum;
}


/**
 * ============================================================
 * GET UC PRICE
 * ============================================================
 */

export function getUcPrice(
    costo
) {

    if (
        !costo ||
        costo.PrecioCredito === undefined
    ) {

        throw new Error(
            "No se encontró el precio por crédito UC " +
            "para la combinación seleccionada."
        );

    }


    return Number(
        costo.PrecioCredito
    );

}


/**
 * ============================================================
 * GET CFU PRICE
 * ============================================================
 */

export function getCfuPrice(
    pricing
) {

    const cfu =
        pricing.providers?.CFU;


    if (
        !cfu ||
        cfu.pricePerCredit === undefined
    ) {

        throw new Error(
            "No se encontró el precio por crédito CFU."
        );

    }


    return Number(
        cfu.pricePerCredit
    );

}


/**
 * ============================================================
 * GET EXCHANGE RATE
 * ============================================================
 */

export function getExchangeRate(
    settings
) {

    const exchangeRate =
        settings?.exchangeRate?.value;


    if (
        exchangeRate === undefined ||
        exchangeRate === null
    ) {

        throw new Error(
            "No se encontró el tipo de cambio."
        );

    }


    return Number(
        exchangeRate
    );

}


/**
 * ============================================================
 * GET ADDITIONAL FEES
 * ============================================================
 *
 * Obtiene los conceptos adicionales configurados
 * en settings.json.
 *
 * Solo se consideran:
 *
 * - enabled === true
 * - amount válido
 *
 * Todos los conceptos están expresados en PEN.
 */

export function getAdditionalFees(
    settings
) {

    const items =
        settings?.additionalFees?.items;


    if (!Array.isArray(items)) {

        return [];

    }


    return items
        .filter(
            item =>
                item.enabled !== false &&
                Number.isFinite(
                    Number(item.amount)
                )
        )
        .map(
            item => ({

                id:
                    item.id,

                name:
                    item.name,

                amount:
                    Number(item.amount),

                currency:
                    item.currency || "PEN"

            })
        );

}


/**
 * ============================================================
 * GET ADDITIONAL FEES TOTAL
 * ============================================================
 */

export function getAdditionalFeesTotal(
    settings
) {

    return getAdditionalFees(
        settings
    )
        .reduce(
            (
                total,
                fee
            ) =>
                total +
                Number(fee.amount || 0),

            0
        );

}


/**
 * ============================================================
 * CALCULATE INSTALLMENTS
 * ============================================================
 *
 * Regla:
 *
 * 5 cuotas por periodo.
 *
 * CUOTA 1
 * -------------------------
 * 4 créditos
 * + conceptos adicionales
 *
 * CUOTAS 2 - 5
 * -------------------------
 * créditos restantes / 4
 *
 * Importante:
 *
 * Para conservar el detalle de UC y CFU, los primeros
 * 4 créditos se descuentan primero de UC y, si faltaran,
 * del componente CFU.
 *
 * Esto permite que el cálculo sea exacto incluso en
 * periodos mixtos del plan 4+1.
 */

export function calculateInstallments({

    period,

    ucCredits,

    cfuCredits,

    ucPricePerCredit,

    cfuPricePerCredit,

    exchangeRate,

    settings

}) {

    const TOTAL_INSTALLMENTS =
        Number(
            settings?.installmentRules?.totalInstallments
        ) || 5;


    const FIRST_CREDIT_AMOUNT =
        Number(
            settings
                ?.installmentRules
                ?.firstInstallment
                ?.creditAmount
        ) || 4;


    const REMAINING_INSTALLMENTS =
        Number(
            settings
                ?.installmentRules
                ?.remainingInstallments
                ?.count
        ) ||
        TOTAL_INSTALLMENTS - 1;


    const additionalFees =
        getAdditionalFees(
            settings
        );


    const additionalFeesTotal =
        additionalFees.reduce(
            (
                total,
                fee
            ) =>
                total +
                Number(fee.amount || 0),

            0
        );


    const totalCredits =
        ucCredits +
        cfuCredits;


    /**
     * Cuántos créditos entran en la primera cuota.
     */

    const firstInstallmentCredits =
        Math.min(
            FIRST_CREDIT_AMOUNT,
            totalCredits
        );


    /**
     * Distribución de los primeros 4 créditos.
     *
     * Primero UC.
     * Luego CFU si fuera necesario.
     */

    const firstUcCredits =
        Math.min(
            ucCredits,
            firstInstallmentCredits
        );


    const firstCfuCredits =
        Math.max(
            0,
            firstInstallmentCredits -
            firstUcCredits
        );


    /**
     * Costo de los créditos de la primera cuota.
     */

    const firstUcCost =
        firstUcCredits *
        ucPricePerCredit;


    const firstCfuCostUsd =
        firstCfuCredits *
        cfuPricePerCredit;


    const firstCfuCostPen =
        firstCfuCostUsd *
        exchangeRate;


    const firstCreditsCostPen =
        firstUcCost +
        firstCfuCostPen;


    /**
     * Total primera cuota.
     */

    const firstInstallmentAmount =
        firstCreditsCostPen +
        additionalFeesTotal;


    /**
     * Créditos restantes.
     */

    const remainingUcCredits =
        Math.max(
            0,
            ucCredits -
            firstUcCredits
        );


    const remainingCfuCredits =
        Math.max(
            0,
            cfuCredits -
            firstCfuCredits
        );


    /**
     * Costo restante de UC.
     */

    const remainingUcCost =
        remainingUcCredits *
        ucPricePerCredit;


    /**
     * Costo restante de CFU.
     */

    const remainingCfuCostUsd =
        remainingCfuCredits *
        cfuPricePerCredit;


    const remainingCfuCostPen =
        remainingCfuCostUsd *
        exchangeRate;


    /**
     * Costo total restante.
     */

    const remainingCreditCostPen =
        remainingUcCost +
        remainingCfuCostPen;


    /**
     * Distribución entre cuotas 2-5.
     */

    const remainingUcPerInstallment =
        REMAINING_INSTALLMENTS > 0
            ? remainingUcCredits /
              REMAINING_INSTALLMENTS
            : 0;


    const remainingCfuPerInstallment =
        REMAINING_INSTALLMENTS > 0
            ? remainingCfuCredits /
              REMAINING_INSTALLMENTS
            : 0;


    const remainingAmountPerInstallment =
        REMAINING_INSTALLMENTS > 0
            ? remainingCreditCostPen /
              REMAINING_INSTALLMENTS
            : 0;


    const installments = [];


    /**
     * ========================================================
     * CUOTA 1
     * ========================================================
     */

    installments.push({

        number: 1,

        credits:
            firstInstallmentCredits,

        ucCredits:
            firstUcCredits,

        cfuCredits:
            firstCfuCredits,

        creditAmount:
            Number(
                firstCreditsCostPen.toFixed(2)
            ),

        additionalFees:
            additionalFees.map(
                fee => ({
                    ...fee
                })
            ),

        additionalFeesAmount:
            Number(
                additionalFeesTotal.toFixed(2)
            ),

        amount:
            Number(
                firstInstallmentAmount.toFixed(2)
            ),

        description:
            additionalFees.length > 0
                ? `4 créditos + ${additionalFees.length} concepto(s) adicional(es)`
                : "4 créditos"

    });


    /**
     * ========================================================
     * CUOTAS 2 - 5
     * ========================================================
     */

    for (
        let number = 2;
        number <= TOTAL_INSTALLMENTS;
        number++
    ) {

        installments.push({

            number,

            credits:
                totalCredits > 0
                    ? totalCredits -
                      firstInstallmentCredits > 0
                        ? (
                            totalCredits -
                            firstInstallmentCredits
                          ) /
                          REMAINING_INSTALLMENTS
                        : 0
                    : 0,

            ucCredits:
                remainingUcPerInstallment,

            cfuCredits:
                remainingCfuPerInstallment,

            creditAmount:
                Number(
                    remainingAmountPerInstallment.toFixed(2)
                ),

            additionalFees: [],

            additionalFeesAmount:
                0,

            amount:
                Number(
                    remainingAmountPerInstallment.toFixed(2)
                ),

            description:
                "Créditos restantes distribuidos en 4 cuotas"

        });

    }


    /**
     * Ajuste de redondeo.
     *
     * Se asegura que la suma de las cuotas sea exactamente
     * igual al costo total de créditos + adicionales.
     */

    const expectedTotal =
        firstInstallmentAmount +
        remainingCreditCostPen;


    const currentTotal =
        installments.reduce(
            (
                total,
                installment
            ) =>
                total +
                Number(
                    installment.amount || 0
                ),

            0
        );


    const difference =
        Number(
            (
                expectedTotal -
                currentTotal
            ).toFixed(2)
        );


    if (
        difference !== 0 &&
        installments.length > 1
    ) {

        const lastInstallment =
            installments[
                installments.length - 1
            ];


        lastInstallment.amount =
            Number(
                (
                    lastInstallment.amount +
                    difference
                ).toFixed(2)
            );


        lastInstallment.creditAmount =
            lastInstallment.amount;

    }


    return installments;

}


/**
 * ============================================================
 * CALCULATE PERIOD COST
 * ============================================================
 */

export function calculatePeriodCost({

    period,

    costo,

    pricing,

    settings

}) {

    /**
     * Créditos.
     */

    const ucCredits =
        Number(
            period.credits?.uc || 0
        );


    const cfuCredits =
        Number(
            period.credits?.cfu || 0
        );


    /**
     * Precios.
     */

    const ucPricePerCredit =
        getUcPrice(
            costo
        );


    const cfuPricePerCredit =
        getCfuPrice(
            pricing
        );


    const exchangeRate =
        getExchangeRate(
            settings
        );


    /**
     * ========================================================
     * COSTO UC
     * ========================================================
     */

    const ucCost =
        ucCredits *
        ucPricePerCredit;


    /**
     * ========================================================
     * COSTO CFU USD
     * ========================================================
     */

    const cfuCostUsd =
        cfuCredits *
        cfuPricePerCredit;


    /**
     * ========================================================
     * COSTO CFU PEN
     * ========================================================
     */

    const cfuCostPen =
        cfuCostUsd *
        exchangeRate;


    /**
     * ========================================================
     * COSTO TOTAL DE CRÉDITOS
     * ========================================================
     */

    const totalCreditCostPen =
        ucCost +
        cfuCostPen;


    /**
     * ========================================================
     * CONCEPTOS ADICIONALES
     * ========================================================
     */

    const additionalFeesTotal =
        getAdditionalFeesTotal(
            settings
        );


    /**
     * IMPORTANTE:
     *
     * Los conceptos adicionales NO forman parte del costo
     * total académico del periodo.
     *
     * Se agregan únicamente a la primera cuota.
     */

    const totalCostPen =
        totalCreditCostPen +
        additionalFeesTotal;


    /**
     * ========================================================
     * CUOTAS
     * ========================================================
     */

    const installments =
        calculateInstallments({

            period,

            ucCredits,

            cfuCredits,

            ucPricePerCredit,

            cfuPricePerCredit,

            exchangeRate,

            settings

        });


    return {

        periodId:
            period.id,

        periodLabel:
            period.label,

        periodType:
            period.type,

        order:
            period.order,

        ucCredits,

        cfuCredits,

        totalCredits:
            ucCredits +
            cfuCredits,

        ucPricePerCredit,

        cfuPricePerCredit,

        exchangeRate,

        ucCost,

        cfuCostUsd,

        cfuCostPen,

        totalCreditCostPen,

        additionalFeesTotal,

        totalCostPen,

        installments

    };

}


/**
 * ============================================================
 * CALCULATE FULL PROGRAM
 * ============================================================
 */

export function calculateFullProgram({

    curriculum,

    costo,

    pricing,

    settings

}) {

    if (
        !curriculum ||
        !Array.isArray(
            curriculum.periods
        )
    ) {

        throw new Error(
            "La malla no contiene periodos válidos."
        );

    }


    return curriculum.periods
        .slice()
        .sort(
            (
                first,
                second
            ) =>
                first.order -
                second.order
        )
        .map(
            period =>
                calculatePeriodCost({

                    period,

                    costo,

                    pricing,

                    settings

                })
        );

}


/**
 * ============================================================
 * CALCULATE PROGRAM TOTALS
 * ============================================================
 */

export function calculateProgramTotals(
    periodResults
) {

    return periodResults.reduce(

        (
            totals,
            period
        ) => {

            totals.ucCredits +=
                period.ucCredits;


            totals.cfuCredits +=
                period.cfuCredits;


            totals.totalCredits +=
                period.totalCredits;


            totals.ucCost +=
                period.ucCost;


            totals.cfuCostUsd +=
                period.cfuCostUsd;


            totals.cfuCostPen +=
                period.cfuCostPen;


            totals.totalCostPen +=
                period.totalCostPen;


            return totals;

        },

        {

            ucCredits: 0,

            cfuCredits: 0,

            totalCredits: 0,

            ucCost: 0,

            cfuCostUsd: 0,

            cfuCostPen: 0,

            totalCostPen: 0

        }

    );

}