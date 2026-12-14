import { Database } from "../../config/Database.js";

export const obtenerCursosPorIds = async (cursosIds, client) => {
  const db = Database.getInstance();

  const result = await db.query(
    `SELECT
        cursoId,
        codigoCurso,
        nombre AS nombreCurso,
        activo
     FROM curso
     WHERE cursoId = ANY($1::UUID[])
     ORDER BY cursoId
     FOR SHARE`,
    [cursosIds],
    client,
  );

  return result.rows;
};
