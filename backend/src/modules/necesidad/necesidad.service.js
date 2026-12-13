import { eventEmitter } from "../../events/eventEmmiter.js";
import { Database } from "../../config/Database.js";
import { AppError } from "../../utils/error.js";
import {
  NecesidadEstado,
  NecesidadEvento,
  transicionar,
} from "./domain/necesidad.state-machine.js";

const PERMISOS_EVENTOS = Object.freeze({
  [NecesidadEvento.APROBAR]: ["administrador"],

  [NecesidadEvento.RECHAZAR]: ["administrador"],

  [NecesidadEvento.ABRIR_APORTES]: ["administrador"],

  [NecesidadEvento.CERRAR_APORTES]: ["administrador"],

  [NecesidadEvento.ENVIAR]: ["jefe-departamento"],

  [NecesidadEvento.CANCELAR]: ["administrador", "jefe-departamento"],
});

const validarPermisosEvento = async (necesidad, evento, user, client) => {
  const db = Database.getInstance();
  const { rol, empleadoid } = user;

  const rolesPermitidos = PERMISOS_EVENTOS[evento] ?? [];

  if (!rolesPermitidos.includes(rol)) {
    throw new AppError(
      "necesidad_service",
      "No tienes permisos para ejecutar esta operación",
      403,
    );
  }

  if (rol === "administrador") return;

  const result = await db.query(
    `SELECT d.departamentoId
     FROM empleado e
     INNER JOIN plaza p
       ON p.plazaId = e.plazaId
     INNER JOIN puesto pu
       ON pu.puestoId = p.puestoId
     INNER JOIN departamento d
       ON d.departamentoId = p.departamentoId
     WHERE e.empleadoId = $1
       AND d.departamentoId = $2
       AND pu.nombrePuesto = 'JEFE DE DEPARTAMENTO'
       AND e.activo IS TRUE
       AND p.activo IS TRUE
       AND pu.activo IS TRUE
       AND d.activo IS TRUE
     FOR SHARE OF e, p, pu, d`,
    [empleadoid, necesidad.departamentoid],
    client,
  );

  if (result.rowCount === 0) {
    throw new AppError(
      "necesidad_service",
      "La necesidad no pertenece a tu departamento",
      403,
    );
  }
};

const accionesNecesidad = {
  [NecesidadEvento.APROBAR]: async ({
    necesidadId,
    siguienteEstado,
    data,
    empleadoId,
    client,
  }) => {
    const db = Database.getInstance();

    await validarCursoDefinitivo(data.cursoId, client);

    return db.query(
      `UPDATE necesidad
       SET estado = $2,
           cursoAsignadoId = $3,
           resueltaPor = $4,
           fechaResolucion = NOW(),
           motivoRechazo = NULL,
           aceptaAportes = FALSE
       WHERE necesidadId = $1
       RETURNING *`,
      [necesidadId, siguienteEstado, data.cursoId, empleadoId],
      client,
    );
  },

  [NecesidadEvento.RECHAZAR]: async ({
    necesidadId,
    siguienteEstado,
    data,
    empleadoId,
    client,
  }) => {
    const db = Database.getInstance();

    return db.query(
      `UPDATE necesidad
       SET estado = $2,
           motivoRechazo = $3,
           resueltaPor = $4,
           fechaResolucion = NOW(),
           cursoAsignadoId = NULL,
           aceptaAportes = FALSE
       WHERE necesidadId = $1
       RETURNING *`,
      [necesidadId, siguienteEstado, data.motivoRechazo.trim(), empleadoId],
      client,
    );
  },

  [NecesidadEvento.ABRIR_APORTES]: async ({
    necesidadId,
    siguienteEstado,
    client,
  }) => {
    const db = Database.getInstance();

    return db.query(
      `UPDATE necesidad
       SET estado = $2,
           visibilidad = 'PUBLICA',
           aceptaAportes = TRUE
       WHERE necesidadId = $1
       RETURNING *`,
      [necesidadId, siguienteEstado],
      client,
    );
  },

  [NecesidadEvento.CERRAR_APORTES]: async ({
    necesidadId,
    siguienteEstado,
    client,
  }) => {
    const db = Database.getInstance();

    return db.query(
      `UPDATE necesidad
       SET estado = $2,
           aceptaAportes = FALSE
       WHERE necesidadId = $1
       RETURNING *`,
      [necesidadId, siguienteEstado],
      client,
    );
  },

  [NecesidadEvento.ENVIAR]: async ({
    necesidad,
    necesidadId,
    siguienteEstado,
    client,
  }) => {
    const db = Database.getInstance();

    const aporteResult = await db.query(
      `UPDATE aporte_necesidad
       SET estado = 'ENVIADO'
       WHERE necesidadId = $1
         AND departamentoId = $2
         AND estado = 'BORRADOR'
       RETURNING aporteId`,
      [necesidadId, necesidad.departamentoid],
      client,
    );

    if (aporteResult.rowCount !== 1) {
      throw new AppError(
        "necesidad_service",
        "No se encontró una aportación inicial válida",
        409,
      );
    }

    return db.query(
      `UPDATE necesidad
       SET estado = $2,
           fechaEnvio = NOW()
       WHERE necesidadId = $1
       RETURNING *`,
      [necesidadId, siguienteEstado],
      client,
    );
  },

  [NecesidadEvento.CANCELAR]: async ({
    necesidadId,
    siguienteEstado,
    empleadoId,
    client,
  }) => {
    const db = Database.getInstance();

    return db.query(
      `UPDATE necesidad
       SET estado = $2,
           aceptaAportes = FALSE,
           fechaResolucion = NOW(),
           resueltaPor = $3
       WHERE necesidadId = $1
       RETURNING *`,
      [necesidadId, siguienteEstado, empleadoId],
      client,
    );
  },
};

const validarCursoDefinitivo = async (cursoId, client) => {
  const db = Database.getInstance();

  const result = await db.query(
    `SELECT cursoId
     FROM curso
     WHERE cursoId = $1
     FOR SHARE`,
    [cursoId],
    client,
  );

  if (result.rowCount === 0) {
    throw new AppError(
      "necesidad_service",
      "El curso seleccionado no existe",
      404,
    );
  }
};

export const createNecesidad = async (necesidadData, empleadoId) => {
  const db = Database.getInstance();

  const { borrador, tema, empleados = [], cursos = [] } = necesidadData;

  const estadoNecesidad = borrador ? "BORRADOR" : "PENDIENTE";
  const estadoAporte = borrador ? "BORRADOR" : "ENVIADO";

  const empleadosIds = [...new Set(empleados.map((e) => e.empleadoId))];
  const cursosIds = [...new Set(cursos.map((c) => c.cursoId))];

  const necesidad = await db.transaction(async (client) => {
    const departamentoResult = await db.query(
      `SELECT d.departamentoId
       FROM empleado e
       INNER JOIN plaza p
         ON p.plazaId = e.plazaId
       INNER JOIN puesto pu
         ON pu.puestoId = p.puestoId
       INNER JOIN departamento d
         ON d.departamentoId = p.departamentoId
       WHERE e.empleadoId = $1
         AND pu.nombrePuesto = 'JEFE DE DEPARTAMENTO'
         AND e.activo IS TRUE
         AND p.activo IS TRUE
         AND pu.activo IS TRUE
         AND d.activo IS TRUE
       FOR SHARE OF e, p, pu, d`,
      [empleadoId],
      client,
    );

    if (departamentoResult.rowCount === 0) {
      throw new AppError(
        "necesidad_service",
        "Empleado no tiene permiso para aportar necesidad",
        403,
      );
    }

    const { departamentoid: departamentoId } = departamentoResult.rows[0];

    console.log(departamentoId);

    if (empleadosIds.length > 0) {
      const empleadosResult = await db.query(
        `SELECT e.empleadoId
         FROM empleado e
         INNER JOIN plaza p
           ON p.plazaId = e.plazaId
         WHERE e.empleadoId = ANY($1::UUID[])
           AND p.departamentoId = $2
           AND e.activo IS TRUE
           AND p.activo IS TRUE
         FOR SHARE OF e, p`,
        [empleadosIds, departamentoId],
        client,
      );

      if (empleadosResult.rowCount !== empleadosIds.length) {
        throw new AppError(
          "necesidad_service",
          "Uno o más empleados están inactivos o no pertenecen al departamento",
          400,
        );
      }
    }

    if (cursosIds.length > 0) {
      const cursosResult = await db.query(
        `SELECT cursoId
         FROM curso
         WHERE cursoId = ANY($1::UUID[])
         FOR SHARE`,
        [cursosIds],
        client,
      );

      if (cursosResult.rowCount !== cursosIds.length) {
        throw new AppError(
          "necesidad_service",
          "Uno o más cursos propuestos no existen",
          400,
        );
      }
    }

    const necesidadResult = await db.query(
      `INSERT INTO necesidad (
        propuestaPor,
        departamentoId,
        tema,
        estado,
        aceptaAportes
      )
      VALUES ($1, $2, $3, $4, FALSE)
      RETURNING *`,
      [empleadoId, departamentoId, tema, estadoNecesidad],
      client,
    );

    const nuevaNecesidad = necesidadResult.rows[0];

    const aporteResult = await db.query(
      `INSERT INTO aporte_necesidad (
        necesidadId,
        responsableId,
        departamentoId,
        estado
      )
      VALUES ($1, $2, $3, $4)
      RETURNING aporteId`,
      [nuevaNecesidad.necesidadid, empleadoId, departamentoId, estadoAporte],
      client,
    );

    const { aporteid: aporteNecesidadId } = aporteResult.rows[0];

    if (empleadosIds.length > 0) {
      await db.query(
        `INSERT INTO empleados_propuestos_necesidad (
          aporteId,
          empleadoId
        )
        SELECT $1::UUID, UNNEST($2::UUID[])`,
        [aporteNecesidadId, empleadosIds],
        client,
      );
    }

    if (cursosIds.length > 0) {
      await db.query(
        `INSERT INTO cursos_propuestos_necesidad (
          aporteId,
          cursoId
        )
        SELECT $1::UUID, UNNEST($2::UUID[])`,
        [aporteNecesidadId, cursosIds],
        client,
      );
    }

    return nuevaNecesidad;
  });

  eventEmitter.emit("necesidad.created", necesidad);

  return necesidad;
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

  if (!["administrador", "jefe-departamento"].includes(rol)) {
    throw new AppError(
      "necesidad_service",
      "No tienes permisos para consultar las necesidades",
      403,
    );
  }

  const params = [];

  let query = `
    SELECT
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
  `;

  if (rol === "jefe-departamento") {
    params.push(empleadoid);

    query += `
      WHERE EXISTS (
        SELECT 1
        FROM empleado ej
        INNER JOIN plaza pj
          ON pj.plazaid = ej.plazaid
        INNER JOIN puesto puj
          ON puj.puestoid = pj.puestoid
        INNER JOIN departamento dj
          ON dj.departamentoid = pj.departamentoid
        WHERE ej.empleadoid = $1
          AND puj.nombrepuesto = 'JEFE DE DEPARTAMENTO'
          AND ej.activo IS TRUE
          AND pj.activo IS TRUE
          AND puj.activo IS TRUE
          AND dj.activo IS TRUE
          AND (
            pj.departamentoid = n.departamentoid
            OR (
              n.visibilidad = 'PUBLICA'
              AND n.aceptaaportes IS TRUE
              AND n.estado = 'PENDIENTE'
            )
          )
      )
      AND d.activo IS TRUE
    `;
  }

  query += `
    ORDER BY n.fechapropuesta DESC
  `;

  const result = await db.query(query, params);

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

export const transicionarNecesidad = async (necesidadId, data, user) => {
  const db = Database.getInstance();

  const { evento } = data;
  const { empleadoid } = user;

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
      throw new AppError("necesidad_service", "La necesidad no existe", 404);
    }

    const necesidad = necesidadResult.rows[0];

    await validarPermisosEvento(necesidad, evento, user, client);

    const siguienteEstado = transicionar(necesidad, evento, data);

    const accion = accionesNecesidad[evento];

    if (!accion) {
      throw new AppError(
        "necesidad_service",
        "El evento no tiene una operación implementada",
        500,
      );
    }

    const result = await accion({
      necesidad,
      necesidadId,
      siguienteEstado,
      data,
      empleadoId: empleadoid,
      client,
    });

    return result.rows[0];
  });
};
