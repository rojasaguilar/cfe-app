export const obtenerNecesidadesAprobadas = async (db, client) => {
  const result = await db.query(
    `
    WITH participantes_propuestos AS (
      SELECT DISTINCT
        an.necesidadId,
        epn.empleadoId
      FROM aporte_necesidad an
      INNER JOIN necesidad n
        ON n.necesidadId = an.necesidadId
      INNER JOIN empleados_propuestos_necesidad epn
        ON epn.aporteId = an.aporteId
      WHERE an.estado = 'ENVIADO'
        AND n.estado = 'APROBADA'
    ),

    participantes_inscritos AS (
      SELECT
        pp.necesidadId,
        pp.empleadoId,
        BOOL_OR(
          k.estadoCurso = 'APROBADO'
        ) AS aprobado
      FROM participantes_propuestos pp
      INNER JOIN necesidad n
        ON n.necesidadId = pp.necesidadId
      INNER JOIN kardex k
        ON k.necesidadId = pp.necesidadId
        AND k.empleadoId = pp.empleadoId
        AND k.cursoId = n.cursoAsignadoId
        AND k.tipoProgramacion = 'F'
      GROUP BY
        pp.necesidadId,
        pp.empleadoId
    ),

    resumen_departamentos AS (
      SELECT
        necesidadId,
        COUNT(DISTINCT departamentoId)::INT
          AS totalDepartamentos
      FROM aporte_necesidad
      WHERE estado = 'ENVIADO'
      GROUP BY necesidadId
    ),

    resumen_necesidades AS (
      SELECT
        pp.necesidadId,

        COUNT(*)::INT
          AS totalPropuestos,

        COUNT(pi.empleadoId)::INT
          AS totalInscritos,

        COUNT(*) FILTER (
          WHERE pi.empleadoId IS NULL
        )::INT AS totalPendientes,

        COUNT(*) FILTER (
          WHERE pi.aprobado IS TRUE
        )::INT AS totalAprobados,

        COUNT(*) FILTER (
          WHERE e.activo IS TRUE
        )::INT AS totalActivos,

        COUNT(*) FILTER (
          WHERE e.activo IS FALSE
        )::INT AS totalInactivos,

        COUNT(*) FILTER (
          WHERE pi.empleadoId IS NULL
            AND e.activo IS TRUE
        )::INT AS totalElegibles

      FROM participantes_propuestos pp

      INNER JOIN empleado e
        ON e.empleadoId = pp.empleadoId

      LEFT JOIN participantes_inscritos pi
        ON pi.necesidadId = pp.necesidadId
        AND pi.empleadoId = pp.empleadoId

      GROUP BY pp.necesidadId
    )

    SELECT
      n.necesidadId AS "necesidadId",
      n.tema,
      n.estado,
      n.fechaPropuesta AS "fechaPropuesta",
      n.fechaResolucion AS "fechaResolucion",

      JSONB_BUILD_OBJECT(
        'departamentoId', d.departamentoId,
        'nombre', d.nombre
      ) AS departamento,

      CASE
        WHEN c.cursoId IS NULL THEN NULL
        ELSE JSONB_BUILD_OBJECT(
          'cursoId', c.cursoId,
          'codigoCurso', c.codigoCurso,
          'nombreCurso', c.nombre,
          'tipoCurso', c.tipoCurso,
          'horasPracticas', c.horasPracticas,
          'horasTeoria', c.horasTeoria,
          'activo', c.activo
        )
      END AS curso,

      JSONB_BUILD_OBJECT(
        'totalDepartamentos',
          COALESCE(rd.totalDepartamentos, 0),

        'totalPropuestos',
          COALESCE(rn.totalPropuestos, 0),

        'totalInscritos',
          COALESCE(rn.totalInscritos, 0),

        'totalPendientes',
          COALESCE(rn.totalPendientes, 0),

        'totalAprobados',
          COALESCE(rn.totalAprobados, 0),

        'totalActivos',
          COALESCE(rn.totalActivos, 0),

        'totalInactivos',
          COALESCE(rn.totalInactivos, 0),

        'totalElegibles',
          COALESCE(rn.totalElegibles, 0)
      ) AS resumen

    FROM necesidad n

    INNER JOIN departamento d
      ON d.departamentoId = n.departamentoId

    LEFT JOIN curso c
      ON c.cursoId = n.cursoAsignadoId

    LEFT JOIN resumen_necesidades rn
      ON rn.necesidadId = n.necesidadId

    LEFT JOIN resumen_departamentos rd
      ON rd.necesidadId = n.necesidadId

    WHERE n.estado = 'APROBADA'

    ORDER BY n.fechaResolucion DESC,
             n.necesidadId
    `,
    [],
    client,
  );

  return result.rows;
};

export const obtenerNecesidadPorId = async (
  db,
  necesidadId,
  client,
  bloquear = false,
) => {
  const result = await db.query(
    `
    SELECT
      n.necesidadId AS "necesidadId",
      n.tema,
      n.estado,
      n.fechaPropuesta AS "fechaPropuesta",
      n.fechaResolucion AS "fechaResolucion",
      n.cursoAsignadoId AS "cursoAsignadoId",

      JSONB_BUILD_OBJECT(
        'departamentoId', d.departamentoId,
        'nombre', d.nombre
      ) AS departamento,

      JSONB_BUILD_OBJECT(
        'empleadoId', e.empleadoId,
        'nombres', e.nombres,
        'apellidos', e.apellidos
      ) AS "propuestaPor",

      CASE
        WHEN c.cursoId IS NULL THEN NULL
        ELSE JSONB_BUILD_OBJECT(
          'cursoId', c.cursoId,
          'codigoCurso', c.codigoCurso,
          'nombreCurso', c.nombre,
          'tipoCurso', c.tipoCurso,
          'horasPracticas', c.horasPracticas,
          'horasTeoria', c.horasTeoria,
          'generaDC3', c.generaDC3,
          'activo', c.activo
        )
      END AS curso

    FROM necesidad n

    INNER JOIN departamento d
      ON d.departamentoId = n.departamentoId

    INNER JOIN empleado e
      ON e.empleadoId = n.propuestaPor

    LEFT JOIN curso c
      ON c.cursoId = n.cursoAsignadoId

    WHERE n.necesidadId = $1

    ${bloquear ? "FOR UPDATE OF n" : ""}
    `,
    [necesidadId],
    client,
  );

  return result.rows[0] ?? null;
};

export const obtenerParticipantesNecesidad = async (
  db,
  necesidadId,
  client,
) => {
  const result = await db.query(
    `
    SELECT DISTINCT
      an.aporteId AS "aporteId",
      an.departamentoId AS "departamentoId",
      d.nombre AS departamento,

      (
        an.departamentoId = n.departamentoId
      ) AS "esSolicitante",

      e.empleadoId AS "empleadoId",
      e.rpe,
      e.rtt,
      e.nombres,
      e.apellidos,
      e.activo,

      pu.nombrePuesto AS puesto

    FROM aporte_necesidad an

    INNER JOIN necesidad n
      ON n.necesidadId = an.necesidadId

    INNER JOIN departamento d
      ON d.departamentoId = an.departamentoId

    INNER JOIN empleados_propuestos_necesidad epn
      ON epn.aporteId = an.aporteId

    INNER JOIN empleado e
      ON e.empleadoId = epn.empleadoId

    LEFT JOIN plaza p
      ON p.plazaId = e.plazaId

    LEFT JOIN puesto pu
      ON pu.puestoId = p.puestoId

    WHERE an.necesidadId = $1
      AND an.estado = 'ENVIADO'

    ORDER BY
      "esSolicitante" DESC,
      departamento,
      e.apellidos,
      e.nombres
    `,
    [necesidadId],
    client,
  );

  return result.rows;
};

export const obtenerInscripcionesNecesidad = async (
  db,
  necesidadId,
  client,
) => {
  const result = await db.query(
    `
    SELECT
      k.kardexId AS "kardexId",
      k.empleadoId AS "empleadoId",
      k.cursoId AS "cursoId",
      k.necesidadId AS "necesidadId",

      k.fechaInicioCurso::TEXT
        AS "fechaInicioCurso",

      k.fechaTerminoProgramada::TEXT
        AS "fechaTerminoProgramada",

      k.fechaTerminoCurso::TEXT
        AS "fechaTerminoCurso",

      k.estadoCurso AS "estadoCurso",
      k.tipoProgramacion AS "tipoProgramacion",
      k.modalidad,
      k.ubicacion,
      k.calificacion

    FROM kardex k

    WHERE k.necesidadId = $1
      AND k.tipoProgramacion = 'F'

    ORDER BY
      k.fechaInicioCurso DESC,
      k.kardexId
    `,
    [necesidadId],
    client,
  );

  return result.rows;
};

export const obtenerEmpleadosSeleccionados = async (
  db,
  empleadosIds,
  client,
) => {
  const result = await db.query(
    `
    SELECT
      e.empleadoId AS "empleadoId",
      e.rpe,
      e.rtt,
      e.nombres,
      e.apellidos,
      e.activo,
      pu.nombrePuesto AS puesto,
      d.nombre AS departamento

    FROM empleado e

    LEFT JOIN plaza p
      ON p.plazaId = e.plazaId

    LEFT JOIN puesto pu
      ON pu.puestoId = p.puestoId

    LEFT JOIN departamento d
      ON d.departamentoId = p.departamentoId

    WHERE e.empleadoId = ANY($1::UUID[])
    `,
    [empleadosIds],
    client,
  );

  return result.rows;
};

export const obtenerConflictosInscripcionNecesidad = async (
  db,
  cursoId,
  fechaInicio,
  empleadosIds,
  client,
) => {
  const result = await db.query(
    `
    SELECT
      k.kardexId AS "kardexId",
      k.empleadoId AS "empleadoId",
      k.cursoId AS "cursoId",
      k.necesidadId AS "necesidadId",
      k.ofertaId AS "ofertaId",

      k.fechaInicioCurso::TEXT
        AS "fechaInicioCurso",

      k.fechaTerminoProgramada::TEXT
        AS "fechaTerminoProgramada",

      k.estadoCurso AS "estadoCurso",
      k.tipoProgramacion AS "tipoProgramacion",
      k.modalidad

    FROM kardex k

    WHERE k.cursoId = $1
      AND k.fechaInicioCurso = $2::DATE
      AND k.empleadoId = ANY($3::UUID[])
    `,
    [cursoId, fechaInicio, empleadosIds],
    client,
  );

  return result.rows;
};

export const bloquearCursoNecesidad = async (db, cursoId, client) => {
  const result = await db.query(
    `
    SELECT
      cursoId AS "cursoId",
      activo
    FROM curso
    WHERE cursoId = $1
    FOR SHARE
    `,
    [cursoId],
    client,
  );

  return result.rows[0] ?? null;
};

export const bloquearEmpleadosNecesidad = async (db, empleadosIds, client) => {
  const result = await db.query(
    `
    SELECT
      empleadoId AS "empleadoId",
      activo
    FROM empleado
    WHERE empleadoId = ANY($1::UUID[])
    ORDER BY empleadoId
    FOR SHARE
    `,
    [empleadosIds],
    client,
  );

  return result.rows;
};

export const insertarInscripcionesNecesidad = async (
  db,
  inscripciones,
  client,
) => {
  const result = await db.query(
    `
    INSERT INTO kardex (
      empleadoId,
      cursoId,
      necesidadId,
      fechaInicioCurso,
      fechaTerminoProgramada,
      modalidad,
      ubicacion,
      estadoCurso,
      tipoProgramacion
    )

    SELECT
      i."empleadoId",
      i."cursoId",
      i."necesidadId",
      i."fechaInicio",
      i."fechaTerminoProgramada",
      i.modalidad,
      i.ubicacion,
      'INSCRITO',
      'F'

    FROM JSONB_TO_RECORDSET($1::JSONB) AS i (
      "empleadoId" UUID,
      "cursoId" UUID,
      "necesidadId" UUID,
      "fechaInicio" DATE,
      "fechaTerminoProgramada" DATE,
      modalidad VARCHAR(40),
      ubicacion VARCHAR(60)
    )

    RETURNING
      kardexId AS "kardexId",
      empleadoId AS "empleadoId",
      cursoId AS "cursoId",
      necesidadId AS "necesidadId",
      ofertaId AS "ofertaId",

      fechaInicioCurso::TEXT
        AS "fechaInicioCurso",

      fechaTerminoProgramada::TEXT
        AS "fechaTerminoProgramada",

      fechaTerminoCurso::TEXT
        AS "fechaTerminoCurso",

      estadoCurso AS "estadoCurso",
      tipoProgramacion AS "tipoProgramacion",
      modalidad,
      ubicacion,
      calificacion
    `,
    [JSON.stringify(inscripciones)],
    client,
  );

  return result.rows;
};