// src/services/auth.service.js
import { api } from "./../../services/api.js";
import { AppError } from "./../../utils/AppError.js";
import { createNecesidadSchema } from "./dtos/create.necesidad.dto.js";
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
