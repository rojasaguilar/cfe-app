import catchAsync from "../../utils/catchAsync.js";
import { AppError } from "../../utils/error.js";
import * as necesidadService from "./necesidad.service.js";

export const createNecesidad = catchAsync(async (req, res, next) => {
  const data = req.body;

  const { empleadoid } = req.user;

  console.log("empleado d", empleadoid);

  const newNecesidad = await necesidadService.createNecesidad(data, empleadoid);

  if (!newNecesidad) {
    throw new AppError(
      "plan_controller",
      "Error al crear puesto. Intenta más tarde",
      500,
    );
  }

  res.status(201).json({
    success: true,
    data: newNecesidad,
  });
});

export const getNecesidad = catchAsync(async (req, res, next) => {
  const { necesidadId } = req.params;
  const { user } = req;

  console.log("el user contro", user);

  const necesidad = await necesidadService.getNecesidadById(necesidadId, user);

  res.status(200).json({
    success: true,
    data: necesidad,
  });
});

export const getNecesidades = catchAsync(async (req, res, next) => {
  // const params = req.query;
  const user = req.user;

  const necesidades = await necesidadService.getNecesidades(user);

  res.status(200).json({
    success: true,
    results: necesidades.length,
    data: necesidades,
  });
});

export const transicionarNecesidad = catchAsync(async (req, res, next) => {
  const { necesidadId } = req.params;

  const necesidad = await necesidadService.transicionarNecesidad(
    necesidadId,
    req.body,
    req.user,
  );

  return res.status(200).json({
    success: true,
    message: "Necesidad actualizada correctamente",
    data: necesidad,
  });
});

export const createAporteNecesidad = catchAsync(async (req, res, next) => {
  const { necesidadId } = req.params;

  const aporte = await necesidadService.createAporteNecesidad(
    necesidadId,
    req.body,
    req.user,
  );

  return res.status(201).json({
    success: true,
    message: "Aportación registrada correctamente",
    data: aporte,
  });
});

export const updateAporteNecesidad = catchAsync(async (req, res, next) => {
  const { necesidadId, aporteId } = req.params;

  const aporte = await necesidadService.updateAporteNecesidad(
    necesidadId,
    aporteId,
    req.body,
    req.user,
  );

  return res.status(200).json({
    success: true,
    message: "Aportación actualizada correctamente",
    data: aporte,
  });
});

export const getAportesNecesidad = catchAsync(async (req, res, next) => {
  const { necesidadId } = req.params;

  const aportes = await necesidadService.getAportesNecesidad(
    necesidadId,
    req.user,
  );

  return res.status(200).json({
    success: true,
    results: aportes.length,
    data: aportes,
  });
});
