import { obtenerUbicaciones } from "../repositories/inscripcion.repository.js";
import { UbicacionesPredeterminadas } from "../constants/inscripcion.constants.js";

export const getUbicaciones = async () => {
  const ubicaciones = await obtenerUbicaciones();

  return [...new Set([...UbicacionesPredeterminadas, ...ubicaciones])].sort(
    (a, b) => a.localeCompare(b, "es"),
  );
};
