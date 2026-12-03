import { eventEmitter } from "../../events/eventEmmiter.js";
import { Database } from "../../config/Database.js";
import { AppError } from "../../utils/error.js";

import { getDepa } from "../departamentos/depa.service.js";
import { getPuesto } from "../puestos/puesto.service.js";

// --- CREAR (Create) ---
// export const createNecesidad = async (necesidadData, empleadoId) => {
//   const db = Database.getInstance();

//   console.log(necesidadData);

//   const estadoNecesidad = necesidadData.borrador ? "BORRADOR" : "PENDIENTE";
//   const estadoAporte = necesidadData.borrador ? "BORRADOR" : "ENVIADO";

//   const empleadosId = necesidadData.empleados?.map((e) => e.empleadoId) ?? [];
//   const cursosId = necesidadData.cursos?.map((c) => c.cursoId) ?? [];

//   // console.log(cursosId);
//   // console.log(empleadosId);

//   // 1. Validar que el empleado sea responsable de su departamento
//   const departamento = await db.query(
//     `SELECT d.departamentoid
//      FROM empleado e
//      INNER JOIN plaza p ON p.plazaid = e.plazaid
//      INNER JOIN departamento d ON d.departamentoid = p.departamentoid
//      WHERE d.responsableid = $1
//        group by d.departamentoid`,
//     [empleadoId],
//   );

//   // console.log(departamento.rowCount);

//   if (!departamento.rowCount === 0)
//     throw new AppError(
//       "necesidad_service",
//       "Empleado no tiene permiso para aportar necesidad",
//       403,
//     );

//   // console.log(departamento.rows);

//   const departamentoId = departamento.rows[0].departamentoid;

//   // 2. Registrar necesidad
//   const transactResult = db.transaction(async (client) => {
//     const newNecesidad = await db.query(
//       `INSERT INTO necesidad (
//         propuestaPor,
//         departamentoId,
//         tema,
//         estado,
//         aceptaAportes
//      )
//      VALUES ($1, $2, $3, $4, $5)
//      RETURNING *`,
//       [empleadoId, departamentoId, necesidadData.tema, estadoNecesidad, false],
//       client,
//     );

//     const necesidadId = newNecesidad.rows[0].necesidadid;

//     const aporteNecesidad = await db.query(
//       `INSERT INTO aporte_necesidad (necesidadid, responsableid, departamentoid, estado)
//       VALUES ($1, $2, $3, $4)`,
//       [necesidadId, empleadoId, departamentoId, estadoAporte],
//     );

//     const aporteNecesidadId = aporteNecesidad.rows[0].aporteId;

//     if (empleadosId.length > 0)
//       Promise.all(
//         empleadosId.forEach(async (e) => {
//           await db.query(
//             `INSERT INTO empleados_propuestos_necesidad (aporteid, empleadoid)
//           VALUES ($1,$2)`,
//             [aporteNecesidadId, e],
//             client,
//           );
//         }),
//       );

//     if (cursosId.length > 0)
//       Promise.all(
//         cursosId.forEach(async (e) => {
//           await db.query(
//             `INSERT INTO cursos_propuestos_necesidad (aporteid, cursoid)
//           VALUES ($1,$2)`,
//             [aporteNecesidadId, e],
//             client,
//           );
//         }),
//       );

//     return newNecesidad.rows[0];
//   });

//   // 3. Emitir evento de dominio
//   if (transactResult.rowCount > 0) {
//     eventEmitter.emit("necesidad.created", transactResult.rows[0]);
//   }
// };

export const createNecesidad = async (necesidadData, empleadoId) => {
  const db = Database.getInstance();

  const estadoNecesidad = necesidadData.borrador ? "BORRADOR" : "PENDIENTE";

  const estadoAporte = necesidadData.borrador ? "BORRADOR" : "ENVIADO";

  const empleadosId = necesidadData.empleados?.map((e) => e.empleadoId) ?? [];

  const cursosId = necesidadData.cursos?.map((c) => c.cursoId) ?? [];

  // 1. Validar autorización
  const departamento = await db.query(
    `SELECT departamentoid
     FROM departamento
     WHERE responsableid = $1`,
    [empleadoId],
  );

  if (departamento.rowCount === 0)
    throw new AppError(
      "necesidad_service",
      "Empleado no tiene permiso para aportar necesidad",
      403,
    );

  const departamentoId = departamento.rows[0].departamentoid;

  // 2. Registrar necesidad y aporte inicial
  const transactResult = await db.transaction(async (client) => {
    // 2.1 Registrar necesidad
    const newNecesidad = await db.query(
      `INSERT INTO necesidad (
        propuestaPor,
        departamentoId,
        tema,
        estado,
        aceptaAportes
      )
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *`,
      [empleadoId, departamentoId, necesidadData.tema, estadoNecesidad, false],
      client,
    );

    const necesidad = newNecesidad.rows[0];

    // 2.2 Registrar aporte inicial
    const aporteNecesidad = await db.query(
      `INSERT INTO aporte_necesidad (
        necesidadid,
        responsableid,
        departamentoid,
        estado
      )
      VALUES ($1, $2, $3, $4)
      RETURNING aporteid`,
      [necesidad.necesidadid, empleadoId, departamentoId, estadoAporte],
      client,
    );

    const aporteNecesidadId = aporteNecesidad.rows[0].aporteid;

    // 2.3 Registrar empleados propuestos
    if (empleadosId.length > 0) {
      await db.query(
        `INSERT INTO empleados_propuestos_necesidad (
          aporteid,
          empleadoid
        )
        SELECT $1, UNNEST($2::uuid[])`,
        [aporteNecesidadId, empleadosId],
        client,
      );
    }

    // 2.4 Registrar cursos propuestos
    if (cursosId.length > 0) {
      await db.query(
        `INSERT INTO cursos_propuestos_necesidad (
          aporteid,
          cursoid
        )
        SELECT $1, UNNEST($2::uuid[])`,
        [aporteNecesidadId, cursosId],
        client,
      );
    }

    return necesidad;
  });

  // 3. Emitir evento después del COMMIT
  eventEmitter.emit("necesidad.created", transactResult);

  return transactResult;
};

// --- LEER UNO (Read) ---
export const getNecesidadById = async (necesidadId) => {
  const db = Database.getInstance();

  const result = await db.query(
    `SELECT
      n.necesidadid,

      jsonb_build_object(
        'empleadoid', e.empleadoid,
        'nombres', e.nombres,
        'apellidos', e.apellidos
      ) AS propuestapor,

      jsonb_build_object(
        'departamentoid', d.departamentoid,
        'nombre', d.nombre
      ) AS departamentoid,

      n.tema,
      n.fechapropuesta,
      n.fechaenvio,
      n.fecharesolucion,
      n.resueltapor,
      n.estado,
      n.visibilidad,
      n.aceptaaportes,
      n.cursoasignadoid,
      n.motivorechazo,

      COALESCE(
        (
          SELECT jsonb_agg(DISTINCT jsonb_build_object(
            'cursoid', c.cursoid,
            'nombrecurso', c.nombre,
            'codigocurso', c.codigocurso
          ))
          FROM aporte_necesidad an
          INNER JOIN cursos_propuestos_necesidad cpn
            ON cpn.aporteid = an.aporteid
          INNER JOIN curso c
            ON c.cursoid = cpn.cursoid
          WHERE an.necesidadid = n.necesidadid
        ),
        '[]'::jsonb
      ) AS cursos,

      COALESCE(
        (
          SELECT jsonb_agg(DISTINCT jsonb_build_object(
            'empleadoid', ep.empleadoid,
            'rpe', ep.rpe,
            'rtt', ep.rtt,
            'nombres', ep.nombres,
            'apellidos', ep.apellidos,
            'puesto', pu.nombrepuesto
          ))
          FROM aporte_necesidad an
          INNER JOIN empleados_propuestos_necesidad epn
            ON epn.aporteid = an.aporteid
          INNER JOIN empleado ep
            ON ep.empleadoid = epn.empleadoid
          LEFT JOIN plaza pl
            ON pl.plazaid = ep.plazaid
          LEFT JOIN puesto pu
            ON pu.puestoid = pl.puestoid
          WHERE an.necesidadid = n.necesidadid
        ),
        '[]'::jsonb
      ) AS empleados

    FROM necesidad n
    INNER JOIN empleado e
      ON e.empleadoid = n.propuestapor
    INNER JOIN departamento d
      ON d.departamentoid = n.departamentoid
    WHERE n.necesidadid = $1`,
    [necesidadId],
  );

  if (result.rowCount === 0)
    throw new AppError("necesidad_service", "Necesidad no encontrada", 404);

  return result.rows[0];
};

export const getNecesidades = async (user) => {
  const db = Database.getInstance();

  const { rol, empleadoid } = user;

  const adminQuery = `SELECT
      n.necesidadid,

      jsonb_build_object(
        'empleadoid', e.empleadoid,
        'nombres', e.nombres,
        'apellidos', e.apellidos
      ) AS propuestapor,

      jsonb_build_object(
        'departamentoid', d.departamentoid,
        'nombre', d.nombre
      ) AS departamentoid,

      n.tema,
      n.fechapropuesta,
      n.fechaenvio,
      n.fecharesolucion,
      n.resueltapor,
      n.estado,
      n.visibilidad,
      n.aceptaaportes,
      n.cursoasignadoid,
      n.motivorechazo,

      COALESCE(
        (
          SELECT jsonb_agg(DISTINCT jsonb_build_object(
            'cursoid', c.cursoid,
            'nombrecurso', c.nombre,
            'codigocurso', c.codigocurso
          ))
          FROM aporte_necesidad an
          INNER JOIN cursos_propuestos_necesidad cpn
            ON cpn.aporteid = an.aporteid
          INNER JOIN curso c
            ON c.cursoid = cpn.cursoid
          WHERE an.necesidadid = n.necesidadid
        ),
        '[]'::jsonb
      ) AS cursos,

      COALESCE(
        (
          SELECT jsonb_agg(DISTINCT jsonb_build_object(
            'empleadoid', ep.empleadoid,
            'rpe', ep.rpe,
            'rtt', ep.rtt,
            'nombres', ep.nombres,
            'apellidos', ep.apellidos,
            'puesto', pu.nombrepuesto
          ))
          FROM aporte_necesidad an
          INNER JOIN empleados_propuestos_necesidad epn
            ON epn.aporteid = an.aporteid
          INNER JOIN empleado ep
            ON ep.empleadoid = epn.empleadoid
          LEFT JOIN plaza pl
            ON pl.plazaid = ep.plazaid
          LEFT JOIN puesto pu
            ON pu.puestoid = pl.puestoid
          WHERE an.necesidadid = n.necesidadid
        ),
        '[]'::jsonb
      ) AS empleados

    FROM necesidad n
    INNER JOIN empleado e
      ON e.empleadoid = n.propuestapor
    INNER JOIN departamento d
      ON d.departamentoid = n.departamentoid

    ORDER BY n.fechapropuesta DESC`;

  const jefeDepartamentoQuery = `SELECT
      n.necesidadid,

      jsonb_build_object(
        'empleadoid', e.empleadoid,
        'nombres', e.nombres,
        'apellidos', e.apellidos
      ) AS propuestapor,

      jsonb_build_object(
        'departamentoid', d.departamentoid,
        'nombre', d.nombre
      ) AS departamentoid,

      n.tema,
      n.fechapropuesta,
      n.fechaenvio,
      n.fecharesolucion,
      n.resueltapor,
      n.estado,
      n.visibilidad,
      n.aceptaaportes,
      n.cursoasignadoid,
      n.motivorechazo,

      COALESCE(
        (
          SELECT jsonb_agg(DISTINCT jsonb_build_object(
            'cursoid', c.cursoid,
            'nombrecurso', c.nombre,
            'codigocurso', c.codigocurso
          ))
          FROM aporte_necesidad an
          INNER JOIN cursos_propuestos_necesidad cpn
            ON cpn.aporteid = an.aporteid
          INNER JOIN curso c
            ON c.cursoid = cpn.cursoid
          WHERE an.necesidadid = n.necesidadid
        ),
        '[]'::jsonb
      ) AS cursos,

      COALESCE(
        (
          SELECT jsonb_agg(DISTINCT jsonb_build_object(
            'empleadoid', ep.empleadoid,
            'rpe', ep.rpe,
            'rtt', ep.rtt,
            'nombres', ep.nombres,
            'apellidos', ep.apellidos,
            'puesto', pu.nombrepuesto
          ))
          FROM aporte_necesidad an
          INNER JOIN empleados_propuestos_necesidad epn
            ON epn.aporteid = an.aporteid
          INNER JOIN empleado ep
            ON ep.empleadoid = epn.empleadoid
          LEFT JOIN plaza pl
            ON pl.plazaid = ep.plazaid
          LEFT JOIN puesto pu
            ON pu.puestoid = pl.puestoid
          WHERE an.necesidadid = n.necesidadid
        ),
        '[]'::jsonb
      ) AS empleados

   FROM necesidad n
INNER JOIN empleado e
  ON e.empleadoid = n.propuestapor
INNER JOIN departamento d
  ON d.departamentoid = n.departamentoid

WHERE n.propuestapor = $1
AND d.responsableid = $1

ORDER BY n.fechapropuesta DESC`;

  const result =
    rol === "administrador"
      ? await db.query(adminQuery)
      : await db.query(jefeDepartamentoQuery, [empleadoid]);

  // const result = await db.query(query);

  return result.rows;
};

// --- ACTUALIZAR (Update) ---
export const updatePlaza = async (necesidadId, plazaData) => {
  if (!plazaId) {
    throw new AppError(
      "necesidad_service",
      "Por favor, proporciona los datos para actualizar.",
      400,
    );
  }

  if (!plazaData) {
    throw new AppError(
      "necesidad_service",
      "Proporciona al menos un dato para actualizar.",
      400,
    );
  }

  // 1. Extraemos los campos permitidos del objeto entrante
  const { noplaza, puestoid, plazapadreid, activo } = plazaData;
  const fieldsToUpdate = {};

  console.log("la plaza data", plazaData);

  // 2. Filtramos: Si es null o undefined, lo ignoramos por completo
  if (noplaza) fieldsToUpdate.noplaza = noplaza;
  if (puestoid) fieldsToUpdate.puestoid = puestoid;
  // if (plazapadreid != null)
  // if (plazapadreid !== undefined && plazapadreid !== null)
  fieldsToUpdate.plazapadreid = plazapadreid;

  if (activo !== undefined && activo !== null) fieldsToUpdate.activo = activo;

  const keys = Object.keys(fieldsToUpdate);

  // Verificamos que quede al menos un campo válido para no romper la consulta SQL
  if (keys.length === 0) {
    throw new AppError(
      "necesidad_service",
      "No hay campos válidos (no nulos) para actualizar.",
      400,
    );
  }

  // 3. Construimos el query dinámico y el arreglo de values limpio
  const setClauses = [];
  const values = [];
  let index = 1;

  for (const key of keys) {
    // Si tus columnas requieren comillas por el camelCase, usa: `"${key}" = $${index}`
    setClauses.push(`${key} = $${index}`);
    values.push(fieldsToUpdate[key]);
    index++;
  }

  // Agregamos el plazaId como el último parámetro para el WHERE
  values.push(plazaId);

  console.log(setClauses, values);
  const queryString = `
    UPDATE plaza 
    SET ${setClauses.join(", ")}
    WHERE "plazaid" = $${index} 
    RETURNING *
  `;
  console.log(queryString);

  const db = Database.getInstance();

  // 4. Ejecutamos la actualización
  const updatedPlaza = await db.query(queryString, values);

  if (updatedPlaza.rowCount === 0) {
    throw new AppError(
      "necesidad_service",
      "La plaza que intentas actualizar no existe.",
      404,
    );
  }

  return updatedPlaza.rows[0];
};

// --- ELIMINAR LÓGICAMENTE (Soft Delete) ---
export const deletePlaza = async (plazaId) => {
  if (!plazaId) {
    throw new AppError(
      "Por favor, proporciona el ID de la plaza eliminar.",
      400,
    );
  }

  const db = Database.getInstance();

  const isConnected = await db.query(
    `SELECT plazaId 
     FROM plaza 
     WHERE (plazaId = $1 AND activo = true AND plazaPadreId IS NOT NULL)
        OR (plazaPadreId = $1 AND activo = true)
     LIMIT 1`,
    [plazaId],
  );

  if (isConnected.rowCount > 0) {
    throw new AppError(
      "departamento_service",
      "No se puede desactivar esta plaza porque tiene un superior asignado o cuenta con plazas subordinadas activas.",
      409,
    );
  }
  const deletedPlaza = await db.query(
    `UPDATE plaza 
     SET activo = false 
     WHERE plazaId = $1 
     RETURNING *`,
    [plazaId],
  );

  if (deletedPlaza.rowCount === 0) {
    throw new AppError("La plaza ya no existe o ya fue eliminada.", 404);
  }

  return deletedPlaza.rows[0];
};
