export const formatearFecha = (fecha) => {
  if (!fecha) return "—";

  const valor = String(fecha).split("T")[0];

  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) {
    return "—";
  }

  const [year, month, day] = valor.split("-");

  return `${day}/${month}/${year}`;
};

export const formatearNumero = (valor) => {
  return new Intl.NumberFormat("es-MX").format(valor ?? 0);
};

export const formatearTamano = (bytes = 0) => {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

export const normalizarBusqueda = (valor) => {
  return String(valor ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toUpperCase();
};