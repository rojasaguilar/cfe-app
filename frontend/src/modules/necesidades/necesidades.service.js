// src/services/auth.service.js
import { api } from "./../../services/api.js";
import { AppError } from "./../../utils/AppError.js";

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

