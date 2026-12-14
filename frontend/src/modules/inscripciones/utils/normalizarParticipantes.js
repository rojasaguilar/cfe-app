export const normalizarTexto = (valor) => {
  return String(valor ?? "")
    .trim()
    .replace(/\s+/g, " ")
    .toUpperCase();
};

export const normalizarFecha = (valor) => {
  const fecha = String(valor ?? "").trim();

  let year;
  let month;
  let day;

  if (/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
    [year, month, day] = fecha.split("-").map(Number);
  } else if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(fecha)) {
    [day, month, year] = fecha.split("/").map(Number);
  } else {
    return null;
  }

  if (year < 1000 || year > 9999) {
    return null;
  }

  const date = new Date(Date.UTC(year, month - 1, day));

  const esValida =
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day;

  if (!esValida) {
    return null;
  }

  return [
    String(year).padStart(4, "0"),
    String(month).padStart(2, "0"),
    String(day).padStart(2, "0"),
  ].join("-");
};

export const normalizarParticipante = (registro) => {
  return {
    rpe: normalizarTexto(registro.RPE),

    codigoCurso: normalizarTexto(registro.CLAVE_CURSO),

    fechaInicio: normalizarFecha(registro.FECHA_INICIO),

    fechaTerminoProgramada: normalizarFecha(
      registro.FECHA_TERMINO,
    ),

    modalidad:
      normalizarTexto(registro.NOMBRE_MODALIDAD) || null,

    ubicacion:
      normalizarTexto(registro.NOMBRE_INSTALACION) || null,

    areaId: String(registro.ID_AREA ?? "").trim(),
  };
};

export const validarParticipante = (participante) => {
  const errores = [];

  if (!participante.rpe) {
    errores.push("El RPE es obligatorio");
  }

  if (!participante.codigoCurso) {
    errores.push("El código del curso es obligatorio");
  }

  if (!participante.fechaInicio) {
    errores.push("La fecha de inicio es inválida");
  }

  if (!participante.fechaTerminoProgramada) {
    errores.push("La fecha de término es inválida");
  }

  if (
    participante.fechaInicio &&
    participante.fechaTerminoProgramada &&
    participante.fechaTerminoProgramada <
      participante.fechaInicio
  ) {
    errores.push(
      "La fecha de término es anterior a la de inicio",
    );
  }

  if (participante.ubicacion?.length > 60) {
    errores.push(
      "La ubicación excede los 60 caracteres permitidos",
    );
  }

  return {
    valido: errores.length === 0,
    errores,
  };
};