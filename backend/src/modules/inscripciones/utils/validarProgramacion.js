import {
  IncidenciaInscripcion as Incidencia,
} from "../constants/inscripcion.constants.js";

import {
  normalizarTexto,
  crearIncidencia,
} from "./inscripcion.utils.js";

import {
  homologarModalidad,
} from "./homologarModalidad.js";

export const validarProgramacion = (
  inscripcion,
  oferta,
) => {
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

  const ubicacionCoincide =
    !inscripcion.ubicacion ||
    normalizarTexto(inscripcion.ubicacion) ===
      normalizarTexto(oferta.ubicacion);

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

  return {
    modalidad: resultadoModalidad.modalidad,

    ubicacion:
      inscripcion.ubicacion ||
      oferta.ubicacion,

    requiereRevision:
      incidencias.length > 0,

    modalidadValida:
      resultadoModalidad.modalidad !== null,

    incidencias,
  };
};