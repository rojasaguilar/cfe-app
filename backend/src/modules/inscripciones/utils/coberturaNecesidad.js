import {
  EstadoCoberturaNecesidad as Estado,
} from "../constants/inscripcion.constants.js";

export const obtenerEstadoCobertura = (
  totalPropuestos,
  totalInscritos,
) => {
  if (totalPropuestos === 0) {
    return Estado.SIN_PARTICIPANTES;
  }

  if (totalInscritos === 0) {
    return Estado.SIN_INSCRIPCIONES;
  }

  if (totalInscritos >= totalPropuestos) {
    return Estado.TOTALMENTE_INSCRITA;
  }

  return Estado.PARCIALMENTE_INSCRITA;
};

export const calcularPorcentaje = (
  cantidad,
  total,
) => {
  if (total === 0) return 0;

  return Number(
    ((cantidad / total) * 100).toFixed(2),
  );
};

export const construirResumenNecesidad = (
  resumen,
) => {
  const {
    totalPropuestos,
    totalInscritos,
    totalAprobados,
  } = resumen;

  return {
    ...resumen,

    porcentajeCobertura: calcularPorcentaje(
      totalInscritos,
      totalPropuestos,
    ),

    porcentajeCumplimiento: calcularPorcentaje(
      totalAprobados,
      totalPropuestos,
    ),

    estadoInscripciones: obtenerEstadoCobertura(
      totalPropuestos,
      totalInscritos,
    ),
  };
};