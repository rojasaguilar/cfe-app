import catchAsync from "../../../utils/catchAsync.js";
import * as inscripcionPlanService from "../services/inscripcionPlan.service.js";

import { getUbicaciones } from "../services/inscripcion.service.js";

export const analizarInscripcionesPlan = catchAsync(async (req, res) => {
  const resultado = await inscripcionPlanService.analizarInscripcionesPlan(
    req.body,
  );

  console.log(resultado);

  return res.status(200).json({
    success: true,
    message: "Análisis de inscripciones completado",
    data: resultado,
  });
});

export const confirmarInscripcionesPlan = catchAsync(async (req, res) => {
  const resultado = await inscripcionPlanService.confirmarInscripcionesPlan(
    req.body,
  );

  return res.status(201).json({
    success: true,
    message: "Inscripciones registradas correctamente",
    data: resultado,
  });
});

export const getUbicacionesController = catchAsync(async (req, res, next) => {
  const ubicaciones = await getUbicaciones();

  res.status(200).json({
    success: true,
    message: "Ubicaciones obtenidas correctamente",
    data: ubicaciones,
  });
});
