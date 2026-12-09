const dateFormatter = new Intl.DateTimeFormat("es-MX", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

export const formatFecha = (value, fallback = "Sin registrar") => {
  if (!value) return fallback;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return fallback;
  }

  return dateFormatter.format(date);
};

const ofertaDateFormatter = new Intl.DateTimeFormat("es-MX", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export const formatFechaOferta = (value) => {
  if (!value) return "Sin definir";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Sin definir";
  }

  return ofertaDateFormatter.format(date);
};

export const formatPeriodoOferta = (inicio, termino) => {
  if (!inicio && !termino) {
    return "Periodo por definir";
  }

  if (!inicio) {
    return `Hasta el ${formatFechaOferta(termino)}`;
  }

  if (!termino) {
    return `Desde el ${formatFechaOferta(inicio)}`;
  }

  return `${formatFechaOferta(inicio)} — ${formatFechaOferta(termino)}`;
};

export const normalizeText = (value) => {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
};