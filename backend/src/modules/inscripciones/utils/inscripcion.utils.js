import {
  EstadoAnalisisInscripcion as Estado,
} from "../constants/inscripcion.constants.js";

export const normalizarTexto = (value) => {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .replace(/\s+/g, " ")
    .toUpperCase();
};

export const valoresUnicos = (values) => {
  return [...new Set(values)];
};

export const indexarPor = (items, keySelector) => {
  return new Map(
    items.map((item) => [keySelector(item), item]),
  );
};

export const agruparPor = (items, keySelector) => {
  const grupos = new Map();

  for (const item of items) {
    const key = keySelector(item);

    if (!grupos.has(key)) {
      grupos.set(key, []);
    }

    grupos.get(key).push(item);
  }

  return grupos;
};

export const crearClaveParticipacion = (
  empleadoId,
  ofertaId,
) => {
  return JSON.stringify([empleadoId, ofertaId]);
};

export const crearClaveInscripcion = (
  empleadoId,
  cursoId,
  fechaInicio,
) => {
  return JSON.stringify([
    empleadoId,
    cursoId,
    fechaInicio,
  ]);
};

export const crearIncidencia = (codigo, mensaje) => {
  return {
    codigo,
    mensaje,
  };
};

export const crearResumen = (inscripciones) => {
  const resumen = {
    totalInscripciones: inscripciones.length,
    validos: 0,
    noPlanificados: 0,
    existentes: 0,
    pendientesRevision: 0,
    noElegibles: 0,
  };

  for (const inscripcion of inscripciones) {
    switch (inscripcion.estado) {
      case Estado.VALIDO:
        resumen.validos++;
        break;

      case Estado.NO_PLANIFICADO:
        resumen.noPlanificados++;
        break;

      case Estado.EXISTENTE:
        resumen.existentes++;
        break;

      case Estado.PENDIENTE_REVISION:
        resumen.pendientesRevision++;
        break;

      case Estado.NO_ELEGIBLE:
        resumen.noElegibles++;
        break;
    }
  }

  return resumen;
};