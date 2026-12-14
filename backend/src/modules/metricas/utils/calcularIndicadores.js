import {
  HorasJornadaCapacitacion,
} from "../constants/metricas.constants.js";

export const redondear = (valor, decimales = 2) => {
  const factor = 10 ** decimales;

  return Math.round((valor + Number.EPSILON) * factor) / factor;
};

export const calcularPorcentaje = (numerador, denominador) => {
  if (denominador === 0) return null;

  return redondear((numerador / denominador) * 100);
};

export const calcularDAC = (
  horasEjecutadas,
  totalTrabajadores,
  horasJornada = HorasJornadaCapacitacion,
) => {
  if (totalTrabajadores === 0 || horasJornada <= 0) {
    return null;
  }

  return redondear(
    horasEjecutadas / (totalTrabajadores * horasJornada),
  );
};

export const calcularTasaAprobacion = (
  totalAprobados,
  totalReprobados,
) => {
  return calcularPorcentaje(
    totalAprobados,
    totalAprobados + totalReprobados,
  );
};

export const calcularHorasPendientes = (htcp, htct) => {
  return htcp - htct;
};