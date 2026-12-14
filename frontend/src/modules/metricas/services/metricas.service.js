import { api } from "./../../../services/api.js";

const limpiarParametros = (filtros = {}) =>
  Object.fromEntries(
    Object.entries(filtros).filter(
      ([, value]) => value !== undefined && value !== null && value !== "",
    ),
  );

const consultarMetricas = async (endpoint, filtros, signal) => {
  const response = await api.get(`/metricas${endpoint}`, {
    params: limpiarParametros(filtros),
    signal,
  });

  return response.data.data;
};

export const getMetricasResumenService = (filtros, signal) =>
  consultarMetricas("/resumen", filtros, signal);

export const getMetricasCapacitacionService = (filtros, signal) =>
  consultarMetricas("/capacitacion", filtros, signal);

export const getMetricasCreditosService = (filtros, signal) =>
  consultarMetricas("/creditos", filtros, signal);

export const getMetricasCreditosEmpleadosService = (filtros, signal) =>
  consultarMetricas("/creditos/empleados", filtros, signal);

export const getMetricasPlantillaService = (filtros, signal) =>
  consultarMetricas("/plantilla", filtros, signal);
