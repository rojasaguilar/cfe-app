import { Database } from "../../config/Database.js";
import { AppError } from "../../utils/error.js";

// --- CREAR (Create) ---
export const createDepa = async (depaData) => {
  const { nombre, responsableId = null, noPlaza } = depaData;

  const db = Database.getInstance();

  return db.transaction(async (client) => {
    // 1. Crear departamento
    const resultDepa = await db.query(
      `INSERT INTO departamento (nombre)
       VALUES ($1)
       ON CONFLICT (nombre) DO NOTHING
       RETURNING *`,
      [nombre],
      client,
    );

    if (resultDepa.rowCount === 0) {
      throw new AppError(
        "depa_service",
        "No puede haber dos departamentos con el mismo nombre",
        409,
      );
    }

    const departamento = resultDepa.rows[0];

    // 2. Obtener o crear el puesto de jefe de departamento
    const resultPuesto = await db.query(
      `INSERT INTO puesto (nombrePuesto)
       VALUES ($1)
       ON CONFLICT (nombrePuesto) DO NOTHING
       RETURNING puestoid`,
      ["JEFE DE DEPARTAMENTO"],
      client,
    );

    let puestoId = resultPuesto.rows[0]?.puestoid;

    if (!puestoId) {
      const result = await db.query(
        `SELECT puestoid
         FROM puesto
         WHERE nombrePuesto = $1`,
        ["JEFE DE DEPARTAMENTO"],
        client,
      );

      puestoId = result.rows[0].puestoid;
    }

    // 3. Crear plaza de jefe de departamento
    const resultPlaza = await db.query(
      `INSERT INTO plaza (
          noPlaza,
          puestoId,
          departamentoId,
          tipoPlaza
       )
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [
        noPlaza,
        puestoId,
        departamento.departamentoid,
        "PERMANENTE CONFIANZA",
      ],
      client,
    );

    const plaza = resultPlaza.rows[0];

    // 4. Asignar responsable únicamente si fue proporcionado
    let responsable = null;

    if (responsableId) {
      const resultEmpleado = await db.query(
        `UPDATE empleado
         SET plazaId = $1
         WHERE empleadoId = $2
           AND plazaId IS NULL
         RETURNING empleadoId, nombres, apellidos, rpe, rtt`,
        [plaza.plazaid, responsableId],
        client,
      );

      if (resultEmpleado.rowCount === 0) {
        const empleadoExists = await db.query(
          `SELECT empleadoId
           FROM empleado
           WHERE empleadoId = $1`,
          [responsableId],
          client,
        );

        if (empleadoExists.rowCount === 0) {
          throw new AppError(
            "depa_service",
            "Empleado no encontrado",
            404,
          );
        }

        throw new AppError(
          "depa_service",
          "El empleado ya tiene una plaza asignada. Desvincúlalo de su plaza actual para continuar",
          409,
        );
      }

      const empleado = resultEmpleado.rows[0];

      responsable = {
        empleadoid: empleado.empleadoid,
        nombreCompleto: `${empleado.nombres} ${empleado.apellidos}`,
        rpe: empleado.rpe,
        rtt: empleado.rtt,
      };
    }

    // 5. Retornar departamento independientemente del responsable
    return {
      ...departamento,
      plaza,
      responsable,
    };
  });
};

// --- LEER UNO (Read) ---
export const getDepa = async (departamentoId) => {
  if (!departamentoId)
    throw new AppError(
      "depa_service",
      "El identificador del departamento es obligatorio",
      400,
    );

  const db = Database.getInstance();

  const depa = await db.query(
    `SELECT
        d.departamentoid,
        d.nombre,
        d.activo,

        CASE
          WHEN e.empleadoid IS NOT NULL THEN
            jsonb_build_object(
              'empleadoid', e.empleadoid,
              'nombres', e.nombres,
              'apellidos', e.apellidos,
              'rpe', e.rpe,
              'rtt', e.rtt
            )
          ELSE NULL
        END AS responsable

      FROM departamento d

      LEFT JOIN LATERAL (
        SELECT
          emp.empleadoid,
          emp.nombres,
          emp.apellidos,
          emp.rpe,
          emp.rtt

        FROM plaza p

        INNER JOIN puesto pu
          ON pu.puestoid = p.puestoid

        INNER JOIN empleado emp
          ON emp.plazaid = p.plazaid

        WHERE p.departamentoid = d.departamentoid
          AND pu.nombrepuesto = 'JEFE DE DEPARTAMENTO'
          AND p.activo IS TRUE
          AND pu.activo IS TRUE
          AND emp.activo IS TRUE

      ) e ON TRUE

      WHERE d.departamentoid = $1`,
    [departamentoId],
  );

  if (depa.rowCount === 0)
    throw new AppError(
      "depa_service",
      "El departamento no existe",
      404,
    );

  if (depa.rowCount > 1)
    throw new AppError(
      "depa_service",
      "El departamento tiene múltiples responsables asignados",
      409,
    );

  return depa.rows[0];
};

export const getAllDepas = async (params = {}) => {
  const db = Database.getInstance();

  let baseQuery = "SELECT * FROM departamento";
  const conditions = [];
  const values = [];
  let paramCounter = 1; // Contador para $1, $2, $3...

  const camposPermitidos = ["nombre", "departamentoId", "activo"];

  // 3. Construcción dinámica de filtros
  for (const [key, value] of Object.entries(params)) {
    if (camposPermitidos.includes(key)) {
      // Si el campo es 'nombre', podríamos querer una búsqueda parcial (ILIKE) en vez de coincidencia exacta
      if (key === "nombre") {
        conditions.push(`${key} ILIKE $${paramCounter}`);
        values.push(`%${value}%`); // % permite buscar partes de la palabra
      } else {
        conditions.push(`${key} = $${paramCounter}`);
        values.push(value);
      }
      paramCounter++;
    }
  }

  if (conditions.length > 0) {
    baseQuery += " WHERE " + conditions.join(" AND ");
  }

  baseQuery += " ORDER BY nombre ASC";

  // 5. Ejecutar la consulta pasando el arreglo de valores de forma segura
  const depas = await db.query(baseQuery, values);

  return depas.rows;
};

// --- ACTUALIZAR (Update) ---
export const updateDepa = async (departamentoId, depaData) => {
  const { nombre, activo } = depaData;

  if (!departamentoId) {
    throw new AppError(
      "Por favor, proporciona el ID del departamento a actualizar.",
      400,
    );
  }

  if (nombre === undefined && activo === undefined) {
    throw new AppError(
      "Proporciona al menos un dato (nombre o activo) para actualizar.",
      400,
    );
  }

  const db = Database.getInstance();

  // 1. Verificar si el departamento existe
  const depa = await db.query(
    "SELECT * FROM departamento WHERE departamentoId = $1",
    [departamentoId],
  );

  if (depa.rowCount === 0) {
    throw new AppError(
      "El departamento que intentas actualizar no existe.",
      404,
    );
  }

  // 2. Preparar los datos dinámicamente usando coalescencia
  // Si no se envía un campo, se mantiene el que ya estaba en la BD
  const nuevoNombre = nombre
    ? nombre.toLowerCase().trim()
    : depa.rows[0].nombre;
  const nuevoActivo = activo !== undefined ? activo : depa.rows[0].activo;

  // 3. Verificar que el nuevo nombre no colisione con otro departamento
  if (nombre && nuevoNombre !== depa.rows[0].nombre) {
    const nameExists = await db.query(
      "SELECT departamentoId FROM departamento WHERE nombre = $1",
      [nuevoNombre],
    );
    if (nameExists.rowCount > 0) {
      throw new AppError("Ya existe otro departamento con ese nombre.", 400);
    }
  }

  // 4. Actualizar
  const updatedDepa = await db.query(
    `UPDATE departamento 
     SET nombre = $1, activo = $2
     WHERE departamentoId = $3 
     RETURNING *`,
    [nuevoNombre, nuevoActivo, departamentoId],
  );

  return updatedDepa.rows[0];
};

// --- ELIMINAR LÓGICAMENTE (Soft Delete) ---
export const deleteDepa = async (departamentoId) => {
  if (!departamentoId) {
    throw new AppError(
      "Por favor, proporciona el ID del departamento a eliminar.",
      400,
    );
  }

  const db = Database.getInstance();

  const plazasActivasCheck = await db.query(
    `SELECT plazaId 
     FROM plaza 
     WHERE departamentoId = $1 AND activo = true 
     LIMIT 1`,
    [departamentoId],
  );

  if (plazasActivasCheck.rowCount > 0) {
    throw new AppError(
      "departamento_service",
      "No se puede desactivar este departamento porque actualmente hay plazas activas. Haz los cambios pertientes para poder desactivar",
      409,
    );
  }

  // Actualizamos el campo 'activo' a false en lugar de hacer un DELETE FROM
  const deletedDepa = await db.query(
    `UPDATE departamento 
     SET activo = false 
     WHERE departamentoId = $1 
     RETURNING *`,
    [departamentoId],
  );

  if (deletedDepa.rowCount === 0) {
    throw new AppError("El departamento no existe o ya fue eliminado.", 404);
  }

  return deletedDepa.rows[0];
};

export const getOrganigrama = async (departamentoId) => {
  const db = Database.getInstance();

  const organigrama = await db.query(
    `
   SELECT 
  pl.noPlaza AS noPlaza,
  pl.activo, 
  pl.plazaId,
  pl.plazaPadreId,
  pu.nombrePuesto AS nombrePuesto,
  pu.puestoId,
  e.empleadoId,
  e.rpe AS rpe,
  e.rtt as rtt,
  e.nombres AS empleado_nombres
FROM plaza pl
INNER JOIN puesto pu ON pl.puestoId = pu.puestoId
LEFT JOIN empleado e ON pl.plazaId = e.plazaId AND e.activo = true
WHERE pl.departamentoId = $1
    `,
    [departamentoId],
  );

  return organigrama.rows;
};

export const validarEmpleadosDepartamento = async (
  empleadosIds,
  departamentoId,
  client,
) => {
  const db = Database.getInstance();

  const result = await db.query(
    `SELECT
       e.empleadoId,
       e.nombres,
       e.apellidos,
       e.rpe,
       e.rtt,
       pu.nombrePuesto AS puesto
     FROM empleado e
     INNER JOIN plaza p
       ON p.plazaId = e.plazaId
     INNER JOIN puesto pu
       ON pu.puestoId = p.puestoId
     WHERE e.empleadoId = ANY($1::UUID[])
       AND p.departamentoId = $2
       AND e.activo IS TRUE
       AND p.activo IS TRUE
       AND pu.activo IS TRUE
     FOR SHARE OF e, p, pu`,
    [empleadosIds, departamentoId],
    client,
  );

  if (result.rowCount !== empleadosIds.length) {
    throw new AppError(
      "necesidad_service",
      "Uno o más empleados no existen, están inactivos o no pertenecen a tu departamento",
      422,
    );
  }

  return result.rows;
};
