export function renderPaymentSummary({
    summary = {},
    planId = "regular",
    exchangeRate = null
}) {
    const {
        totalUcCredits = 0,
        totalCfuCredits = 0,
        totalCredits = 0,
        totalUcCost = 0,
        totalCfuCostUsd = 0,
        totalCfuCostPen = 0,
        totalCost = 0
    } = summary;

    const isFourPlusOne = planId === "four-plus-one";

    const formatPen = value =>
        `S/ ${Number(value || 0).toLocaleString("es-PE", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        })}`;

    const formatUsd = value =>
        `US$ ${Number(value || 0).toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        })}`;

    return `
        <section class="payment-summary-section">

            <div class="section-heading">
                <div>
                    <span class="section-eyebrow">
                        Resumen general
                    </span>

                    <h2 class="section-title">
                        Costo estimado de la carrera
                    </h2>

                    <p class="section-description">
                        Resumen acumulado de todos los periodos académicos.
                    </p>
                </div>

                ${
                    isFourPlusOne && exchangeRate
                        ? `
                            <div class="exchange-rate-badge">
                                <span>Tipo de cambio</span>
                                <strong>
                                    US$ 1 = S/ ${Number(exchangeRate).toFixed(2)}
                                </strong>
                            </div>
                        `
                        : ""
                }
            </div>

            <div class="summary-cards">

                <article class="summary-card">
                    <span class="summary-card-label">
                        Créditos UC
                    </span>

                    <strong class="summary-card-value">
                        ${totalUcCredits}
                    </strong>

                    <span class="summary-card-meta">
                        Créditos en soles
                    </span>
                </article>

                ${
                    isFourPlusOne
                        ? `
                            <article class="summary-card summary-card-cfu">
                                <span class="summary-card-label">
                                    Créditos CFU
                                </span>

                                <strong class="summary-card-value">
                                    ${totalCfuCredits}
                                </strong>

                                <span class="summary-card-meta">
                                    Créditos internacionales
                                </span>
                            </article>
                        `
                        : ""
                }

                <article class="summary-card">
                    <span class="summary-card-label">
                        Total de créditos
                    </span>

                    <strong class="summary-card-value">
                        ${totalCredits}
                    </strong>

                    <span class="summary-card-meta">
                        Toda la carrera
                    </span>
                </article>

            </div>

            <div class="cost-breakdown">

                <div class="cost-breakdown-header">
                    <h3>
                        Composición del costo
                    </h3>
                </div>

                <div class="cost-row">
                    <span>
                        Costo créditos UC
                    </span>

                    <strong>
                        ${formatPen(totalUcCost)}
                    </strong>
                </div>

                ${
                    isFourPlusOne
                        ? `
                            <div class="cost-row">
                                <span>
                                    Costo créditos CFU
                                </span>

                                <strong>
                                    ${formatUsd(totalCfuCostUsd)}
                                </strong>
                            </div>

                            <div class="cost-row">
                                <span>
                                    CFU convertido a soles
                                </span>

                                <strong>
                                    ${formatPen(totalCfuCostPen)}
                                </strong>
                            </div>
                        `
                        : ""
                }

            </div>

            <div class="total-cost-card">

                <div>
                    <span class="total-cost-label">
                        Costo total estimado
                    </span>

                    <p>
                        Incluye los créditos de todos los periodos
                        considerados en el plan seleccionado.
                    </p>
                </div>

                <strong class="total-cost-value">
                    ${formatPen(totalCost)}
                </strong>

            </div>

        </section>
    `;
}