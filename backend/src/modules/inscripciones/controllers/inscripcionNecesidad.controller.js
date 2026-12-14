import {
  getNecesidadesInscripcion,
  getNecesidadInscripcionById,
  analizarInscripcionesNecesidad,
  confirmarInscripcionesNecesidad,
} from "../services/inscripcionNecesidad.service.js";

import catchAsync from "./../../../utils/catchAsync.js";

export const getNecesidadesInscripcionController = catchAsync(
  async (req, res, next) => {
    const resultado = await getNecesidadesInscripcion();

    return res.status(200).json({
      success: true,
      message: "Necesidades de capacitación obtenidas correctamente",
      data: resultado,
    });
  },
);

export const getNecesidadInscripcionByIdController = catchAsync(
  async (req, res, next) => {
    const { necesidadId } = req.params;

    const resultado = await getNecesidadInscripcionById(necesidadId);

    return res.status(200).json({
      success: true,
      message: "Detalle de inscripción obtenido correctamente",
      data: resultado,
    });
  },
);

export const analizarInscripcionesNecesidadController = catchAsync(
  async (req, res, next) => {
    const { necesidadId } = req.params;

    const resultado = await analizarInscripcionesNecesidad(
      necesidadId,
      req.body,
    );

    return res.status(200).json({
      success: true,
      message: "Análisis de inscripciones completado correctamente",
      data: resultado,
    });
  },
);

export const confirmarInscripcionesNecesidadController = catchAsync(
  async (req, res, next) => {
    const { necesidadId } = req.params;

    const resultado = await confirmarInscripcionesNecesidad(
      necesidadId,
      req.body,
    );

    return res.status(201).json({
      success: true,
      message: "Inscripciones registradas correctamente",
      data: resultado,
    });
  },
);
