export const NECESIDAD_ESTADOS = Object.freeze({
  BORRADOR: {
    label: "Borrador",
    styles: "bg-slate-100 text-slate-600 ring-slate-200",
  },

  PENDIENTE: {
    label: "Pendiente de revisión",
    styles: "bg-amber-50 text-amber-700 ring-amber-200",
  },

  APROBADA: {
    label: "Aprobada",
    styles: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  },

  RECHAZADA: {
    label: "Rechazada",
    styles: "bg-red-50 text-red-700 ring-red-200",
  },

  CANCELADA: {
    label: "Cancelada",
    styles: "bg-slate-100 text-slate-600 ring-slate-200",
  },
});

export const formatFecha = (value) => {
  if (!value) return "Sin registrar";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Fecha no disponible";
  }

  return new Intl.DateTimeFormat("es-MX", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
};

export const getNombreEmpleado = (empleado) =>
  [empleado?.nombres, empleado?.apellidos]
    .filter(Boolean)
    .join(" ") || "Sin registrar";

export const getNombreCurso = (curso) =>
  curso?.nombrecurso ?? curso?.nombre ?? "Sin especificar";

export const getAccionesAdmin = (necesidad) => {
  if (necesidad?.estado !== "PENDIENTE") {
    return [];
  }

  return [
    "APROBAR",
    "RECHAZAR",
    necesidad.aceptaaportes
      ? "CERRAR_APORTES"
      : "ABRIR_APORTES",
  ];
};