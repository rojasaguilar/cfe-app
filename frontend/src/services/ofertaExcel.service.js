import * as XLSX from "xlsx";

import {
  normalizeText,
  normalizeCode,
  parseExcelDate,
  parseInscritos,
  parsePositiveNumber,
} from "../utils/ofertaExcel.utils.js";

const REQUIRED_COLUMNS = [
  "Consecutivo",
  "Clave",
  "Curso",
  "Inicio",
  "Termino",
  "Duracion",
  "Modalidad",
  "Inscritos",
  "Estado",
];

export const procesarOfertaExcel = async (file) => {
  if (!file) {
    throw new Error("Debes seleccionar un archivo");
  }

  if (!/\.(xls|xlsx)$/i.test(file.name)) {
    throw new Error("El archivo debe tener formato XLS o XLSX");
  }

  const buffer = await file.arrayBuffer();

  const workbook = XLSX.read(buffer, {
    type: "array",
    cellDates: false,
  });

  const date1904 = Boolean(workbook.Workbook?.WBProps?.date1904);

  const cursosMap = new Map();
  const ofertasSet = new Set();
  const cenacsSet = new Set();

  const errores = [];
  const advertencias = [];

  let totalOfertas = 0;
  let totalFilas = 0;

  for (const sheetName of workbook.SheetNames) {
    const cenac = normalizeText(sheetName).toUpperCase();

    // Ignorar hojas que no correspondan a un CENAC
    if (!cenac.startsWith("CENAC ")) {
      advertencias.push({
        hoja: sheetName,
        mensaje: "Hoja omitida: no corresponde a un CENAC",
      });

      continue;
    }

    const worksheet = workbook.Sheets[sheetName];

    // Obtener encabezados
    const matrix = XLSX.utils.sheet_to_json(worksheet, {
      header: 1,
      raw: true,
      defval: null,
    });

    const headers = (matrix[0] ?? []).map(normalizeText);

    const missingColumns = REQUIRED_COLUMNS.filter(
      (column) => !headers.includes(column),
    );

    if (missingColumns.length > 0) {
      errores.push({
        hoja: sheetName,
        fila: 1,
        mensaje: `Columnas faltantes: ${missingColumns.join(", ")}`,
      });

      continue;
    }

    const rows = XLSX.utils.sheet_to_json(worksheet, {
      raw: true,
      defval: null,
      blankrows: false,
    });

    cenacsSet.add(cenac);

    for (const row of rows) {
      totalFilas++;

      const fila = row.__rowNum__ + 1;

      try {
        const codigocurso = normalizeCode(row.Clave);
        const nombrecurso = normalizeText(row.Curso);

        if (!codigocurso || !nombrecurso) {
          throw new Error("El código y nombre del curso son obligatorios");
        }

        const consecutivo = parsePositiveNumber(row.Consecutivo, "Consecutivo");

        if (!Number.isInteger(consecutivo)) {
          throw new Error("El consecutivo debe ser un entero");
        }

        const fechainicio = parseExcelDate(row.Inicio, date1904);

        const fechatermino = parseExcelDate(row.Termino, date1904);

        if (fechainicio > fechatermino) {
          throw new Error(
            "La fecha de inicio es posterior a la fecha de término",
          );
        }

        const duracion = parsePositiveNumber(row.Duracion, "Duración");

        const { inscritos, capacidad, lleno } = parseInscritos(row.Inscritos);

        const oferta = {
          consecutivo,
          cenac,
          fechainicio,
          fechatermino,
          duracion,
          modalidad: normalizeText(row.Modalidad) || null,
          inscritos,
          capacidad,
          lleno,
          estado: normalizeText(row.Estado) || null,
        };
        
        // Identificador único de la oferta dentro del archivo
        const ofertaKey = `${cenac}:${consecutivo}`;

        if (ofertasSet.has(ofertaKey)) {
          throw new Error(
            `Consecutivo duplicado dentro del CENAC: ${consecutivo}`,
          );
        }

        // Registrar el curso si todavía no existe
        if (!cursosMap.has(codigocurso)) {
          cursosMap.set(codigocurso, {
            codigocurso,
            nombrecurso,
            ofertas: [],
          });
        }

        const curso = cursosMap.get(codigocurso);

        // Detectar inconsistencias en el nombre del curso
        if (curso.nombrecurso !== nombrecurso) {
          advertencias.push({
            hoja: sheetName,
            fila,
            codigocurso,
            mensaje: "La clave del curso tiene diferentes nombres",
            nombreOriginal: curso.nombrecurso,
            nombreEncontrado: nombrecurso,
          });
        }

        curso.ofertas.push(oferta);

        ofertasSet.add(ofertaKey);

        totalOfertas++;
      } catch (error) {
        errores.push({
          hoja: sheetName,
          fila,
          mensaje: error.message,
        });
      }
    }
  }

  // Convertir Map a un array serializable como JSON
  const cursos = Array.from(cursosMap.values());

  // Ordenar las ofertas cronológicamente
  cursos.forEach((curso) => {
    curso.ofertas.sort((a, b) => a.fechainicio.localeCompare(b.fechainicio));
  });

  // Ordenar los cursos alfabéticamente
  cursos.sort((a, b) => a.nombrecurso.localeCompare(b.nombrecurso, "es"));

  if (cenacsSet.size === 0) {
    throw new Error("No se encontraron hojas CENAC con una estructura válida");
  }

  return {
    archivo: file.name,

    resumen: {
      totalCursos: cursos.length,
      totalOfertas,
      totalFilas,
      totalCenacs: cenacsSet.size,
      cenacs: Array.from(cenacsSet).sort(),
      totalErrores: errores.length,
      totalAdvertencias: advertencias.length,
    },

    cursos,
    errores,
    advertencias,
  };
};
