import { eventEmitter } from "../../events/eventEmmiter.js";
import { Database } from "../../config/Database.js";
import { AppError } from "../../utils/error.js";
import {
  NecesidadEstado,
  NecesidadEvento,
  transicionar,
} from "./domain/necesidad.state-machine.js";

import { validarEmpleadosDepartamento } from "./../departamentos/depa.service.js";
import { obtenerDepartamentoDeJefe } from "./../empleados/empleado.service.js";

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

const validarNecesidadParaAportar = (necesidad, departamentoId) => {
  if (necesidad.departamentoid === departamentoId) {
    throw new AppError(
      "necesidad_service",
      "No puedes registrar una aportación adicional a una necesidad de tu propio departamento",
      409,
    );
  }

  if (necesidad.visibilidad !== "PUBLICA") {
    throw new AppError(
      "necesidad_service",
      "La necesidad no está disponible para otros departamentos",
      403,
    );
  }

  if (necesidad.estado !== NecesidadEstado.PENDIENTE) {
    throw new AppError(
      "necesidad_service",
      "La necesidad ya no se encuentra pendiente de resolución",
      409,
    );
  }

  if (!necesidad.aceptaaportes) {
    throw new AppError(
      "necesidad_service",
      "La necesidad no acepta nuevas aportaciones",
      409,
    );
  }
};

const obtenerContextoNecesidades = async (user) => {
  console.log('el rol', user)
  const { rol, empleadoid } = user;

  if (!["administrador", "jefe-departamento"].includes(rol)) {
    throw new AppError(
      "necesidad_service",
      "No tienes permisos para consultar las necesidades",
      403,
    );
  }

  const isAdmin = rol === "administrador";

  const departamento = isAdmin
    ? null
    : await obtenerDepartamentoDeJefe(empleadoid);

  return {
    isAdmin,
    departamentoId: departamento?.departamentoid ?? null,
  };
};

const NECESIDAD_VISIBLE_CONDITION = `
  (
    $1::BOOLEAN
    OR (
      d.activo IS TRUE
      AND (
        n.departamentoId = $2::UUID
        OR (
          n.estado = 'PENDIENTE'
          AND n.visibilidad = 'PUBLICA'
          AND n.aceptaAportes IS TRUE
        )
      )
    )
  )
`;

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

export const getNecesidadById = async (necesidadId, user) => {
  const db = Database.getInstance();

  const { isAdmin, departamentoId } =
    await obtenerContextoNecesidades(user);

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

      CASE
        WHEN r.empleadoid IS NOT NULL THEN
          jsonb_build_object(
            'empleadoid', r.empleadoid,
            'nombres', r.nombres,
            'apellidos', r.apellidos
          )
        ELSE NULL
      END AS resueltapor,

      n.estado,
      n.visibilidad,
      n.aceptaaportes,
      n.cursoasignadoid,
      n.motivorechazo,

      CASE
        WHEN ca.cursoid IS NOT NULL THEN
          jsonb_build_object(
            'cursoid', ca.cursoid,
            'codigocurso', ca.codigocurso,
            'nombrecurso', ca.nombre
          )
        ELSE NULL
      END AS cursoasignado,

      COALESCE(
        n.departamentoid = $2::UUID,
        FALSE
      ) AS espropia,

      (
        NOT $1::BOOLEAN
        AND n.departamentoid <> $2::UUID
        AND n.estado = 'PENDIENTE'
        AND n.visibilidad = 'PUBLICA'
        AND n.aceptaaportes IS TRUE
        AND ma.aporteid IS NULL
      ) AS puedeaportar,

      (
        NOT $1::BOOLEAN
        AND n.departamentoid <> $2::UUID
        AND n.estado = 'PENDIENTE'
        AND n.visibilidad = 'PUBLICA'
        AND n.aceptaaportes IS TRUE
        AND ma.aporteid IS NOT NULL
        AND ma.estado = 'ENVIADO'
      ) AS puedeeditaraporte,

      COALESCE(
        cursos.data,
        '[]'::jsonb
      ) AS cursos,

      COALESCE(
        empleados.data,
        '[]'::jsonb
      ) AS empleados,

      ma.data AS miaporte,

      jsonb_build_object(
        'totaldepartamentos', resumen.totaldepartamentos,
        'totalempleados', resumen.totalempleados,
        'totalcursos', jsonb_array_length(
          COALESCE(cursos.data, '[]'::jsonb)
        )
      ) AS resumen

    FROM necesidad n

    INNER JOIN empleado e
      ON e.empleadoid = n.propuestapor

    INNER JOIN departamento d
      ON d.departamentoid = n.departamentoid

    LEFT JOIN empleado r
      ON r.empleadoid = n.resueltapor

    LEFT JOIN curso ca
      ON ca.cursoid = n.cursoasignadoid

    LEFT JOIN LATERAL (
      SELECT jsonb_agg(
        DISTINCT jsonb_build_object(
          'cursoid', c.cursoid,
          'codigocurso', c.codigocurso,
          'nombrecurso', c.nombre
        )
      ) AS data
      FROM aporte_necesidad an
      INNER JOIN cursos_propuestos_necesidad cpn
        ON cpn.aporteid = an.aporteid
      INNER JOIN curso c
        ON c.cursoid = cpn.cursoid
      WHERE an.necesidadid = n.necesidadid
        AND (
          $1::BOOLEAN
          OR an.estado = 'ENVIADO'
          OR an.departamentoid = $2::UUID
        )
    ) cursos ON TRUE

    LEFT JOIN LATERAL (
      SELECT jsonb_agg(
        DISTINCT jsonb_build_object(
          'empleadoid', ep.empleadoid,
          'nombres', ep.nombres,
          'apellidos', ep.apellidos,
          'rpe', ep.rpe,
          'rtt', ep.rtt,
          'puesto', pu.nombrepuesto
        )
      ) AS data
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
        AND (
          $1::BOOLEAN
          OR an.departamentoid = $2::UUID
        )
    ) empleados ON TRUE

    LEFT JOIN LATERAL (
      SELECT
        an.aporteid,
        an.estado,

        jsonb_build_object(
          'aporteid', an.aporteid,
          'estado', an.estado,
          'totalempleados', COALESCE(ae.totalempleados, 0),
          'empleados', COALESCE(ae.data, '[]'::jsonb)
        ) AS data

      FROM aporte_necesidad an

      LEFT JOIN LATERAL (
        SELECT
          COUNT(DISTINCT ep.empleadoid) AS totalempleados,

          jsonb_agg(
            DISTINCT jsonb_build_object(
              'empleadoid', ep.empleadoid,
              'nombres', ep.nombres,
              'apellidos', ep.apellidos,
              'rpe', ep.rpe,
              'rtt', ep.rtt,
              'puesto', pu.nombrepuesto
            )
          ) AS data

        FROM empleados_propuestos_necesidad epn

        INNER JOIN empleado ep
          ON ep.empleadoid = epn.empleadoid

        LEFT JOIN plaza pl
          ON pl.plazaid = ep.plazaid

        LEFT JOIN puesto pu
          ON pu.puestoid = pl.puestoid

        WHERE epn.aporteid = an.aporteid
      ) ae ON TRUE

      WHERE an.necesidadid = n.necesidadid
        AND an.departamentoid = $2::UUID
        AND NOT $1::BOOLEAN
    ) ma ON TRUE

    LEFT JOIN LATERAL (
      SELECT
        COUNT(
          DISTINCT an.departamentoid
        ) AS totaldepartamentos,

        COUNT(
          DISTINCT epn.empleadoid
        ) AS totalempleados

      FROM aporte_necesidad an

      LEFT JOIN empleados_propuestos_necesidad epn
        ON epn.aporteid = an.aporteid

      WHERE an.necesidadid = n.necesidadid
        AND an.estado = 'ENVIADO'
    ) resumen ON TRUE

    WHERE n.necesidadid = $3
      AND ${NECESIDAD_VISIBLE_CONDITION}`,
    [isAdmin, departamentoId, necesidadId],
  );

  if (result.rowCount === 0) {
    throw new AppError(
      "necesidad_service",
      "La necesidad no existe o no tienes acceso a ella",
      404,
    );
  }

  return result.rows[0];
};

export const getNecesidades = async (user) => {
  const db = Database.getInstance();

  const { isAdmin, departamentoId } =
    await obtenerContextoNecesidades(user);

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
        n.departamentoid = $2::UUID,
        FALSE
      ) AS espropia,

      (
        NOT $1::BOOLEAN
        AND n.departamentoid <> $2::UUID
        AND n.estado = 'PENDIENTE'
        AND n.visibilidad = 'PUBLICA'
        AND n.aceptaaportes IS TRUE
        AND ma.aporteid IS NULL
      ) AS puedeaportar,

      (
        NOT $1::BOOLEAN
        AND n.departamentoid <> $2::UUID
        AND n.estado = 'PENDIENTE'
        AND n.visibilidad = 'PUBLICA'
        AND n.aceptaaportes IS TRUE
        AND ma.aporteid IS NOT NULL
        AND ma.estado = 'ENVIADO'
      ) AS puedeeditaraporte,

      ma.aporteid AS miaporteid,

      COALESCE(
        (
          SELECT jsonb_agg(
            DISTINCT jsonb_build_object(
              'cursoid', c.cursoid,
              'nombrecurso', c.nombre,
              'codigocurso', c.codigocurso
            )
          )
          FROM aporte_necesidad an
          INNER JOIN cursos_propuestos_necesidad cpn
            ON cpn.aporteid = an.aporteid
          INNER JOIN curso c
            ON c.cursoid = cpn.cursoid
          WHERE an.necesidadid = n.necesidadid
            AND (
              $1::BOOLEAN
              OR an.estado = 'ENVIADO'
              OR an.departamentoid = $2::UUID
            )
        ),
        '[]'::jsonb
      ) AS cursos,

      COALESCE(
        (
          SELECT jsonb_agg(
            DISTINCT jsonb_build_object(
              'empleadoid', ep.empleadoid,
              'rpe', ep.rpe,
              'rtt', ep.rtt,
              'nombres', ep.nombres,
              'apellidos', ep.apellidos,
              'puesto', pu.nombrepuesto
            )
          )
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
            AND (
              $1::BOOLEAN
              OR an.departamentoid = $2::UUID
            )
        ),
        '[]'::jsonb
      ) AS empleados,

      jsonb_build_object(
        'totaldepartamentos', resumen.totaldepartamentos,
        'totalempleados', resumen.totalempleados
      ) AS resumen

    FROM necesidad n

    INNER JOIN empleado e
      ON e.empleadoid = n.propuestapor

    INNER JOIN departamento d
      ON d.departamentoid = n.departamentoid

    LEFT JOIN aporte_necesidad ma
      ON ma.necesidadid = n.necesidadid
      AND ma.departamentoid = $2::UUID
      AND NOT $1::BOOLEAN

    LEFT JOIN LATERAL (
      SELECT
        COUNT(
          DISTINCT an.departamentoid
        ) AS totaldepartamentos,

        COUNT(
          DISTINCT epn.empleadoid
        ) AS totalempleados

      FROM aporte_necesidad an

      LEFT JOIN empleados_propuestos_necesidad epn
        ON epn.aporteid = an.aporteid

      WHERE an.necesidadid = n.necesidadid
        AND an.estado = 'ENVIADO'
    ) resumen ON TRUE

    WHERE ${NECESIDAD_VISIBLE_CONDITION}

    ORDER BY n.fechapropuesta DESC`,
    [isAdmin, departamentoId],
  );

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

export const createAporteNecesidad = async (necesidadId, aporteData, user) => {
  const db = Database.getInstance();

  const { rol, empleadoid } = user;
  const { empleados } = aporteData;

  if (rol !== "jefe-departamento") {
    throw new AppError(
      "necesidad_service",
      "No tienes permisos para aportar a esta necesidad",
      403,
    );
  }

  const empleadosIds = [
    ...new Set(empleados.map((empleado) => empleado.empleadoId.toLowerCase())),
  ];

  if (empleadosIds.length === 0) {
    throw new AppError(
      "necesidad_service",
      "Debes proponer al menos un empleado",
      422,
    );
  }

  const aporte = await db.transaction(async (client) => {
    const necesidadResult = await db.query(
      `SELECT
         necesidadId,
         departamentoId,
         tema,
         estado,
         visibilidad,
         aceptaAportes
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

    const departamento = await obtenerDepartamentoDeJefe(empleadoid, client);

    const { departamentoid: departamentoId } = departamento;

    validarNecesidadParaAportar(necesidad, departamentoId);

    const aporteExistente = await db.query(
      `SELECT aporteId
       FROM aporte_necesidad
       WHERE necesidadId = $1
         AND departamentoId = $2`,
      [necesidadId, departamentoId],
      client,
    );

    if (aporteExistente.rowCount > 0) {
      throw new AppError(
        "necesidad_service",
        "Tu departamento ya cuenta con una aportación para esta necesidad",
        409,
      );
    }

    const empleadosValidados = await validarEmpleadosDepartamento(
      empleadosIds,
      departamentoId,
      client,
    );

    const aporteResult = await db.query(
      `INSERT INTO aporte_necesidad (
         necesidadId,
         responsableId,
         departamentoId,
         estado
       )
       VALUES ($1, $2, $3, 'ENVIADO')
       RETURNING *`,
      [necesidadId, empleadoid, departamentoId],
      client,
    );

    const nuevoAporte = aporteResult.rows[0];

    await db.query(
      `INSERT INTO empleados_propuestos_necesidad (
         aporteId,
         empleadoId
       )
       SELECT $1::UUID, UNNEST($2::UUID[])`,
      [nuevoAporte.aporteid, empleadosIds],
      client,
    );

    return {
      ...nuevoAporte,

      necesidad: {
        necesidadid: necesidad.necesidadid,
        tema: necesidad.tema,
        estado: necesidad.estado,
      },

      departamento,

      empleados: empleadosValidados,

      resumen: {
        totalempleados: empleadosValidados.length,
      },
    };
  });

  return aporte;
};

export const updateAporteNecesidad = async (
  necesidadId,
  aporteId,
  aporteData,
  user,
) => {
  const db = Database.getInstance();

  const { rol, empleadoid } = user;

  if (rol !== "jefe-departamento") {
    throw new AppError(
      "necesidad_service",
      "No tienes permisos para modificar esta aportación",
      403,
    );
  }

  const empleadosIds = [
    ...new Set(
      aporteData.empleados.map((empleado) =>
        empleado.empleadoId.toLowerCase(),
      ),
    ),
  ];

  if (empleadosIds.length === 0) {
    throw new AppError(
      "necesidad_service",
      "Debes proponer al menos un empleado",
      422,
    );
  }

  return db.transaction(async (client) => {
    const necesidadResult = await db.query(
      `SELECT
         necesidadId,
         departamentoId,
         tema,
         estado,
         visibilidad,
         aceptaAportes
       FROM necesidad
       WHERE necesidadId = $1
       FOR UPDATE`,
      [necesidadId],
      client,
    );

    if (necesidadResult.rowCount === 0) {
      throw new AppError(
        "necesidad_service",
        "La necesidad no existe",
        404,
      );
    }

    const necesidad = necesidadResult.rows[0];

    const departamento = await obtenerDepartamentoDeJefe(
      empleadoid,
      client,
    );

    const { departamentoid: departamentoId } = departamento;

    validarNecesidadParaAportar(
      necesidad,
      departamentoId,
    );

    const aporteResult = await db.query(
      `SELECT *
       FROM aporte_necesidad
       WHERE aporteId = $1
         AND necesidadId = $2
         AND departamentoId = $3
       FOR UPDATE`,
      [aporteId, necesidadId, departamentoId],
      client,
    );

    if (aporteResult.rowCount === 0) {
      throw new AppError(
        "necesidad_service",
        "La aportación no existe o no pertenece a tu departamento",
        404,
      );
    }

    const aporte = aporteResult.rows[0];

    if (aporte.estado !== "ENVIADO") {
      throw new AppError(
        "necesidad_service",
        "La aportación no se encuentra en un estado editable",
        409,
      );
    }

    const empleadosValidados =
      await validarEmpleadosDepartamento(
        empleadosIds,
        departamentoId,
        client,
      );

    await db.query(
      `DELETE FROM empleados_propuestos_necesidad
       WHERE aporteId = $1
         AND NOT (
           empleadoId = ANY($2::UUID[])
         )`,
      [aporteId, empleadosIds],
      client,
    );

    await db.query(
      `INSERT INTO empleados_propuestos_necesidad (
         aporteId,
         empleadoId
       )
       SELECT
         $1::UUID,
         empleadoId
       FROM UNNEST($2::UUID[]) AS empleados(empleadoId)
       ON CONFLICT (aporteId, empleadoId)
       DO NOTHING`,
      [aporteId, empleadosIds],
      client,
    );

    return {
      ...aporte,

      necesidad: {
        necesidadid: necesidad.necesidadid,
        tema: necesidad.tema,
        estado: necesidad.estado,
      },

      departamento,

      empleados: empleadosValidados,

      resumen: {
        totalempleados: empleadosValidados.length,
      },
    };
  });
};

export const getAportesNecesidad = async (necesidadId, user) => {
  const db = Database.getInstance();

  if (user.rol !== "administrador") {
    throw new AppError(
      "necesidad_service",
      "No tienes permisos para consultar las aportaciones",
      403,
    );
  }

  const necesidadResult = await db.query(
    `SELECT necesidadId
     FROM necesidad
     WHERE necesidadId = $1`,
    [necesidadId],
  );

  if (necesidadResult.rowCount === 0) {
    throw new AppError(
      "necesidad_service",
      "La necesidad no existe",
      404,
    );
  }

  const result = await db.query(
    `SELECT
      an.aporteid,
      an.necesidadid,
      an.estado,

      jsonb_build_object(
        'departamentoid', d.departamentoid,
        'nombre', d.nombre
      ) AS departamento,

      jsonb_build_object(
        'empleadoid', r.empleadoid,
        'nombres', r.nombres,
        'apellidos', r.apellidos,
        'rpe', r.rpe,
        'rtt', r.rtt
      ) AS responsable,

      (
        an.departamentoid = n.departamentoid
      ) AS esaporteoriginal,

      COALESCE(
        empleados.total,
        0
      )::INTEGER AS totalempleados,

      COALESCE(
        empleados.data,
        '[]'::jsonb
      ) AS empleados,

      COALESCE(
        cursos.total,
        0
      )::INTEGER AS totalcursos,

      COALESCE(
        cursos.data,
        '[]'::jsonb
      ) AS cursos

    FROM aporte_necesidad an

    INNER JOIN necesidad n
      ON n.necesidadid = an.necesidadid

    INNER JOIN departamento d
      ON d.departamentoid = an.departamentoid

    INNER JOIN empleado r
      ON r.empleadoid = an.responsableid

    LEFT JOIN LATERAL (
      SELECT
        COUNT(DISTINCT e.empleadoid) AS total,

        jsonb_agg(
          DISTINCT jsonb_build_object(
            'empleadoid', e.empleadoid,
            'nombres', e.nombres,
            'apellidos', e.apellidos,
            'rpe', e.rpe,
            'rtt', e.rtt,
            'puesto', pu.nombrepuesto
          )
        ) AS data

      FROM empleados_propuestos_necesidad epn

      INNER JOIN empleado e
        ON e.empleadoid = epn.empleadoid

      LEFT JOIN plaza p
        ON p.plazaid = e.plazaid

      LEFT JOIN puesto pu
        ON pu.puestoid = p.puestoid

      WHERE epn.aporteid = an.aporteid
    ) empleados ON TRUE

    LEFT JOIN LATERAL (
      SELECT
        COUNT(DISTINCT c.cursoid) AS total,

        jsonb_agg(
          DISTINCT jsonb_build_object(
            'cursoid', c.cursoid,
            'codigocurso', c.codigocurso,
            'nombrecurso', c.nombre
          )
        ) AS data

      FROM cursos_propuestos_necesidad cpn

      INNER JOIN curso c
        ON c.cursoid = cpn.cursoid

      WHERE cpn.aporteid = an.aporteid
    ) cursos ON TRUE

    WHERE an.necesidadid = $1

    ORDER BY
      esaporteoriginal DESC,
      d.nombre ASC`,
    [necesidadId],
  );

  return result.rows;
};
