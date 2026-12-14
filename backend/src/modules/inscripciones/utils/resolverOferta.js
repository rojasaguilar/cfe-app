import { IncidenciaInscripcion as Incidencia } from "../constants/inscripcion.constants.js";

import {
  normalizarTexto,
  crearClaveParticipacion,
  crearIncidencia,
} from "./inscripcion.utils.js";

import { sonModalidadesCompatibles } from "./homologarModalidad.js";

import { validarProgramacion } from "./validarProgramacion.js";

const construirCandidata = (oferta, grupo, empleadoId, participaciones) => {
  const planificado = participaciones.has(
    crearClaveParticipacion(empleadoId, oferta.ofertaid),
  );

  const programacion = validarProgramacion(grupo, oferta);

  return {
    ofertaId: oferta.ofertaid,
    consecutivo: oferta.consecutivo,
    fechaInicio: oferta.fechainicio,
    fechaTermino: oferta.fechatermino,
    modalidad: oferta.modalidad,
    ubicacion: programacion.ubicacion,
    capacidad: oferta.capacidad,
    inscritos: oferta.inscritos,
    estadoOferta: oferta.estadooferta,
    planificado,

    modalidadValida: programacion.modalidadValida,
    ubicacionValida: programacion.ubicacionValida,

    puedeInscribir:
      programacion.modalidadValida && programacion.ubicacionValida,

    incidencias: programacion.incidencias,

    coincidencias: {
      fechas:
        oferta.fechainicio === grupo.fechaInicio &&
        oferta.fechatermino === grupo.fechaTerminoProgramada,

      ubicacion: grupo.ubicacion
        ? normalizarTexto(grupo.ubicacion) ===
          normalizarTexto(oferta.ubicacion ?? "")
        : null,

      modalidad: grupo.modalidad
        ? sonModalidadesCompatibles(grupo.modalidad, oferta.modalidad)
        : null,
    },
  };
};

export const resolverOferta = ({
  ofertas,
  grupo,
  empleadoId,
  participaciones,
}) => {
  const candidatas = ofertas.map((oferta) =>
    construirCandidata(oferta, grupo, empleadoId, participaciones),
  );

  if (candidatas.length === 0) {
    return {
      oferta: null,
      ofertasCandidatas: [],
      requiereRevision: false,
      incidencias: [
        crearIncidencia(
          Incidencia.CURSO_FUERA_DEL_PLAN,
          "El curso no pertenece al plan seleccionado.",
        ),
      ],
    };
  }

  const coincidenciasExactas = candidatas.filter(
    (oferta) =>
      oferta.coincidencias.fechas &&
      oferta.coincidencias.ubicacion !== false &&
      oferta.coincidencias.modalidad !== false,
  );

  if (coincidenciasExactas.length === 1) {
    return {
      oferta: coincidenciasExactas[0],
      ofertasCandidatas: candidatas,
      requiereRevision: false,
      incidencias: [],
    };
  }

  if (coincidenciasExactas.length > 1) {
    const planificadas = coincidenciasExactas.filter(
      (oferta) => oferta.planificado,
    );

    if (planificadas.length === 1) {
      return {
        oferta: planificadas[0],
        ofertasCandidatas: coincidenciasExactas,
        requiereRevision: false,
        incidencias: [],
      };
    }

    return {
      oferta: null,
      ofertasCandidatas: coincidenciasExactas,
      requiereRevision: true,
      incidencias: [
        crearIncidencia(
          Incidencia.OFERTA_AMBIGUA,
          "Existen varias ofertas compatibles con la inscripción.",
        ),
      ],
    };
  }

  const incidencias = [];

  if (!candidatas.some((oferta) => oferta.coincidencias.fechas)) {
    incidencias.push(
      crearIncidencia(
        Incidencia.FECHAS_NO_COINCIDENTES,
        "Las fechas del CSV no coinciden con las ofertas del plan.",
      ),
    );
  }

  if (
    grupo.ubicacion &&
    !candidatas.some((oferta) => oferta.coincidencias.ubicacion)
  ) {
    incidencias.push(
      crearIncidencia(
        Incidencia.UBICACION_NO_COINCIDENTE,
        "La ubicación no coincide con las ofertas disponibles.",
      ),
    );
  }

  if (
    grupo.modalidad &&
    !candidatas.some((oferta) => oferta.coincidencias.modalidad)
  ) {
    incidencias.push(
      crearIncidencia(
        Incidencia.MODALIDAD_NO_COINCIDENTE,
        "La modalidad no coincide con las ofertas disponibles.",
      ),
    );
  }

  if (candidatas.length > 1 || incidencias.length === 0) {
    incidencias.push(
      crearIncidencia(
        Incidencia.OFERTA_AMBIGUA,
        "No se encontró una coincidencia inequívoca.",
      ),
    );
  }

  return {
    oferta: candidatas.length === 1 ? candidatas[0] : null,

    ofertasCandidatas: candidatas,
    requiereRevision: true,
    incidencias,
  };
};
