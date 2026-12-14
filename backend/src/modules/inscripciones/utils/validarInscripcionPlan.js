import {
  IncidenciaInscripcion as Incidencia,
} from "../constants/inscripcion.constants.js";

import {
  crearClaveInscripcion,
  crearClaveParticipacion,
  crearIncidencia,
} from "./inscripcion.utils.js";

import { validarProgramacion } from "./validarProgramacion.js";

export const validarInscripcionPlan = ({
  inscripcion,
  empleadosMap,
  cursosMap,
  ofertasMap,
  existentesMap,
  participaciones,
  procesados,
}) => {
  const incidencias = [];

  const {
    empleadoId,
    cursoId,
    ofertaId,
    fechaInicio,
    fechaTerminoProgramada,
    aceptarNoPlanificado,
    aceptarDiscrepancias,
  } = inscripcion;

  const empleado = empleadosMap.get(empleadoId);
  const curso = cursosMap.get(cursoId);
  const oferta = ofertasMap.get(ofertaId);

  if (!empleado) {
    incidencias.push(
      crearIncidencia(
        Incidencia.EMPLEADO_NO_ENCONTRADO,
        "El empleado no existe.",
      ),
    );
  } else if (empleado.activo !== true) {
    incidencias.push(
      crearIncidencia(
        Incidencia.EMPLEADO_INACTIVO,
        "El empleado se encuentra inactivo.",
      ),
    );
  }

  if (!curso) {
    incidencias.push(
      crearIncidencia(
        Incidencia.CURSO_NO_ENCONTRADO,
        "El curso no existe.",
      ),
    );
  } else if (curso.activo !== true) {
    incidencias.push(
      crearIncidencia(
        Incidencia.CURSO_INACTIVO,
        "El curso se encuentra inactivo.",
      ),
    );
  }

  if (!oferta) {
    incidencias.push(
      crearIncidencia(
        Incidencia.OFERTA_NO_VALIDA,
        "La oferta no existe o no pertenece al plan seleccionado.",
      ),
    );
  } else if (oferta.cursoid !== cursoId) {
    incidencias.push(
      crearIncidencia(
        Incidencia.OFERTA_CURSO_NO_COINCIDENTE,
        "La oferta seleccionada no corresponde al curso.",
      ),
    );
  }

  const clave = crearClaveInscripcion(
    empleadoId,
    cursoId,
    fechaInicio,
  );

  if (procesados.has(clave)) {
    incidencias.push(
      crearIncidencia(
        Incidencia.DUPLICADO_EN_ARCHIVO,
        "La inscripción está duplicada en la selección.",
      ),
    );
  }

  procesados.add(clave);

  const existente = existentesMap.get(clave);

  if (existente) {
    const mismoOrigen =
      existente.tipoprogramacion === "D" &&
      existente.ofertaid === ofertaId;

    incidencias.push(
      crearIncidencia(
        mismoOrigen
          ? Incidencia.INSCRIPCION_EXISTENTE
          : Incidencia.CONFLICTO_INSCRIPCION,

        mismoOrigen
          ? "La inscripción ya se encuentra registrada."
          : "Existe una inscripción con los mismos datos, pero con un origen diferente.",
      ),
    );
  }

  if (incidencias.length > 0) {
    return {
      valido: false,
      incidencias,
    };
  }

  const planificado = participaciones.has(
    crearClaveParticipacion(empleadoId, ofertaId),
  );

  if (!planificado && !aceptarNoPlanificado) {
    incidencias.push(
      crearIncidencia(
        Incidencia.NO_PLANIFICADO_SIN_AUTORIZACION,
        "El empleado no estaba contemplado en la oferta y requiere autorización.",
      ),
    );
  }

  const programacion = validarProgramacion(
    inscripcion,
    oferta,
  );

  if (
    !programacion.modalidadValida ||
    !programacion.ubicacionValida
  ) {
    incidencias.push(...programacion.incidencias);
  } else if (
    programacion.requiereRevision &&
    !aceptarDiscrepancias
  ) {
    incidencias.push(
      crearIncidencia(
        Incidencia.DISCREPANCIAS_SIN_AUTORIZACION,
        "La inscripción presenta discrepancias que requieren autorización.",
      ),
      ...programacion.incidencias,
    );
  }

  if (incidencias.length > 0) {
    return {
      valido: false,
      incidencias,
    };
  }

  return {
    valido: true,
    planificado,
    discrepanciasAceptadas: programacion.requiereRevision,
    inscripcion: {
      empleadoId,
      cursoId,
      ofertaId,
      fechaInicio,
      fechaTerminoProgramada,
      modalidad: programacion.modalidad,
      ubicacion: programacion.ubicacion,
    },
    incidencias: [],
  };
};