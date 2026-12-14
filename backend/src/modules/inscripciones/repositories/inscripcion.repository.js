import { Database } from "../../../config/Database.js";

export const obtenerUbicaciones = async (client) => {
  const db = Database.getInstance();

  const result = await db.query(
    `SELECT DISTINCT UPPER(TRIM(ubicacion)) AS ubicacion
     FROM (
       SELECT ubicacion FROM kardex

       UNION ALL

       SELECT ubicacion FROM oferta_planCapacitacion
     ) AS ubicaciones
     WHERE NULLIF(TRIM(ubicacion), '') IS NOT NULL
     ORDER BY ubicacion`,
    [],
    client,
  );

  return result.rows.map((row) => row.ubicacion);
};
