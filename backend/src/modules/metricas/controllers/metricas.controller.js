import {
  getMetricasResumen,
  getMetricasCapacitacion,
  getMetricasCreditos,
  getMetricasCreditosEmpleados,
  getMetricasPlantilla,
} from "../services/metricas.service.js";

import catchAsync from "../../../utils/catchAsync.js";

export const getMetricasResumenController = catchAsync(
  async (req, res, next) => {
    const data = await getMetricasResumen(req.validatedQuery);

    return res.status(200).json({
      success: true,
      message: "Resumen de métricas obtenido correctamente",
      data,
    });
  },
);

export const getMetricasCapacitacionController = catchAsync(
  async (req, res, next) => {
    const data = await getMetricasCapacitacion(req.validatedQuery);

    return res.status(200).json({
      success: true,
      message: "Métricas de capacitación obtenidas correctamente",
      data,
    });
  },
);

export const getMetricasCreditosController = catchAsync(
  async (req, res, next) => {
    const data = await getMetricasCreditos(req.validatedQuery);

    return res.status(200).json({
      success: true,
      message: "Métricas de créditos obtenidas correctamente",
      data,
    });
  },
);

export const getMetricasCreditosEmpleadosController = catchAsync(
  async (req, res, next) => {
    const data = await getMetricasCreditosEmpleados(req.validatedQuery);

    return res.status(200).json({
      success: true,
      message: "Créditos por trabajador obtenidos correctamente",
      data,
    });
  },
);

export const getMetricasPlantillaController = catchAsync(
  async (req, res, next) => {
    const data = await getMetricasPlantilla(req.validatedQuery);

    return res.status(200).json({
      success: true,
      message: "Métricas de plantilla obtenidas correctamente",
      data,
    });
  },
);
