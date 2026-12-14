import {
  IncidenciaInscripcion as Incidencia,
  ModalidadesConUbicacion,
} from "../constants/inscripcion.constants.js";

import {
  normalizarTexto,
  crearIncidencia,
} from "./inscripcion.utils.js";

import { homologarModalidad } from "./homologarModalidad.js";

export const validarProgramacion = (inscripcion, oferta) => {
  const incidencias = [];

  const fechasCoinciden =
    inscripcion.fechaInicio === oferta.fechainicio &&
    inscripcion.fechaTerminoProgramada === oferta.fechatermino;

  if (!fechasCoinciden) {
    incidencias.push(
      crearIncidencia(
        Incidencia.FECHAS_NO_COINCIDENTES,
        "Las fechas de inscripción no coinciden con las fechas de la oferta.",
      ),
    );
  }

  const ubicacionOferta = oferta.ubicacion?.trim() || null;

  const ubicacionCoincide =
    !inscripcion.ubicacion ||
    normalizarTexto(inscripcion.ubicacion) ===
      normalizarTexto(ubicacionOferta ?? "");

  if (!ubicacionCoincide) {
    incidencias.push(
      crearIncidencia(
        Incidencia.UBICACION_NO_COINCIDENTE,
        "La ubicación de la inscripción no coincide con la oferta.",
      ),
    );
  }

  const resultadoModalidad = homologarModalidad(
    inscripcion.modalidad,
    oferta.modalidad,
  );

  if (resultadoModalidad.incidencia) {
    incidencias.push(resultadoModalidad.incidencia);
  }

  const modalidad = resultadoModalidad.modalidad;

  const modalidadValida = modalidad !== null;

  const requiereUbicacion =
    ModalidadesConUbicacion.includes(modalidad);

  const ubicacionValida =
    !requiereUbicacion || Boolean(ubicacionOferta);

  if (!ubicacionValida) {
    incidencias.push(
      crearIncidencia(
        Incidencia.UBICACION_OFERTA_NO_DEFINIDA,
        "La oferta seleccionada requiere una ubicación, pero no tiene ninguna registrada.",
      ),
    );
  }

  return {
    modalidad,
    ubicacion: ubicacionOferta,
    modalidadValida,
    ubicacionValida,
    requiereRevision: incidencias.length > 0,
    incidencias,
  };
};