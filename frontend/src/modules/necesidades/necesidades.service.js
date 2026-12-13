// src/services/auth.service.js
import { api } from "./../../services/api.js";
import { createNecesidadSchema } from "./dtos/create.necesidad.dto.js";
import { createAporteNecesidadSchema } from "./dtos/createAporteNecesidad.schema.js";
import { transicionNecesidadSchema } from "./dtos/necesidades.schema.js";
export const getNecesidades = async () => {
  try {
    const response = await api.get("/necesidades");
    return response.data; // Devuelve el JSON de tu backend
  } catch (error) {
    if (error.response) {
      throw new Error(
        error.response.data.message || "Error al obtener necesidades",
      );
    }
    throw new Error("Error de conexión al servidor");
  }
};

export const getNecesidadById = async (necesidadId) => {
  try {
    const response = await api.get(`/necesidades/${necesidadId}`);
    return response.data; // Devuelve el JSON de tu backend
  } catch (error) {
    if (error.response) {
      throw new Error(
        error.response.data.message || "Error al obtener necesidades",
      );
    }
    throw new Error("Error de conexión al servidor");
  }
};

export const transicionarNecesidad = async (necesidadId, data) => {
  const result = transicionNecesidadSchema.safeParse(data);

  if (!result.success) {
    throw result.error;
  }

  try {
    const response = await api.patch(
      `/necesidades/${necesidadId}/transicion`,
      result.data,
    );

    return response.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.message || "No fue posible procesar la solicitud",
    );
  }
};

export const crearNecesidad = async (data) => {
  const resultData = createNecesidadSchema.safeParse(data);

  if (!resultData.success) {
    throw resultData.error;
  }

  try {
    const response = await api.post("/necesidades", resultData.data);

    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(
        error.response.data?.message ||
          "Error al solicitar necesidad, intenta de nuevo más tarde",
      );
    }

    throw new Error("Error de conexión al servidor");
  }
};

export const createAporteNecesidad = async (necesidadId, data) => {
  const resultData = createAporteNecesidadSchema.safeParse(data);

  if (!resultData.success) {
    throw resultData.error;
  }

  try {
    const response = await api.post(
      `/necesidades/${necesidadId}/aportes`,
      resultData.data,
    );

    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(
        error.response.data?.message ||
          "Error al generar aportación necesidad, intenta de nuevo más tarde",
      );
    }

    throw new Error("Error de conexión al servidor");
  }
};

export const updateAporteNecesidad = async (
  necesidadId,
  aporteId,
  data,
) => {
  const result = createAporteNecesidadSchema.safeParse(data);

  if (!result.success) {
    throw result.error;
  }

  try {
    const response = await api.put(
      `/necesidades/${necesidadId}/aportes/${aporteId}`,
      result.data,
    );

    return response.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.message ||
        "No fue posible actualizar la aportación",
    );
  }
};

export const getAportesNecesidad = async (necesidadId) => {
  try {
    const response = await api.get(
      `/necesidades/${necesidadId}/aportes`,
    );

    return response.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.message ||
        "No fue posible consultar las aportaciones",
    );
  }
};