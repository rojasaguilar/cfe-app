export const EstadoCoberturaNecesidad = Object.freeze({
  SIN_PARTICIPANTES: "SIN_PARTICIPANTES",
  SIN_INSCRIPCIONES: "SIN_INSCRIPCIONES",
  PARCIALMENTE_INSCRITA: "PARCIALMENTE_INSCRITA",
  TOTALMENTE_INSCRITA: "TOTALMENTE_INSCRITA",
});

export const EstadoParticipanteNecesidad = Object.freeze({
  PENDIENTE: "PENDIENTE",
  INSCRITO: "INSCRITO",
  NO_ELEGIBLE: "NO_ELEGIBLE",
});

export const EstadoCoberturaUI = Object.freeze({
  SIN_PARTICIPANTES: {
    label: "Sin participantes",
    className: "bg-slate-100 text-slate-600 border-slate-200",
    dotClassName: "bg-slate-400",
  },

  SIN_INSCRIPCIONES: {
    label: "Sin inscripciones",
    className: "bg-amber-50 text-amber-700 border-amber-200",
    dotClassName: "bg-amber-500",
  },

  PARCIALMENTE_INSCRITA: {
    label: "Parcialmente inscrita",
    className: "bg-blue-50 text-blue-700 border-blue-200",
    dotClassName: "bg-blue-500",
  },

  TOTALMENTE_INSCRITA: {
    label: "Totalmente inscrita",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dotClassName: "bg-emerald-500",
  },
});

export const EstadoParticipanteUI = Object.freeze({
  PENDIENTE: {
    label: "Pendiente",
    className: "bg-amber-50 text-amber-700 border-amber-200",
  },

  INSCRITO: {
    label: "Inscrito",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },

  NO_ELEGIBLE: {
    label: "No elegible",
    className: "bg-red-50 text-red-700 border-red-200",
  },
});

export const FiltroCobertura = Object.freeze({
  TODOS: "TODOS",
  DISPONIBLES: "DISPONIBLES",
  ...EstadoCoberturaNecesidad,
});

export const FiltroParticipantes = Object.freeze({
  TODOS: "TODOS",
  DISPONIBLES: "DISPONIBLES",
  ...EstadoParticipanteNecesidad,
});

export const TabsGestionNecesidad = Object.freeze({
  PARTICIPANTES: "PARTICIPANTES",
  PROGRAMACIONES: "PROGRAMACIONES",
});

