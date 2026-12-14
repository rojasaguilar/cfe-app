import { Database } from "../../config/Database.js";

export const obtenerOfertasPorIds = async (planId, ofertasIds, client) => {
  const db = Database.getInstance();

  const result = await db.query(
    `SELECT
        ofertaId,
        planId,
        cursoId,
        consecutivo,
        ubicacion,
        fechaInicio::TEXT AS fechaInicio,
        fechaTermino::TEXT AS fechaTermino,
        modalidad,
        capacidad,
        inscritos,
        estadoOferta
     FROM oferta_planCapacitacion
     WHERE planId = $1
       AND ofertaId = ANY($2::UUID[])
     ORDER BY ofertaId
     FOR SHARE`,
    [planId, ofertasIds],
    client,
  );

  return result.rows;
};
