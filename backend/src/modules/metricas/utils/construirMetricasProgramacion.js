import { calcularPorcentaje } from "./calcularIndicadores.js";

export const construirResumenProgramacion = (registro) => {
  const {
    totalTrabajadores,
    totalInscripciones,
    trabajadoresProgramados,
    inscripcionesConcluidas,
    inscripcionesPorIniciar,
    inscripcionesEnEjecucion,
    horasProgramadas,
    horasConcluidas,
    horasProgramadasDentroPrograma,
    horasProgramadasFueraPrograma,
  } = registro;

  return {
    ...registro,

    trabajadoresSinProgramacion: totalTrabajadores - trabajadoresProgramados,

    inscripcionesPendientes: inscripcionesPorIniciar + inscripcionesEnEjecucion,

    horasPendientes: horasProgramadas - horasConcluidas,

    porcentajeEjecucion: calcularPorcentaje(horasConcluidas, horasProgramadas),

    porcentajeInscripcionesConcluidas: calcularPorcentaje(
      inscripcionesConcluidas,
      totalInscripciones,
    ),

    porcentajeCoberturaProgramada: calcularPorcentaje(
      trabajadoresProgramados,
      totalTrabajadores,
    ),

    porcentajeHorasDentroPrograma: calcularPorcentaje(
      horasProgramadasDentroPrograma,
      horasProgramadas,
    ),

    porcentajeHorasFueraPrograma: calcularPorcentaje(
      horasProgramadasFueraPrograma,
      horasProgramadas,
    ),
  };
};

export const construirDistribucionProgramacion = (resumen) => {
  const distribucion = [
    {
      estado: "POR_INICIAR",
      total: resumen.inscripcionesPorIniciar,
      horas: resumen.horasPorIniciar,
    },
    {
      estado: "EN_EJECUCION",
      total: resumen.inscripcionesEnEjecucion,
      horas: resumen.horasEnEjecucion,
    },
    {
      estado: "CONCLUIDA",
      total: resumen.inscripcionesConcluidas,
      horas: resumen.horasConcluidas,
    },
  ];

  return distribucion.map((registro) => ({
    ...registro,

    porcentaje: calcularPorcentaje(registro.total, resumen.totalInscripciones),

    porcentajeHoras: calcularPorcentaje(
      registro.horas,
      resumen.horasProgramadas,
    ),
  }));
};

export const construirEvolucionProgramacion = (
  registros,
  totalTrabajadores,
) => {
  let horasProgramadasAcumuladas = 0;
  let horasConcluidasAcumuladas = 0;
  let inscripcionesAcumuladas = 0;
  let inscripcionesConcluidasAcumuladas = 0;

  return registros.map((registro) => {
    horasProgramadasAcumuladas += registro.horasProgramadas;

    horasConcluidasAcumuladas += registro.horasConcluidas;

    inscripcionesAcumuladas += registro.totalInscripciones;

    inscripcionesConcluidasAcumuladas += registro.inscripcionesConcluidas;

    return {
      ...construirResumenProgramacion({
        ...registro,
        totalTrabajadores,
      }),

      horasProgramadasAcumuladas,

      horasConcluidasAcumuladas,

      inscripcionesAcumuladas,

      inscripcionesConcluidasAcumuladas,

      porcentajeEjecucionAcumulada: calcularPorcentaje(
        horasConcluidasAcumuladas,
        horasProgramadasAcumuladas,
      ),
    };
  });
};
