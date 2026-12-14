export const PeriodoMetricas = Object.freeze({
  ANUAL: "ANUAL",
  PRIMER_SEMESTRE: "PRIMER_SEMESTRE",
  SEGUNDO_SEMESTRE: "SEGUNDO_SEMESTRE",
  PERSONALIZADO: "PERSONALIZADO",
});

export const OpcionesPeriodoMetricas = Object.freeze([
  {
    value: PeriodoMetricas.ANUAL,
    label: "Anual",
  },
  {
    value: PeriodoMetricas.PRIMER_SEMESTRE,
    label: "Primer semestre",
  },
  {
    value: PeriodoMetricas.SEGUNDO_SEMESTRE,
    label: "Segundo semestre",
  },
  {
    value: PeriodoMetricas.PERSONALIZADO,
    label: "Personalizado",
  },
]);

export const EstadoBateria = Object.freeze({
  COMPLETA: "COMPLETA",
  INCOMPLETA: "INCOMPLETA",
  BATERIA_VACIA: "BATERIA_VACIA",
  SIN_BATERIA: "SIN_BATERIA",
});

export const EstadoProgramacion = Object.freeze({
  POR_INICIAR: "POR_INICIAR",
  EN_EJECUCION: "EN_EJECUCION",
  CONCLUIDA: "CONCLUIDA",
});

export const ColoresMetricas = Object.freeze({
  primary: "#047857",
  secondary: "#0f766e",
  success: "#10b981",
  warning: "#f59e0b",
  danger: "#dc2626",
  info: "#2563eb",
  neutral: "#94a3b8",
  slate: "#475569",
  grid: "#e2e8f0",
});

export const ConfiguracionBaterias = Object.freeze({
  COMPLETA: {
    label: "Completa",
    color: "#059669",
    className: "bg-emerald-50 text-emerald-700",
  },
  INCOMPLETA: {
    label: "Incompleta",
    color: "#f59e0b",
    className: "bg-amber-50 text-amber-700",
  },
  BATERIA_VACIA: {
    label: "Batería vacía",
    color: "#64748b",
    className: "bg-slate-100 text-slate-600",
  },
  SIN_BATERIA: {
    label: "Sin batería",
    color: "#ef4444",
    className: "bg-red-50 text-red-700",
  },
});

export const ConfiguracionProgramacion = Object.freeze({
  POR_INICIAR: {
    label: "Por iniciar",
    color: "#94a3b8",
    className: "bg-slate-100 text-slate-700",
  },
  EN_EJECUCION: {
    label: "En ejecución",
    color: "#2563eb",
    className: "bg-blue-50 text-blue-700",
  },
  CONCLUIDA: {
    label: "Concluida",
    color: "#059669",
    className: "bg-emerald-50 text-emerald-700",
  },
});

export const ConfiguracionTipoProgramacion = Object.freeze({
  D: {
    label: "Dentro del programa",
    color: "#059669",
  },
  F: {
    label: "Fuera del programa",
    color: "#0284c7",
  },
});

export const ConfiguracionPlantilla = Object.freeze({
  OCUPADA: {
    label: "Ocupadas",
    color: "#059669",
  },
  VACANTE: {
    label: "Vacantes",
    color: "#cbd5e1",
  },
});