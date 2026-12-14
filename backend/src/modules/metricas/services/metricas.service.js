import { Database } from "../../../config/Database.js";

import {
  obtenerResumenCapacitacion,
  obtenerEvolucionMensual,
  obtenerCapacitacionPorDepartamento,
  obtenerCapacitacionPorModalidad,
  obtenerCapacitacionPorUbicacion,
  obtenerCursosMayorParticipacion,
} from "../repositories/capacitacion.repository.js";

import {
  construirResumenCapacitacion,
  construirEvolucionMensual,
  construirDistribucionHoras,
} from "../utils/construirMetricasCapacitacion.js";

import {
  obtenerResumenCreditos,
  obtenerCreditosPorDepartamento,
  obtenerCreditosPorPuesto,
  obtenerCreditosPorEmpleado,
} from "../repositories/creditos.repository.js";

import {
  construirResumenCreditos,
  construirCreditosEmpleado,
  construirDistribucionBaterias,
} from "../utils/construirMetricasCreditos.js";

import {
  obtenerResumenPlantilla,
  obtenerPlantillaPorDepartamento,
  obtenerPlantillaPorPuesto,
  obtenerPlantillaPorTipo,
} from "../repositories/plantilla.repository.js";

import {
  construirResumenPlantilla,
  construirDistribucionPlantilla,
} from "../utils/construirMetricasPlantilla.js";

import {
  obtenerResumenProgramacion,
  obtenerProgramacionPorDepartamento,
  obtenerEvolucionProgramacionMensual,
} from "../repositories/programacion.repository.js";

import {
  construirResumenProgramacion,
  construirDistribucionProgramacion,
  construirEvolucionProgramacion,
} from "../utils/construirMetricasProgramacion.js";

import { construirResumenDepartamentos } from "../utils/construirResumenDepartamentos.js";

import { calcularTasaAprobacion } from "../utils/calcularIndicadores.js";

export const getMetricasCapacitacion = async (filtros) => {
  const db = Database.getInstance();

  const [
    resumen,
    evolucionMensual,
    departamentos,
    modalidades,
    ubicaciones,
    cursos,
    programacion,
  ] = await Promise.all([
    obtenerResumenCapacitacion(db, filtros),

    obtenerEvolucionMensual(db, filtros),

    obtenerCapacitacionPorDepartamento(db, filtros),

    obtenerCapacitacionPorModalidad(db, filtros),

    obtenerCapacitacionPorUbicacion(db, filtros),

    obtenerCursosMayorParticipacion(db, filtros),

    getMetricasProgramacion(db, filtros),
  ]);

  return {
    periodo: {
      desde: filtros.desde,
      hasta: filtros.hasta,
    },

    departamentoId: filtros.departamentoId ?? null,

    resumen: construirResumenCapacitacion(resumen),

    evolucionMensual: construirEvolucionMensual(
      evolucionMensual,
      resumen.totalTrabajadores,
    ),

    departamentos: departamentos.map(construirResumenCapacitacion),

    modalidades: construirDistribucionHoras(
      modalidades,
      resumen.horasEjecutadas,
    ),

    ubicaciones: construirDistribucionHoras(
      ubicaciones,
      resumen.horasEjecutadas,
    ),

    cursosMayorParticipacion: cursos.map((curso) => ({
      ...curso,

      tasaAprobacion: calcularTasaAprobacion(
        curso.totalAprobados,
        curso.totalReprobados,
      ),
    })),

    programacion,
  };
};

export const getMetricasCreditos = async (filtros) => {
  const db = Database.getInstance();

  const [resumen, departamentos, puestos] = await Promise.all([
    obtenerResumenCreditos(db, filtros),
    obtenerCreditosPorDepartamento(db, filtros),
    obtenerCreditosPorPuesto(db, filtros),
  ]);

  return {
    fechaCorte: filtros.fechaCorte,

    departamentoId: filtros.departamentoId ?? null,

    resumen: construirResumenCreditos(resumen),

    departamentos: departamentos.map(construirResumenCreditos),

    puestos: puestos.map(construirResumenCreditos),

    distribucionBaterias: construirDistribucionBaterias(resumen),
  };
};

export const getMetricasCreditosEmpleados = async (filtros) => {
  const db = Database.getInstance();

  const registros = await obtenerCreditosPorEmpleado(db, filtros);

  const empleados = registros.map(construirCreditosEmpleado);

  return {
    fechaCorte: filtros.fechaCorte,

    departamentoId: filtros.departamentoId ?? null,

    estadoBateria: filtros.estadoBateria ?? null,

    totalEmpleados: empleados.length,

    empleados,
  };
};

export const getMetricasPlantilla = async (filtros) => {
  const db = Database.getInstance();

  const [resumen, departamentos, puestos, tiposPlaza] = await Promise.all([
    obtenerResumenPlantilla(db, filtros),
    obtenerPlantillaPorDepartamento(db, filtros),
    obtenerPlantillaPorPuesto(db, filtros),
    obtenerPlantillaPorTipo(db, filtros),
  ]);

  return {
    departamentoId: filtros.departamentoId ?? null,

    resumen: construirResumenPlantilla(resumen),

    departamentos: departamentos.map(construirResumenPlantilla),

    puestos: puestos.map(construirResumenPlantilla),

    tiposPlaza: tiposPlaza.map(construirResumenPlantilla),

    distribucionPlantilla: construirDistribucionPlantilla(resumen),
  };
};

export const getMetricasResumen = async (filtros) => {
  const db = Database.getInstance();

  const filtrosCapacitacion = {
    desde: filtros.desde,
    hasta: filtros.hasta,
    departamentoId: filtros.departamentoId,
  };

  const filtrosCreditos = {
    fechaCorte: filtros.hasta,
    departamentoId: filtros.departamentoId,
  };

  const filtrosPlantilla = {
    departamentoId: filtros.departamentoId,
  };

  const [
    resumenCapacitacion,
    resumenCreditos,
    resumenPlantilla,
    evolucionMensual,
    capacitacionDepartamentos,
    creditosDepartamentos,
    plantillaDepartamentos,
    resumenProgramacion,
    programacionDepartamentos,
  ] = await Promise.all([
    obtenerResumenCapacitacion(db, filtrosCapacitacion),

    obtenerResumenCreditos(db, filtrosCreditos),

    obtenerResumenPlantilla(db, filtrosPlantilla),

    obtenerEvolucionMensual(db, filtrosCapacitacion),

    obtenerCapacitacionPorDepartamento(db, filtrosCapacitacion),

    obtenerCreditosPorDepartamento(db, filtrosCreditos),

    obtenerPlantillaPorDepartamento(db, filtrosPlantilla),

    obtenerResumenProgramacion(db, filtrosCapacitacion),

    obtenerProgramacionPorDepartamento(db, filtrosCapacitacion),
  ]);

  const programacion = construirResumenProgramacion(resumenProgramacion);

  const capacitacion = construirResumenCapacitacion(resumenCapacitacion);

  const creditos = construirResumenCreditos(resumenCreditos);

  const plantilla = construirResumenPlantilla(resumenPlantilla);

  const departamentos = construirResumenDepartamentos({
    capacitacion: capacitacionDepartamentos.map(construirResumenCapacitacion),

    creditos: creditosDepartamentos.map(construirResumenCreditos),

    plantilla: plantillaDepartamentos.map(construirResumenPlantilla),

    programacion: programacionDepartamentos.map(construirResumenProgramacion),
  });

  return {
    periodo: {
      desde: filtros.desde,
      hasta: filtros.hasta,
    },

    fechaCorteCreditos: filtros.hasta,

    fechaConsulta: new Date().toISOString(),

    departamentoId: filtros.departamentoId ?? null,

    resumen: {
      capacitacion,
      creditos,
      plantilla,
      programacion,
    },

    evolucionMensual: construirEvolucionMensual(
      evolucionMensual,
      capacitacion.totalTrabajadores,
    ),

    distribuciones: {
      programacion: [
        {
          tipo: "D",
          horas: capacitacion.horasDentroPrograma,
          porcentaje: capacitacion.porcentajeDentroPrograma,
        },
        {
          tipo: "F",
          horas: capacitacion.horasFueraPrograma,
          porcentaje: capacitacion.porcentajeFueraPrograma,
        },
      ],

      baterias: construirDistribucionBaterias(resumenCreditos),

      plantilla: construirDistribucionPlantilla(resumenPlantilla),
      
      estadosProgramacion:
        construirDistribucionProgramacion(resumenProgramacion),
    },

    departamentos,
  };
};

const getMetricasProgramacion = async (db, filtros) => {
  const [resumen, departamentos, evolucionMensual] = await Promise.all([
    obtenerResumenProgramacion(db, filtros),

    obtenerProgramacionPorDepartamento(db, filtros),

    obtenerEvolucionProgramacionMensual(db, filtros),
  ]);

  return {
    resumen: construirResumenProgramacion(resumen),

    departamentos: departamentos.map(construirResumenProgramacion),

    evolucionMensual: construirEvolucionProgramacion(
      evolucionMensual,
      resumen.totalTrabajadores,
    ),

    distribucionEstados: construirDistribucionProgramacion(resumen),
  };
};
