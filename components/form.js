import { DEFAULT_INSTALLMENTS } from "../js/constants.js";

/**
 * ============================================================
 * ICONOS SVG - COMPLETAMENTE REDISEÑADOS
 * ============================================================
 * Se han diseñado iconos modernos, estéticos y coherentes
 * para todos los campos del formulario.
 * ============================================================
 */
const icons = {
    // Modalidad (Edificio / Aula)
    modality: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2" ry="2"/><line x1="9" y1="22" x2="9" y2="2"/><line x1="15" y1="22" x2="15" y2="2"/><line x1="12" y1="6" x2="12" y2="2"/><line x1="12" y1="22" x2="12" y2="18"/></svg>`,
    
    // Sede / Ubicación (Mapa con pin)
    location: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`,
    
    // Carrera / Programa (Libro o diploma)
    program: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>`,
    
    // Plan (Estructura / Diagrama de barras)
    plan: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="10" width="4" height="11" rx="1"/><rect x="10" y="6" width="4" height="15" rx="1"/><rect x="17" y="2" width="4" height="19" rx="1"/></svg>`,
    
    // Escala / Subvención (Balanza o pilas de monedas)
    subvention: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8 12h8"/><path d="M12 8v8"/></svg>`,
    
    // Créditos (Ficha de papel con número)
    credits: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="12" y1="18" x2="12" y2="12"/><line x1="9" y1="15" x2="15" y2="15"/></svg>`,
    
    // Tipo de cambio (Dólar / Sol, intercambio)
    exchange: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 7h-5a5 5 0 0 0-5 5v0a5 5 0 0 0 5 5h5"/><path d="M15 7V5"/><path d="M15 19v-2"/><path d="M12 7V3"/><path d="M12 21v-4"/></svg>`,
    
    // Beneficio / Beca (Estrella o medalla)
    scholarship: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`
};

export function renderSimulatorForm({
    modalidades = [],
    scholarships = []
}) {
    const modalidadOptions = modalidades
        .map(modalidad => `
            <option value="${modalidad}">
                ${modalidad}
            </option>
        `)
        .join("");

    const scholarshipOptions = scholarships.length
        ? scholarships
            .map(scholarship => `
                <option
                    value="${scholarship.id}"
                    data-discount="${scholarship.discountPercentage ?? 0}"
                >
                    ${scholarship.name}
                </option>
            `)
            .join("")
        : `
            <option value="none">
                Sin beneficio
            </option>
        `;

    return `
        <section class="simulator-form-section">

            <div class="section-heading">
                <span class="section-eyebrow">Simulador de Pagos</span>
                <h2 class="section-title">Cálculo de Costos Educativos</h2>
                <p class="section-description">
                    Selecciona los filtros de consulta para calcular el costo estimado.
                </p>
            </div>

            <form id="simulator-form" class="simulator-form">

                <div class="form-grid">

                    <!-- MODALIDAD -->
                    <div class="form-group">
                        <label class="form-label" for="modality-select">
                            <span class="field-icon">${icons.modality}</span>
                            Modalidad
                        </label>

                        <div class="select-wrapper">
                            <select id="modality-select" class="form-control" required>
                                <option value="">Seleccionar modalidad</option>
                                ${modalidadOptions}
                            </select>
                        </div>
                    </div>

                    <!-- SEDE -->
                    <div class="form-group">
                        <label class="form-label" for="sede-select">
                            <span class="field-icon">${icons.location}</span>
                            Sede
                        </label>

                        <div class="select-wrapper">
                            <select id="sede-select" class="form-control" required disabled>
                                <option value="">Primero elige la modalidad</option>
                            </select>
                        </div>
                    </div>

                </div>

                <!-- CARRERA -->
                <div class="form-group form-group-full">
                    <label class="form-label" for="program-select">
                        <span class="field-icon">${icons.program}</span>
                        Carrera
                    </label>

                    <div class="select-wrapper">
                        <select id="program-select" class="form-control" required disabled>
                            <option value="">Primero elige modalidad y sede</option>
                        </select>
                    </div>
                </div>

                <div class="form-grid">

                    <!-- PLAN -->
                    <div class="form-group">
                        <label class="form-label" for="plan-select">
                            <span class="field-icon">${icons.plan}</span>
                            Plan
                        </label>

                        <div class="select-wrapper">
                            <select id="plan-select" class="form-control" required>
                                <option value="" disabled selected>Seleccionar plan</option>
                                <option value="regular">REGULAR</option>
                                <option value="four-plus-one">4+1</option>
                            </select>
                        </div>
                    </div>

                    <!-- ESCALA -->
                    <div class="form-group">
                        <label class="form-label" for="subvencion-select">
                            <span class="field-icon">${icons.subvention}</span>
                            Escala
                        </label>

                        <div class="select-wrapper">
                            <select id="subvencion-select" class="form-control" required disabled>
                                <option value="">Primero elige la carrera</option>
                            </select>
                        </div>
                    </div>
                </div>

                <!-- TIPO DE CAMBIO (INFORMATIVO) -->
                <div id="exchange-rate-container" class="form-group exchange-rate-field is-hidden" style="margin-top: 20px;">
                    <label class="form-label" for="exchange-rate-input">
                        <span class="field-icon">${icons.exchange}</span>
                        Tipo de cambio
                    </label>

                    <div style="
                        display: flex;
                        align-items: center;
                        justify-content: space-between;
                        gap: 12px;
                        padding: 12px 16px;
                        background: rgba(255, 255, 255, 0.04);
                        border-radius: var(--border-radius-xs);
                        border: 1px solid rgba(255, 255, 255, 0.06);
                        color: var(--text-color-dark);
                        font-size: 0.9rem;
                        font-weight: 600;
                    ">
                        <!-- GRUPO 1: Cifra fija (Ocupa solo lo que mide su texto) -->
                        <div style="display: flex; gap: 6px; align-items: center; flex-shrink: 0;">
                            <span style="color: var(--muted-color-dark); font-weight: 400;">US$ 1 =</span>
                            <span>S/ 3.45</span>
                        </div>

                        <!-- GRUPO 2: Nota explicativa (Con ancho controlado) -->
                        <span style="
                            font-size: 0.75rem;
                            color: var(--muted-color-dark);
                            font-weight: 400;
                            text-align: right;
                            max-width: 220px; /* <--- AQUÍ CONTROLAS EL ANCHO DEL 3ER ELEMENTO */
                            line-height: 1.2;
                        ">
                            Tipo de cambio referencial (establecido para el simulador)
                        </span>
                    </div>
                </div>

                

                <!-- CRÉDITOS -->
                <div id="credits-input-container" class="form-group is-hidden">
                    <label class="form-label" for="credits-input">
                        <span class="field-icon">${icons.credits}</span>
                        Créditos del ciclo
                    </label>

                    <input
                        id="credits-input"
                        class="form-control"
                        type="number"
                        min="1"
                        max="30"
                        step="1"
                        placeholder="Ej. 20"
                    >
                    <small class="form-help">Cantidad de créditos a matricular en el ciclo.</small>
                </div>

                <!-- BENEFICIO / BECA -->
                <div class="form-group">
                    <label class="form-label" for="scholarship-select">
                        <span class="field-icon">${icons.scholarship}</span>
                        Beneficio / Beca
                    </label>

                    <div class="select-wrapper">
                        <select id="scholarship-select" class="form-control">
                            ${scholarshipOptions}
                        </select>
                    </div>
                </div>

                <div id="four-plus-one-info" class="plan-info is-hidden">
                    <div class="plan-info-icon">4+1</div>
                    <div>
                        <strong>Programa 4+1</strong>
                        <p>
                            El programa combina créditos UC y créditos CFU. Los créditos CFU se expresan
                            en dólares y se convierten a soles utilizando el tipo de cambio establecido.
                        </p>
                    </div>
                </div>

                <button id="calculate-button" class="calculate-button" type="submit">
                    <span>Calcular simulación</span>
                    <span class="button-arrow" style="font-size: 1.2rem; transition: transform 0.2s ease;">→</span>
                </button>

            </form>

        </section>
    `;
}