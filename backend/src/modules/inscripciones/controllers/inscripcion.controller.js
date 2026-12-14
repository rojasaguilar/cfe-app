import * as inscripcionPlanService from "../services/inscripcionPlan.service.js";

export const analizarInscripcionesPlan = async (req, res) => {
  const resultado = await inscripcionPlanService.analizarInscripcionesPlan(
    req.body,
  );

  console.log(resultado);

  return res.status(200).json({
    success: true,
    message: "Análisis de inscripciones completado",
    data: resultado,
  });
};

export const confirmarInscripcionesPlan = async (req, res) => {
  const resultado = await inscripcionPlanService.confirmarInscripcionesPlan(
    req.body,
  );

  return res.status(201).json({
    success: true,
    message: "Inscripciones registradas correctamente",
    data: resultado,
  });
};
