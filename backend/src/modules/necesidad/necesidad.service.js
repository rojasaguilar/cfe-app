import { eventEmitter } from "../../events/eventEmmiter.js";
import { Database } from "../../config/Database.js";
import { AppError } from "../../utils/error.js";
import {
  NecesidadEstado,
  NecesidadEvento,
  obtenerSiguienteEstado,
  transicionar,
} from "./domain/necesidad.state-machine.js";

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

  return result.rows;
};

export const changeStateNecesidad = async (necesidadId, data, empleadoId) => {
  const { estado } = data;

  const motivoRechazo = estado === "RECHAZADA" ? data.motivoRechazo : null;

  const db = Database.getInstance();

  const result = await db.query(
    `UPDATE necesidad
      SET
        estado = $1,
        motivoRechazo = $2,
        fechaResolucion = NOW(),
        resueltaPor = $3
      WHERE necesidadId = $4
        AND estado = 'PENDIENTE'
      RETURNING *`,
    [estado, motivoRechazo, empleadoId, necesidadId],
  );

  if (result.rowCount === 0) {
    throw new AppError(
      "necesidad_service",
      "La necesidad no existe o no se encuentra pendiente de resolución",
      409,
    );
  }

  return result.rows[0];
};

export const aprobarNecesidad = async (
  necesidadId,
  empleadoId,
  data,
) => {
  const db = Database.getInstance();

  return db.transaction(async (client) => {
    const necesidadResult = await db.query(
      `SELECT *
       FROM necesidad
       WHERE necesidadId = $1
       FOR UPDATE`,
      [necesidadId],
      client,
    );

    if (necesidadResult.rowCount === 0) {
      throw new AppError(
        "necesidad_service",
        "Necesidad no encontrada",
        404,
      );
    }

    const necesidad = necesidadResult.rows[0];

    // Validar transición
    const nuevoEstado = transicionar(
      necesidad,
      NecesidadEvento.APROBAR,
      data,
    );

    // Verificar existencia del curso
    const cursoResult = await db.query(
      `SELECT cursoId
       FROM curso
       WHERE cursoId = $1
       FOR SHARE`,
      [data.cursoId],
      client,
    );

    if (cursoResult.rowCount === 0) {
      throw new AppError(
        "necesidad_service",
        "El curso seleccionado no existe",
        404,
      );
    }

    // Persistir transición
    const result = await db.query(
      `UPDATE necesidad
       SET
         estado = $1,
         cursoAsignadoId = $2,
         resueltaPor = $3,
         fechaResolucion = NOW(),
         aceptaAportes = FALSE,
         motivoRechazo = NULL
       WHERE necesidadId = $4
       RETURNING *`,
      [
        nuevoEstado,
        data.cursoId,
        empleadoId,
        necesidadId,
      ],
      client,
    );

    return result.rows[0];
  });
};