export function renderResults({
    periods = [],
    overview = {},
    planId = "regular"
}) {

    if (!periods.length) {
        return `
            <section class="results-section results-empty">
                <div class="empty-state">
                    <div class="empty-state-icon">
                        $
                    </div>
                    <h2>
                        Tu simulación aparecerá aquí
                    </h2>
                    <p>
                        Selecciona una carrera, plan, modalidad y escala
                        para calcular el costo de toda la carrera.
                    </p>
                </div>
            </section>
        `;
    }

    const isFourPlusOne = planId === "four-plus-one";

    const {
        totalCycles = 0,
        totalCredits = 0,
        totalCareerCost = 0,
        totalDiscountAmount = 0,
        averageMonthlyPayment = 0
    } = overview;

    const planName = isFourPlusOne ? "4+1" : "Regular";

    /**
     * ============================================================
     * FORMATOS
     * ============================================================
     */
    const formatPen = value =>
        `S/ ${Number(value || 0).toLocaleString("es-PE", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        })}`;

    const formatUsd = value =>
        `$ ${Number(value || 0).toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        })}`;

    const formatCredits = value =>
        Number(value || 0).toLocaleString("es-PE", {
            maximumFractionDigits: 2
        });

    /**
     * ============================================================
     * DESGLOSE DE CRÉDITOS DEL PERIODO
     * ============================================================
     */
    const renderCreditBreakdown = period => {
        const ucCredits = Number(period.ucCredits || 0);
        const cfuCredits = Number(period.cfuCredits || 0);

        if (!isFourPlusOne || cfuCredits === 0) {
            return `
                <span class="period-credits">
                    ${formatCredits(ucCredits)} créditos UC
                </span>
            `;
        }

        return `
            <span class="period-credits">
                ${formatCredits(ucCredits)} UC
                <span class="credit-divider">+</span>
                ${formatCredits(cfuCredits)} CFU
            </span>
        `;
    };

    /**
     * ============================================================
     * COSTO DEL PERIODO
     * ============================================================
     */
    const renderPeriodCost = period => {
        const ucCost = Number(period.ucCost || 0);
        const cfuCostUsd = Number(period.cfuCostUsd || 0);
        const cfuCostPen = Number(period.cfuCostPen || 0);
        const totalCost = Number(period.totalCost ?? period.totalCostPen ?? 0);
        const additionalFeesTotal = Number(period.additionalFeesTotal || 0);

        if (!isFourPlusOne || cfuCostUsd === 0) {
            return `
                <div class="period-cost-compact">
                    <span class="period-cost-label">Total del periodo</span>
                    <strong>${formatPen(totalCost || ucCost)}</strong>
                    ${additionalFeesTotal > 0 ? `
                        <small class="period-cost-label">Incluye ${formatPen(additionalFeesTotal)} en conceptos adicionales</small>
                    ` : ""}
                </div>
            `;
        }

        return `
            <div class="period-cost-compact period-cost-four-plus-one">
                <div>
                    <span>UC</span>
                    <strong>${formatPen(ucCost)}</strong>
                </div>
                <div>
                    <span>CFU</span>
                    <strong>${formatUsd(cfuCostUsd)}</strong>
                </div>
                <div>
                    <span>CFU PEN</span>
                    <strong>${formatPen(cfuCostPen)}</strong>
                </div>
                <div class="period-total-compact">
                    <span>Total</span>
                    <strong>${formatPen(totalCost)}</strong>
                </div>
            </div>
        `;
    };

    /**
     * ============================================================
     * RESUMEN DEL PERIODO
     * ============================================================
     */
    const renderPeriodSummary = period => {
        const ucCredits = Number(period.ucCredits || 0);
        const cfuCredits = Number(period.cfuCredits || 0);
        const discount = Number(period.discountAmount || 0);
        const netAmount = Number(period.netAmount ?? period.totalCost ?? period.totalCostPen ?? 0);

        return `
            <div class="period-summary-compact">
                <div>
                    <span>Créditos</span>
                    <strong>
                        ${formatCredits(ucCredits)} UC
                        ${isFourPlusOne && cfuCredits > 0 ? `
                            <span class="credit-divider">+</span>
                            ${formatCredits(cfuCredits)} CFU
                        ` : ""}
                    </strong>
                </div>
                <div>
                    <span>Descuento</span>
                    <strong>${formatPen(discount)}</strong>
                </div>
                <div>
                    <span>Neto</span>
                    <strong>${formatPen(netAmount)}</strong>
                </div>
            </div>
        `;
    };

    /**
     * ============================================================
     * CUOTAS - MISMA ESTRUCTURA PARA TODAS (Diseño Profesional)
     * ============================================================
     */
    const renderInstallments = period => {
        const installments = Array.isArray(period.installments) ? period.installments : [];

        if (!installments.length) {
            return `<div class="installments-empty">Información de cuotas no disponible.</div>`;
        }

        // Función para renderizar los conceptos adicionales (Solo aplica a la cuota 1)
        const renderAdditionalFees = installment => {
            const fees = Array.isArray(installment.additionalFees) ? installment.additionalFees : [];
            if (!fees.length) return "";

            return `
                <div class="installment-fees">
                    <div class="installment-fees-list">
                        ${fees.map(fee => `
                            <div class="installment-fee">
                                <span>${fee.name}</span>
                                <strong>${formatPen(fee.amount)}</strong>
                            </div>
                        `).join("")}
                    </div>
                </div>
            `;
        };

        // Generamos el HTML para cada una de las 5 cuotas
        const allInstallmentsHTML = installments.map((installment, index) => {
            const number = installment.number ?? (index + 1);
            const isFirst = number === 1;

            const amount = Number(installment.amount || 0);
            const creditAmount = Number(installment.creditAmount || 0);
            const additionalFeesAmount = Number(installment.additionalFeesAmount || 0);
            const ucCredits = Number(installment.ucCredits || 0);
            const cfuCredits = Number(installment.cfuCredits || 0);

            // Descripción
            let description = installment.description;
            if (!description) {
                description = isFirst ? "4 créditos + conceptos adicionales" : "Créditos restantes";
            }

            // Solo la cuota 1 tiene conceptos adicionales y desglose monetario
            const additionalFeesHTML = isFirst ? renderAdditionalFees(installment) : '';
            const moneyHTML = isFirst ? `
                <div class="installment-money">
                    <div>
                        <span>Créditos</span>
                        <strong>${formatPen(creditAmount)}</strong>
                    </div>
                    ${additionalFeesAmount > 0 ? `
                        <div>
                            <span>Adicionales</span>
                            <strong>${formatPen(additionalFeesAmount)}</strong>
                        </div>
                    ` : ''}
                </div>
            ` : '';

            // Construimos la tarjeta con la misma estructura para todas
            return `
                <article class="installment-compact ${isFirst ? 'installment-first' : 'installment-compact--small'}">
                    
                    <!-- ENCABEZADO -->
                    <div class="installment-top">
                        <span class="installment-compact-number">${number}</span>
                        <div class="installment-heading">
                            <strong>Cuota ${number}</strong>
                            <span>${isFirst ? "Primera cuota" : "Cuota de saldo"}</span>
                        </div>
                    </div>

                    <!-- DESCRIPCIÓN -->
                    <div class="installment-description">${description}</div>

                    <!-- CRÉDITOS -->
                    <div class="installment-credit-detail">
                        <span class="installment-detail-label">Créditos</span>
                        <strong>
                            ${formatCredits(ucCredits)} créditos UC
                            ${cfuCredits > 0 ? ` + ${formatCredits(cfuCredits)} CFU` : ''}
                        </strong>
                    </div>

                    <!-- CONCEPTOS ADICIONALES (Solo Cuota 1) -->
                    ${additionalFeesHTML}

                    <!-- DESGLOSE MONETARIO (Solo Cuota 1) -->
                    ${moneyHTML}

                    <!-- TOTAL -->
                    <div class="installment-total">
                        <span>Total cuota</span>
                        <strong>${formatPen(amount)}</strong>
                    </div>

                </article>
            `;
        }).join("");

        return `
            <div class="installments-compact">
                <div class="installments-header">
                    <div>
                        <span class="installments-title">Plan de cuotas</span>
                        <span class="installments-subtitle">${installments.length} cuotas por periodo</span>
                    </div>
                </div>
                
                <div class="installments-grid">
                    ${allInstallmentsHTML}
                </div>

                <div class="installments-help">
                    <strong>Cómo se calcula:</strong>
                    Cuota 1 = 4 créditos + conceptos adicionales.
                    Las cuotas 2 a 5 distribuyen los créditos restantes en partes iguales.
                </div>
            </div>
        `;
    };

    /**
     * ============================================================
     * TARJETA DE PERIODO
     * ============================================================
     */
    const renderPeriod = (period, index) => {
        const typeLabel = period.type === "summer" ? "Verano" : "Regular";

        return `
            <article class="period-card ${period.type === 'summer' ? 'period-card-summer' : ''}">
                <header class="period-card-header">
                    <div class="period-title-wrapper">
                        <span class="period-number">${String(index + 1).padStart(2, "0")}</span>
                        <div>
                            <span class="period-type">${typeLabel}</span>
                            <h3 class="period-title">${period.label || `Periodo ${index + 1}`}</h3>
                        </div>
                    </div>
                    <div class="period-header-right">
                        ${renderCreditBreakdown(period)}
                    </div>
                </header>
                <div class="period-card-body">
                    ${renderPeriodSummary(period)}
                    ${renderPeriodCost(period)}
                    ${renderInstallments(period)}
                </div>
            </article>
        `;
    };

    /**
     * ============================================================
     * RESULTADO COMPLETO
     * ============================================================
     */
    return `
        <section class="results-section">
            <div class="results-overview-grid">
                <article class="overview-card overview-card-primary">
                    <span class="overview-card-label">Plan</span>
                    <strong class="overview-card-value">${planName}</strong>
                </article>
                <article class="overview-card">
                    <span class="overview-card-label">Periodos</span>
                    <strong class="overview-card-value">${totalCycles}</strong>
                </article>
                <article class="overview-card">
                    <span class="overview-card-label">Créditos</span>
                    <strong class="overview-card-value">${totalCredits}</strong>
                </article>
                <article class="overview-card">
                    <span class="overview-card-label">Carrera</span>
                    <strong class="overview-card-value">${formatPen(totalCareerCost)}</strong>
                </article>
            </div>

            <div class="results-header">
                <div>
                    <span class="section-eyebrow">Proyección de pagos</span>
                    <h2 class="section-title">Pagos por periodo</h2>
                </div>
                <div class="results-count">
                    <strong>${periods.length}</strong>
                    <span>PERIODOS (Regulares y Verano)</span>
                </div>
            </div>

            <div class="periods-list">
                ${periods.map(renderPeriod).join("")}
            </div>
        </section>
    `;
}