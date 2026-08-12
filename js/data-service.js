/**
 * ============================================================
 * DATA SERVICE
 * ============================================================
 *
 * Responsable de cargar todos los archivos utilizados
 * por el simulador.
 *
 * Estructura:
 *
 * data/
 * ├── programs.json
 * ├── curricula.json
 * ├── pricing.json       (en desuso, migrando a costos.csv)
 * ├── settings.json
 * ├── scholarships.json
 * └── costos.csv
 *
 * ============================================================
 */

const DATA_PATH = "../data";


/**
 * Carga un archivo JSON.
 *
 * @param {string} fileName
 * @returns {Promise<Object>}
 */
async function loadJson(fileName) {

    const response = await fetch(
        `${DATA_PATH}/${fileName}`
    );

    if (!response.ok) {

        throw new Error(
            `No se pudo cargar ${fileName}. ` +
            `Código HTTP: ${response.status}`
        );
    }

    return response.json();
}


/**
 * Parsea una línea de CSV respetando comas dentro de comillas
 * (ej. "Público Rural , Vraem, Frontera").
 *
 * @param {string} line
 * @returns {string[]}
 */
/**
 * Detecta si el CSV usa "," o ";" como separador,
 * mirando la primera línea (encabezados).
 */
function detectDelimiter(headerLine) {
    const commaCount = (headerLine.match(/,/g) || []).length;
    const semicolonCount = (headerLine.match(/;/g) || []).length;
    return semicolonCount > commaCount ? ";" : ",";
}


function parseCsvLine(line, delimiter) {

    const result = [];
    let current = "";
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {

        const char = line[i];

        if (char === '"') {

            if (inQuotes && line[i + 1] === '"') {
                current += '"';
                i++;
            } else {
                inQuotes = !inQuotes;
            }

        } else if (char === delimiter && !inQuotes) {

            result.push(current);
            current = "";

        } else {

            current += char;
        }
    }

    result.push(current);

    return result;
}


function parseCostosCsv(text) {

    const [headerLine, ...lines] = text
        .trim()
        .split("\n");

    const delimiter = detectDelimiter(headerLine);
    const headers = parseCsvLine(headerLine, delimiter);

    return lines
        .filter(line => line.trim().length > 0)
        .map(line => {

            const values = parseCsvLine(line, delimiter);
            const row = {};

            headers.forEach((header, index) => {
                row[header.trim()] = values[index];
            });

            row.PrecioCredito = Number(row.PrecioCredito);
            row.Matricula = Number(row.Matricula);
            row.ExamenMedico = Number(row.ExamenMedico);
            row.SeguroMedico = Number(row.SeguroMedico);

            return row;
        });
}


let costosCache = null;


/**
 * Carga la tabla de costos (generada desde el Excel).
 * Solo pide el archivo la primera vez; las siguientes
 * llamadas devuelven el resultado ya en memoria.
 *
 * @returns {Promise<Object[]>}
 */
export async function loadCostos() {

    if (costosCache) {
        return costosCache;
    }

    const response = await fetch(
        `${DATA_PATH}/costos.csv`
    );

    if (!response.ok) {

        throw new Error(
            `No se pudo cargar costos.csv. ` +
            `Código HTTP: ${response.status}`
        );
    }

    const text = await response.text();

    costosCache = parseCostosCsv(text);

    return costosCache;
}


/**
 * Carga las carreras.
 */
export async function loadPrograms() {

    return loadJson(
        "programs.json"
    );
}


/**
 * Carga las mallas resumidas.
 */
export async function loadCurricula() {

    return loadJson(
        "curricula.json"
    );
}


/**
 * Carga los precios.
 * @deprecated en migración hacia loadCostos()
 */
export async function loadPricing() {

    return loadJson(
        "pricing.json"
    );
}


/**
 * Carga las configuraciones generales.
 */
export async function loadSettings() {

    return loadJson(
        "settings.json"
    );
}


/**
 * Carga las becas.
 */
export async function loadScholarships() {

    return loadJson(
        "scholarships.json"
    );
}


/**
 * Carga toda la información necesaria
 * para iniciar el simulador.
 */
export async function loadSimulatorData() {

    const [
        programsData,
        curriculaData,
        pricing,
        settings,
        scholarshipsData,
        costos
    ] = await Promise.all([

        loadPrograms(),

        loadCurricula(),

        loadPricing(),

        loadSettings(),

        loadScholarships(),

        loadCostos()

    ]);


    return {

        programs:
            Array.isArray(programsData.programs)
                ? programsData.programs
                : programsData,

        curricula:
            Array.isArray(curriculaData.curricula)
                ? curriculaData.curricula
                : curriculaData,

        pricing,

        costos,

        settings,

        scholarships:
            Array.isArray(scholarshipsData.scholarships)
                ? scholarshipsData.scholarships
                : scholarshipsData

    };
}