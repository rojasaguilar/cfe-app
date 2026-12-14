import {
  calcularPorcentaje,
  calcularHorasPendientes,
} from "./calcularIndicadores.js";

import { EstadoBateria } from "../constants/metricas.constants.js";

export const construirResumenCreditos = (registro) => {
  const {
    totalTrabajadores,
    trabajadoresConBateria,
    bateriasCompletas,
    bateriasIncompletas,
    cursosRequeridos,
    cursosAcreditados,
    htcp,
    htct,
  } = registro;

  const trabajadoresConBateriaValida = bateriasCompletas + bateriasIncompletas;

  return {
    ...registro,

    trabajadoresConBateriaValida,

    horasPendientes: calcularHorasPendientes(htcp, htct),

    cursosPendientes: cursosRequeridos - cursosAcreditados,

    porcentajeCapacitacion: calcularPorcentaje(htct, htcp),

    porcentajeCursosAcreditados: calcularPorcentaje(
      cursosAcreditados,
      cursosRequeridos,
    ),

    porcentajeCoberturaBaterias: calcularPorcentaje(
      trabajadoresConBateria,
      totalTrabajadores,
    ),

    porcentajeCoberturaBateriasValidas: calcularPorcentaje(
      trabajadoresConBateriaValida,
      totalTrabajadores,
    ),

    porcentajeBateriasCompletas: calcularPorcentaje(
      bateriasCompletas,
      trabajadoresConBateriaValida,
    ),
  };
};

export const construirCreditosEmpleado = (registro) => {
  const { htcp, htct, cursosRequeridos, cursosAcreditados } = registro;

  return {
    ...registro,

    horasPendientes: calcularHorasPendientes(htcp, htct),

    cursosPendientes: cursosRequeridos - cursosAcreditados,

    porcentajeCapacitacion: calcularPorcentaje(htct, htcp),

    porcentajeCursosAcreditados: calcularPorcentaje(
      cursosAcreditados,
      cursosRequeridos,
    ),
  };
};

export const construirDistribucionBaterias = (resumen) => {
  const distribucion = [
    {
      estado: EstadoBateria.COMPLETA,
      total: resumen.bateriasCompletas,
    },
    {
      estado: EstadoBateria.INCOMPLETA,
      total: resumen.bateriasIncompletas,
    },
    {
      estado: EstadoBateria.BATERIA_VACIA,
      total: resumen.bateriasVacias,
    },
    {
      estado: EstadoBateria.SIN_BATERIA,
      total: resumen.trabajadoresSinBateria,
    },
  ];

  return distribucion.map((registro) => ({
    ...registro,
    porcentaje: calcularPorcentaje(
      registro.total,
      resumen.totalTrabajadores,
    ),
  }));
};
