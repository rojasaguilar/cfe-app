export const HorasJornadaCapacitacion = 8;

export const EstadosCapacitacionEjecutada = Object.freeze([
  "APROBADO",
  "REPROBADO",
  "CURSADO_SIN_CALIFICACION",
]);

export const EstadosCapacitacionCalificada = Object.freeze([
  "APROBADO",
  "REPROBADO",
]);

export const TipoProgramacion = Object.freeze({
  DENTRO_PROGRAMA: "D",
  FUERA_PROGRAMA: "F",
});

export const EstadoBateria = Object.freeze({
  SIN_BATERIA: "SIN_BATERIA",
  BATERIA_VACIA: "BATERIA_VACIA",
  COMPLETA: "COMPLETA",
  INCOMPLETA: "INCOMPLETA",
});

export const EstadosCapacitacionPendiente = Object.freeze([
  "INSCRITO",
  "CURSANDO",
]);

export const EstadosCapacitacionProgramada = Object.freeze([
  ...EstadosCapacitacionPendiente,
  ...EstadosCapacitacionEjecutada,
]);
