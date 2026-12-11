import catchAsync from "../../utils/catchAsync.js";
import { AppError } from "../../utils/error.js";
import * as planService from "./plan.service.js";

// --- CREAR ---
export const createPlan = catchAsync(async (req, res, next) => {
  const data = req.body;

  const newPlan = await planService.createPlan(data);

  if (!newPlan) {
    throw new AppError(
      "plan_controller",
      "Error al crear puesto. Intenta más tarde",
      500,
    );
  }

  res.status(201).json({
    success: true,
    data: newPlan,
  });
});

// --- OBTENER UNO ---
export const getPlanById = catchAsync(async (req, res, next) => {
  const { planId } = req.params;

  const plan = await planService.getPlanById(planId);

  res.status(200).json({
    success: true,
    data: plan,
  });
});

export const getOfertasByPlanId = catchAsync(async (req, res, next) => {
  const { planId } = req.params;

  const ofertas = await planService.getOfertasByPlanId(planId);

  res.status(200).json({
    success: true,
    data: ofertas,
  });
});

export const getAportesByPlanId = catchAsync(async (req, res, next) => {
  const { planId } = req.params;
  const loggedUser = req.user;

  const aportes = await planService.getAportesByPlanId(planId, loggedUser);

  res.status(200).json({
    success: true,
    data: aportes,
  });
});

export const createAporte = catchAsync(async (req, res, next) => {
  const { planId } = req.params;
  const data = req.body;
  const { empleadoid } = req.user;

  const aporte = await planService.createAporte(planId, empleadoid, data);

  res.status(200).json({
    success: true,
    data: aporte,
  });
});

// --- OBTENER TODOS ---
export const getAllPlanes = catchAsync(async (req, res, next) => {
  const params = req.query;

  const planes = await planService.getAllPlanes(params);

  res.status(200).json({
    success: true,
    results: planes.length,
    data: planes,
  });
});

export const getAporte = catchAsync(async (req, res, next) => {
  const { planId, aporteId } = req.params;
  const { user } = req;

  const aporteDetalle = await planService.getAporte(planId, aporteId, user);

  res.status(200).json({
    success: true,
    data: aporteDetalle,
  });
});

export const aprobarAporte = catchAsync(async (req, res, next) => {
  const { planId, aporteId } = req.params;
  // const { user } = req;

  const aporteAprobado = await planService.aprobarAporte(planId, aporteId);

  res.status(200).json({
    success: true,
    data: aporteAprobado,
  });
});

export const rechazarAporte = catchAsync(async (req, res, next) => {
  const { planId, aporteId } = req.params;

  const aporte = await planService.rechazarAporte(planId, aporteId, req.body);

  res.status(200).json({
    status: "success",
    message: "Aportación rechazada correctamente",
    data: aporte,
  });
});

export const updateAporte = catchAsync(async (req, res, next) => {
  const { planId, aporteId } = req.params;
  const user = req.user;

  const aporte = await planService.updateAporte(planId, aporteId, req.body, user);

  res.status(200).json({
    status: "success",
    message: "Aportación rechazada correctamente",
    data: aporte,
  });
});
