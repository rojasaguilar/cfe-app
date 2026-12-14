export const PasosImportacion = Object.freeze({
  CONFIGURACION: 0,
  PREVISUALIZACION: 1,
  REVISION: 2,
  CONFIRMACION: 3,
});

export const EstadoAnalisisInscripcion = Object.freeze({
  VALIDO: "VALIDO",
  NO_PLANIFICADO: "NO_PLANIFICADO",
  EXISTENTE: "EXISTENTE",
  PENDIENTE_REVISION: "PENDIENTE_REVISION",
  NO_ELEGIBLE: "NO_ELEGIBLE",
});

export const ColumnasCSVRequeridas = Object.freeze([
  "RPE",
  "CLAVE_CURSO",
  "FECHA_INICIO",
  "FECHA_TERMINO",
  "NOMBRE_MODALIDAD",
  "NOMBRE_INSTALACION",
  "ID_AREA",
]);

export const ModalidadesKardex = Object.freeze([
  "PRESENCIAL",
  "DISTANCIA (S)",
  "DISTANCIA (A)",
  "VIDEOCONFERENCIA (S)",
  "B-LEARNING (S)",
  "SITIO",
  "MIXTO  (VIDEOCONF / DISTANCIA) (S)",
]);

export const EstadoInscripcionUI = Object.freeze({
  VALIDO: {
    label: "Válido",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },

  NO_PLANIFICADO: {
    label: "No planificado",
    className: "bg-amber-50 text-amber-700 border-amber-200",
  },

  EXISTENTE: {
    label: "Ya inscrito",
    className: "bg-slate-100 text-slate-600 border-slate-200",
  },

  PENDIENTE_REVISION: {
    label: "Requiere revisión",
    className: "bg-blue-50 text-blue-700 border-blue-200",
  },

  NO_ELEGIBLE: {
    label: "No elegible",
    className: "bg-red-50 text-red-700 border-red-200",
  },
});

export const AreasImportacion = Object.freeze([
  {
    id: "754",
    nombre: "NAYARIT - TEPIC",
  },
]);


export const ModalidadesConUbicacion = Object.freeze(["PRESENCIAL", "SITIO"]);

export const LongitudMaximaUbicacion = 60;
