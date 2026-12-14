import Papa from "papaparse";

import {
  ColumnasCSVRequeridas,
} from "../constants/inscripcion.constants.js";

import {
  normalizarParticipante,
  validarParticipante,
} from "./normalizarParticipantes.js";

import {
  agruparParticipantes,
} from "./agruparParticipantes.js";

const leerCSV = (archivo) => {
  return new Promise((resolve, reject) => {
    Papa.parse(archivo, {
      header: true,
      skipEmptyLines: "greedy",
      dynamicTyping: false,
      worker: false,

      transformHeader: (header) =>
        header
          .replace(/^\uFEFF/, "")
          .trim()
          .toUpperCase(),

      complete: resolve,

      error: reject,
    });
  });
};

const validarColumnas = (columnas) => {
  const faltantes = ColumnasCSVRequeridas.filter(
    (columna) => !columnas.includes(columna),
  );

  if (faltantes.length > 0) {
    throw new Error(
      `El archivo no contiene las columnas requeridas: ${faltantes.join(", ")}`,
    );
  }
};

export const parseParticipantesCSV = async (
  archivo,
  areaId,
) => {
  if (!archivo) {
    throw new Error("Debe seleccionar un archivo");
  }

  if (!archivo.name.toLowerCase().endsWith(".csv")) {
    throw new Error("El archivo debe tener formato CSV");
  }

  if (!String(areaId ?? "").trim()) {
    throw new Error("Debe seleccionar un área");
  }

  const areaSeleccionada = String(areaId).trim();

  const resultado = await leerCSV(archivo);

  const columnas = resultado.meta.fields ?? [];

  validarColumnas(columnas);

  const erroresPorRegistro = new Map();

  for (const error of resultado.errors) {
    if (
      error.type !== "FieldMismatch" ||
      !Number.isInteger(error.row)
    ) {
      throw new Error(
        `No fue posible interpretar el CSV: ${error.message}`,
      );
    }

    if (!erroresPorRegistro.has(error.row)) {
      erroresPorRegistro.set(error.row, []);
    }

    erroresPorRegistro
      .get(error.row)
      .push(error.message);
  }

  const participantes = [];
  const registrosInvalidos = [];

  let registrosOtrasAreas = 0;
  let registrosSinArea = 0;
  let registrosAreaSeleccionada = 0;

  for (const [index, registro] of resultado.data.entries()) {
    const participante = normalizarParticipante(registro);

    if (!participante.areaId) {
      registrosSinArea++;

      registrosInvalidos.push({
        registro: index + 1,
        rpe: participante.rpe,
        codigoCurso: participante.codigoCurso,
        errores: ["El registro no contiene un área"],
      });

      continue;
    }

    if (participante.areaId !== areaSeleccionada) {
      registrosOtrasAreas++;
      continue;
    }

    registrosAreaSeleccionada++;

    const validacion = validarParticipante(participante);

    const errores = [
      ...validacion.errores,
      ...(erroresPorRegistro.get(index) ?? []),
    ];

    if (errores.length > 0) {
      registrosInvalidos.push({
        registro: index + 1,
        rpe: participante.rpe,
        codigoCurso: participante.codigoCurso,
        errores,
      });

      continue;
    }

    participantes.push(participante);
  }

  const cursos = agruparParticipantes(participantes);

  const empleadosUnicos = new Set(
    participantes.map((participante) => participante.rpe),
  );

  const cursosUnicos = new Set(
    participantes.map(
      (participante) => participante.codigoCurso,
    ),
  );

  return {
    archivo: {
      nombre: archivo.name,
      size: archivo.size,
    },

    areaId: areaSeleccionada,

    resumen: {
      totalRegistros: resultado.data.length,
      registrosAreaSeleccionada,
      registrosOtrasAreas,
      registrosSinArea,
      registrosValidos: participantes.length,
      registrosInvalidos: registrosInvalidos.length,
      totalEmpleados: empleadosUnicos.size,
      totalCursos: cursosUnicos.size,
      totalGrupos: cursos.length,
    },

    registrosInvalidos,

    cursos,
  };
};