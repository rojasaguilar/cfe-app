import { api } from "../../services/api.js";
import { createPlazaSchema } from "./dtos/createPlaza.dto.js";

export const createPlaza = async (data) => {
  const resultData = createPlazaSchema.safeParse(data);

  if (!resultData.success) {
    throw resultData.error;
  }

  try {
    const response = await api.post("/plazas", resultData.data);
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data.message || "Error al crear plaza");
    }
    throw new Error("Error de conexión al servidor");
  }
};

export const updatePlaza = async (plazaid, data) => {
  try {
    const response = await api.patch(`/plazas/${plazaid}`, data);
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data.message || "Error al iniciar sesión");
    }
    throw new Error("Error de conexión al servidor");
  }
};

export const deactivatePlaza = async (plazaid) => {
  try {
    const response = await api.delete(`/plazas/${plazaid}`);
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data.message || "Error al iniciar sesión");
    }
    throw new Error("Error de conexión al servidor");
  }
};
