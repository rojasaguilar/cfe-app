const formatoEntero = new Intl.NumberFormat("es-MX", {
  maximumFractionDigits: 0,
});

const formatoDecimal = new Intl.NumberFormat("es-MX", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const formatoDAC = new Intl.NumberFormat("es-MX", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const formatoFecha = new Intl.DateTimeFormat("es-MX", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const formatoMes = new Intl.DateTimeFormat("es-MX", {
  month: "short",
  timeZone: "UTC",
});

const esValorValido = (valor) =>
  typeof valor === "number" && Number.isFinite(valor);

export const formatearNumero = (valor) =>
  esValorValido(valor)
    ? formatoEntero.format(valor)
    : "—";

export const formatearDecimal = (valor) =>
  esValorValido(valor)
    ? formatoDecimal.format(valor)
    : "—";

export const formatearPorcentaje = (valor) =>
  esValorValido(valor)
    ? `${formatoDecimal.format(valor)}%`
    : "—";

export const formatearHoras = (valor) =>
  esValorValido(valor)
    ? `${formatoDecimal.format(valor)} h`
    : "—";

export const formatearDAC = (valor) =>
  esValorValido(valor)
    ? formatoDAC.format(valor)
    : "—";

export const formatearFecha = (valor) => {
  if (!valor) return "—";

  const fecha = new Date(valor);

  if (Number.isNaN(fecha.getTime())) return "—";

  return formatoFecha.format(fecha);
};

export const formatearMes = (periodo) => {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(periodo ?? "")) {
    return "—";
  }

  const fecha = new Date(`${periodo}-01T00:00:00Z`);

  const mes = formatoMes.format(fecha).replace(".", "");

  return `${mes.charAt(0).toUpperCase()}${mes.slice(1)}`;
};

export const formatearPeriodo = (desde, hasta) =>
  `${formatearFecha(desde)} - ${formatearFecha(hasta)}`;