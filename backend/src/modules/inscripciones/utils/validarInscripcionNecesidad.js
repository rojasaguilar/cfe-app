import {
  EstadoAnalisisInscripcion as Estado,
} from "../constants/inscripcion.constants.js";

export const validarInscripcionNecesidad = ({
  empleadoId,
  empleado,
  fuePropuesto,
  inscripcionesExistentes = [],
  conflicto = null,
}) => {
  const resultado = {
    empleadoId,
    rpe: empleado?.rpe ?? null,
    rtt: empleado?.rtt ?? null,
    nombres: empleado?.nombres ?? null,
    apellidos: empleado?.apellidos ?? null,
    departamento: empleado?.departamento ?? null,
    puesto: empleado?.puesto ?? null,
    activo: empleado?.activo ?? null,
    fuePropuesto,
    estado: Estado.VALIDO,
    incidencias: [],
    inscripcionesExistentes,
    conflicto,
  };

  if (!empleado) {
    resultado.estado = Estado.NO_ELEGIBLE;

    resultado.incidencias.push({
      codigo: "EMPLEADO_NO_ENCONTRADO",
      mensaje: "El empleado no existe en el sistema.",
    });

    return resultado;
  }

  if (!fuePropuesto) {
    resultado.estado = Estado.NO_ELEGIBLE;

    resultado.incidencias.push({
      codigo: "EMPLEADO_NO_PROPUESTO",
      mensaje:
        "El empleado no pertenece a las aportaciones enviadas de esta necesidad.",
    });

    return resultado;
  }

  if (inscripcionesExistentes.length > 0) {
    resultado.estado = Estado.EXISTENTE;

    resultado.incidencias.push({
      codigo: "NECESIDAD_YA_ATENDIDA",
      mensaje:
        "El empleado ya cuenta con una inscripción asociada a esta necesidad.",
    });

    return resultado;
  }

  if (!empleado.activo) {
    resultado.estado = Estado.NO_ELEGIBLE;

    resultado.incidencias.push({
      codigo: "EMPLEADO_INACTIVO",
      mensaje: "El empleado se encuentra inactivo.",
    });

    return resultado;
  }

  if (conflicto) {
    resultado.estado = Estado.NO_ELEGIBLE;

    resultado.incidencias.push({
      codigo: "CONFLICTO_INSCRIPCION",
      mensaje:
        "El empleado ya tiene registrado el mismo curso en la fecha seleccionada.",
    });

    return resultado;
  }

  return resultado;
};