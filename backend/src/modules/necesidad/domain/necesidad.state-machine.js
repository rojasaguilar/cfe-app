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
  [NecesidadEstado.BORRADOR]: {
    [NecesidadEvento.ENVIAR]: {
      destino: NecesidadEstado.PENDIENTE,
    },

    [NecesidadEvento.CANCELAR]: {
      destino: NecesidadEstado.CANCELADA,
    },
  },

  [NecesidadEstado.PENDIENTE]: {
    [NecesidadEvento.APROBAR]: {
      destino: NecesidadEstado.APROBADA,

      guard: ({ data }) => Boolean(data.cursoId),

      error: "Debes seleccionar un curso definitivo",
    },

    [NecesidadEvento.RECHAZAR]: {
      destino: NecesidadEstado.RECHAZADA,

      guard: ({ data }) =>
        (data.motivoRechazo?.trim().length ?? 0) >= 5,

      error: "Debes proporcionar un motivo de rechazo",
    },

    [NecesidadEvento.CANCELAR]: {
      destino: NecesidadEstado.CANCELADA,
    },

    [NecesidadEvento.ABRIR_APORTES]: {
      destino: NecesidadEstado.PENDIENTE,

      guard: ({ necesidad }) => !necesidad.aceptaaportes,

      error: "La necesidad ya acepta aportaciones",
    },

    [NecesidadEvento.CERRAR_APORTES]: {
      destino: NecesidadEstado.PENDIENTE,

      guard: ({ necesidad }) => necesidad.aceptaaportes,

      error: "Las aportaciones ya se encuentran cerradas",
    },
  },

  [NecesidadEstado.APROBADA]: {},

  [NecesidadEstado.RECHAZADA]: {},

  [NecesidadEstado.CANCELADA]: {},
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

  return transiciones[estado][evento].destino;
};

export const obtenerEventosDisponibles = (estado) => {
  return Object.keys(transiciones[estado] ?? {});
};
