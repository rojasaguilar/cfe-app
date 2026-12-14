import { api } from "./../../../services/api.js";

export const analizarInscripcionesPlanService = async (data) => {
  const response = await api.post("/inscripciones/plan/analizar", data);

  return response.data.data;
};

export const confirmarInscripcionesPlanService = async (data) => {
  const response = await api.post("/inscripciones/plan/confirmar", data);

  return response.data.data;
};

export const getNecesidadesInscripcionService = async () => {
  const response = await api.get("/inscripciones/necesidades");

  return response.data.data;
};

export const getNecesidadInscripcionByIdService = async (necesidadId) => {
  const response = await api.get(`/inscripciones/necesidades/${necesidadId}`);

  return response.data.data;
};

export const analizarInscripcionesNecesidadService = async (
  necesidadId,
  data,
) => {
  const response = await api.post(
    `/inscripciones/necesidades/${necesidadId}/analizar`,
    data,
  );

  return response.data.data;
};

export const confirmarInscripcionesNecesidadService = async (
  necesidadId,
  data,
) => {
  const response = await api.post(
    `/inscripciones/necesidades/${necesidadId}/confirmar`,
    data,
  );

  return response.data.data;
};

export const getUbicacionesService = async () => {
  const response = await api.get("/inscripciones/ubicaciones");

  return response.data.data;
};
