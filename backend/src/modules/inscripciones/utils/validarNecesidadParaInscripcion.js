export const validarNecesidadParaInscripcion = (
  necesidad,
) => {
  if (!necesidad) {
    return {
      valido: false,
      status: 404,
      mensaje: "Necesidad no encontrada.",
    };
  }

  if (necesidad.estado !== "APROBADA") {
    return {
      valido: false,
      status: 409,
      mensaje:
        "La necesidad debe estar aprobada para realizar inscripciones.",
    };
  }

  if (!necesidad.curso?.cursoId) {
    return {
      valido: false,
      status: 409,
      mensaje:
        "La necesidad no tiene un curso asignado.",
    };
  }

  if (necesidad.curso.activo !== true) {
    return {
      valido: false,
      status: 409,
      mensaje:
        "El curso asignado a la necesidad se encuentra inactivo.",
    };
  }

  return {
    valido: true,
  };
};