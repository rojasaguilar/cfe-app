// src/services/auth.service.js
import { createAporteSchema } from "../aportes/createAporte.dto.js";
import { api } from "./../../services/api.js";
import { AppError } from "./../../utils/AppError.js";
import { createPlanSchema } from "./dtos/createPlan.dto.js";
import { rechazarAporteSchema } from "./dtos/rechazarAporte.dto.js";
// import { updateEmpleadoSchema } from "../dtos/update.empleado.dto.js";
// import { createEmpleadoSchema } from "./../dtos/create.empleado.dto.js";

export const getPlanes = async () => {
  try {
    const response = await api.get("/planes");
    return response.data; // Devuelve el JSON de tu backend
  } catch (error) {
    if (error.response) {
      throw new AppError(
        "plan_servuce.js",
        error.response.data.message ||
          "Error al obtenere planes de capacitacion",
        error.response.data.statusCode,
      );
    }
    throw new Error("Error de conexión al servidor");
  }
};

export const createPlan = async (data) => {
  const resultData = createPlanSchema.safeParse(data);

  if (!resultData.success) {
    throw resultData.error;
  }

  try {
    const response = await api.post("/planes", resultData.data);

    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(
        error.response.data?.message ||
          "Error de servidor, intenta de nuevo más tarde",
      );
    }

    throw new Error("Error de conexión al servidor");
  }
};

const consultarPlan = async (endpoint) => {
  try {
    const response = await api.get(endpoint);

    return response.data;
  } catch (error) {
    console.log(error);
    throw new Error(
      error.response?.data?.message ||
        "No fue posible consultar la información del plan",
    );
  }
};

export const getPlanById = async (planId) => {
  return consultarPlan(`/planes/${planId}`);
};

export const getOfertasByPlanId = async (planId) => {
  return consultarPlan(`/planes/${planId}/ofertas`);
};

export const getAportesByPlanId = async (planId) => {
  return consultarPlan(`/planes/${planId}/aportes`);
};

//aportes
export const createAporte = async (planId, data) => {
  const resultData = createAporteSchema.safeParse(data);

  if (!resultData.success) {
    throw resultData.error;
  }

  try {
    const response = await api.post(
      `/planes/${planId}/aportes`,
      resultData.data,
    );

    return response.data;
  } catch (error) {
    console.log(error);
    throw new Error(
      error.response?.data?.message || "No fue posible generar la aportación",
    );
  }
};

export const getAporte = async (planId, aporteId) => {
  return consultarPlan(`/planes/${planId}/aportes/${aporteId}`);
};

export const aprobarAporte = async (planId, aporteId) => {
  try {
    const response = await api.patch(
      `/planes/${planId}/aportes/${aporteId}/aprobar`,
    );

    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(
        error.response.data?.message ||
          "Error de servidor, intenta de nuevo más tarde",
      );
    }

    throw new Error("Error de conexión al servidor");
  }
};

export const rechazarAporte = async (planId, aporteId, data) => {
  const resultData = rechazarAporteSchema.safeParse(data);

  if (!resultData.success) {
    throw resultData.error;
  }

  try {
    const response = await api.patch(
      `/planes/${planId}/aportes/${aporteId}/rechazar`,
      resultData.data,
    );

    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(
        error.response.data?.message ||
          "Error de servidor, intenta de nuevo más tarde",
      );
    }

    throw new Error("Error de conexión al servidor");
  }
};

export const updateAporte = async (planId, aporteId, data) => {
  const resultData = createAporteSchema.safeParse(data);

  if (!resultData.success) {
    throw resultData.error;
  }

  try {
    const response = await api.patch(
      `/planes/${planId}/aportes/${aporteId}`,
      resultData.data,
    );

    return response.data;
  } catch (error) {
    console.log(error);
    throw new Error(
      error.response?.data?.message || "No fue posible generar la aportación",
    );
  }
};
