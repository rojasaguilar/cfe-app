import { AppError } from "../../../utils/error.js";

export const NecesidadEstado = Object.freeze({
  BORRADOR: "BORRADOR",
  PENDIENTE: "PENDIENTE",
  APROBADA: "APROBADA",
  RECHAZADA: "RECHAZADA",
  CANCELADA: "CANCELADA",
});

export const NecesidadEvento = Object.freeze({
  ENVIAR: "ENVIAR",
  APROBAR: "APROBAR",
  RECHAZAR: "RECHAZAR",
  CANCELAR: "CANCELAR",
  ABRIR_APORTES: "ABRIR_APORTES",
  CERRAR_APORTES: "CERRAR_APORTES",
});

const transiciones = {
  BORRADOR: {
    ENVIAR: {
      destino: "PENDIENTE",
    },

    CANCELAR: {
      destino: "CANCELADA",
    },
  },

  PENDIENTE: {
    APROBAR: {
      destino: "APROBADA",

      guard: ({ data }) => Boolean(data.cursoId),

      error: "Debes seleccionar un curso definitivo",
    },

    RECHAZAR: {
      destino: "RECHAZADA",

      guard: ({ data }) => (data.motivoRechazo?.trim().length ?? 0) >= 5,

      error: "Debes proporcionar un motivo de rechazo",
    },

    CANCELAR: {
      destino: "CANCELADA",
    },

    ABRIR_APORTES: {
      destino: "PENDIENTE",

      guard: ({ necesidad }) => !necesidad.aceptaaportes,

      error: "La necesidad ya acepta aportaciones",
    },

    CERRAR_APORTES: {
      destino: "PENDIENTE",

      guard: ({ necesidad }) => necesidad.aceptaaportes,

      error: "Las aportaciones ya se encuentran cerradas",
    },
  },

  APROBADA: {},
  RECHAZADA: {},
  CANCELADA: {},
};

export const transicionar = (necesidad, evento, data = {}) => {
  const transicion = transiciones[necesidad.estado]?.[evento];

  if (!transicion) {
    throw new AppError(
      "necesidad_state_machine",
      `No se puede ejecutar ${evento} desde el estado ${necesidad.estado}`,
      409,
    );
  }

  if (transicion.guard && !transicion.guard({ necesidad, data })) {
    throw new AppError("necesidad_state_machine", transicion.error, 422);
  }

  return transicion.destino;
};

export const puedeTransicionar = (estado, evento) => {
  return Object.hasOwn(transiciones[estado] ?? {}, evento);
};

export const obtenerSiguienteEstado = (estado, evento) => {
  if (!puedeTransicionar(estado, evento)) {
    throw new AppError(
      "necesidad_state_machine",
      `No se puede ejecutar ${evento} desde el estado ${estado}`,
      409,
    );
  }

  return transiciones[estado][evento];
};

export const obtenerEventosDisponibles = (estado) => {
  return Object.keys(transiciones[estado] ?? {});
};
