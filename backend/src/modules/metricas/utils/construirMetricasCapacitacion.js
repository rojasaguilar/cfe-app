import {
  calcularDAC,
  calcularPorcentaje,
  calcularTasaAprobacion,
} from "./calcularIndicadores.js";

export const construirResumenCapacitacion = (resumen) => {
  const {
    totalTrabajadores,
    trabajadoresCapacitados,
    horasEjecutadas,
    horasDentroPrograma,
    horasFueraPrograma,
    totalAprobados,
    totalReprobados,
  } = resumen;

  return {
    ...resumen,

    trabajadoresSinCapacitacion:
      totalTrabajadores - trabajadoresCapacitados,

    dacReal: calcularDAC(
      horasEjecutadas,
      totalTrabajadores,
    ),

    dacDentroPrograma: calcularDAC(
      horasDentroPrograma,
      totalTrabajadores,
    ),

    dacFueraPrograma: calcularDAC(
      horasFueraPrograma,
      totalTrabajadores,
    ),

    porcentajeCobertura: calcularPorcentaje(
      trabajadoresCapacitados,
      totalTrabajadores,
    ),

    porcentajeDentroPrograma: calcularPorcentaje(
      horasDentroPrograma,
      horasEjecutadas,
    ),

    porcentajeFueraPrograma: calcularPorcentaje(
      horasFueraPrograma,
      horasEjecutadas,
    ),

    tasaAprobacion: calcularTasaAprobacion(
      totalAprobados,
      totalReprobados,
    ),
  };
};

export const construirEvolucionMensual = (
  registros,
  totalTrabajadores,
) => {
  let horasAcumuladas = 0;
  let horasDentroAcumuladas = 0;
  let horasFueraAcumuladas = 0;

  return registros.map((registro) => {
    horasAcumuladas += registro.horasEjecutadas;
    horasDentroAcumuladas += registro.horasDentroPrograma;
    horasFueraAcumuladas += registro.horasFueraPrograma;

    return {
      ...registro,

      horasAcumuladas,
      horasDentroAcumuladas,
      horasFueraAcumuladas,

      dacMensual: calcularDAC(
        registro.horasEjecutadas,
        totalTrabajadores,
      ),

      dacAcumulado: calcularDAC(
        horasAcumuladas,
        totalTrabajadores,
      ),

      porcentajeCobertura: calcularPorcentaje(
        registro.trabajadoresCapacitados,
        totalTrabajadores,
      ),

      tasaAprobacion: calcularTasaAprobacion(
        registro.totalAprobados,
        registro.totalReprobados,
      ),
    };
  });
};

export const construirDistribucionHoras = (
  registros,
  totalHoras,
) => {
  return registros.map((registro) => ({
    ...registro,

    porcentajeHoras: calcularPorcentaje(
      registro.horasEjecutadas,
      totalHoras,
    ),
  }));
};