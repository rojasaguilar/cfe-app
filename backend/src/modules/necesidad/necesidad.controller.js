import catchAsync from "../../utils/catchAsync.js";
import { AppError } from "../../utils/error.js";
import * as necesidadService from "./necesidad.service.js";

// --- CREAR ---
export const createNecesidad = catchAsync(async (req, res, next) => {
  const data = req.body;
  // console.log(req.user);

  const { empleadoid } = req.user;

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

// --- OBTENER UNO ---
export const getNecesidad = catchAsync(async (req, res, next) => {
  const { necesidadId } = req.params;

  const necesidad = await necesidadService.getNecesidadById(necesidadId);

  res.status(200).json({
    success: true,
    data: necesidad,
  });
});

// --- OBTENER TODOS ---
export const getNecesidades = catchAsync(async (req, res, next) => {
  const params = req.query;

  const necesidades = await necesidadService.getNecesidades(params);

  res.status(200).json({
    success: true,
    results: necesidades.length,
    data: necesidades,
  });
});

// --- ACTUALIZAR ---
export const updatePlaza = catchAsync(async (req, res, next) => {
  const { plazaId } = req.params;

  const {
    noplaza = null,
    puestoid = null,
    plazapadreid = null,
    activo = null,
  } = req.body ?? {};

  console.log(req.body);

  const updatedPlaza = await necesidadService.updatePlaza(plazaId, {
    noplaza,
    puestoid,
    plazapadreid,
    activo,
  });

  res.status(200).json({
    success: true,
    data: updatedPlaza,
  });
});

// --- ELIMINAR (Soft Delete) ---
export const deletePlaza = catchAsync(async (req, res, next) => {
  const { plazaId } = req.params;

  // El servicio se encarga de cambiar el estatus 'activo' a false
  await necesidadService.deletePlaza(plazaId);

  res.status(200).json({
    success: true,
    message: "Plaza desactivado correctamente",
    data: null,
  });
});
