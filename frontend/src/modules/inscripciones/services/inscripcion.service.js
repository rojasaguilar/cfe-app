import {api} from "./../../../services/api.js";

export const analizarInscripcionesPlanService = async (data) => {
  const response = await api.post("/inscripciones/plan/analizar", data);

  return response.data.data;
};

export const confirmarInscripcionesPlanService = async (data) => {
  const response = await api.post("/inscripciones/plan/confirmar", data);

  return response.data.data;
};
