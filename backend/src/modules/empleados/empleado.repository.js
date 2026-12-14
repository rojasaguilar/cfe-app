import { Database } from "../../config/Database.js";

export const obtenerEmpleadosPorIds = async (empleadosIds, client) => {
  const db = Database.getInstance();

  const result = await db.query(
    `SELECT
        empleadoId,
        rpe,
        nombres,
        apellidos,
        activo
     FROM empleado
     WHERE empleadoId = ANY($1::UUID[])
     ORDER BY empleadoId
     FOR SHARE`,
    [empleadosIds],
    client,
  );

  return result.rows;
};

export const obtenerEmpleadosPorRPE = async (rpes, client) => {
  const db = Database.getInstance();

  const result = await db.query(
    `SELECT
        e.empleadoId,
        e.rpe,
        e.nombres,
        e.apellidos,
        e.activo,
        d.nombre AS departamento,
        pu.nombrePuesto AS puesto
     FROM empleado e
     LEFT JOIN plaza p ON p.plazaId = e.plazaId
     LEFT JOIN departamento d ON d.departamentoId = p.departamentoId
     LEFT JOIN puesto pu ON pu.puestoId = p.puestoId
     WHERE e.rpe = ANY($1::VARCHAR[])`,
    [rpes],
    client,
  );

  return result.rows;
};
