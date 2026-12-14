import { EstadosCapacitacionEjecutada } from "../constants/metricas.constants.js";

const capacitacionCTE = `
    WITH trabajadores AS (
        SELECT
            e.empleadoId,
            p.departamentoId
        FROM empleado e
        INNER JOIN plaza p
            ON p.plazaId = e.plazaId
        WHERE e.activo = TRUE
          AND p.activo = TRUE
          AND (
              $3::UUID IS NULL
              OR p.departamentoId = $3::UUID
          )
    ),
    capacitacion AS (
        SELECT
            k.kardexId,
            k.empleadoId,
            k.cursoId,
            k.tipoProgramacion,
            k.estadoCurso,
            k.fechaInicioCurso,
            k.fechaTerminoCurso,
            k.modalidad,
            k.ubicacion,
            t.departamentoId,
            c.codigoCurso,
            c.nombre,
            COALESCE(c.horasTeoria, 0)
                + COALESCE(c.horasPracticas, 0) AS horas
        FROM kardex k
        INNER JOIN trabajadores t
            ON t.empleadoId = k.empleadoId
        INNER JOIN curso c
            ON c.cursoId = k.cursoId
        WHERE k.estadoCurso::TEXT = ANY($4::TEXT[])
          AND k.fechaTerminoCurso BETWEEN
              $1::DATE AND $2::DATE
    )
`;

const obtenerParametros = (filtros) => [
  filtros.desde,
  filtros.hasta,
  filtros.departamentoId ?? null,
  EstadosCapacitacionEjecutada,
];

export const obtenerResumenCapacitacion = async (
  db,
  filtros,
  client,
) => {
  const result = await db.query(
    `
    ${capacitacionCTE},
    resumen AS (
        SELECT
            COUNT(*)::INTEGER
                AS "totalParticipaciones",

            COUNT(DISTINCT empleadoId)::INTEGER
                AS "trabajadoresCapacitados",

            COUNT(DISTINCT cursoId)::INTEGER
                AS "cursosDistintos",

            COALESCE(SUM(horas), 0)
                AS "horasEjecutadas",

            COALESCE(
                SUM(horas) FILTER (
                    WHERE tipoProgramacion = 'D'
                ), 0
            ) AS "horasDentroPrograma",

            COALESCE(
                SUM(horas) FILTER (
                    WHERE tipoProgramacion = 'F'
                ), 0
            ) AS "horasFueraPrograma",

            (
                COUNT(*) FILTER (
                    WHERE estadoCurso = 'APROBADO'
                )
            )::INTEGER AS "totalAprobados",

            (
                COUNT(*) FILTER (
                    WHERE estadoCurso = 'REPROBADO'
                )
            )::INTEGER AS "totalReprobados",

            (
                COUNT(*) FILTER (
                    WHERE estadoCurso = 'CURSADO_SIN_CALIFICACION'
                )
            )::INTEGER AS "totalSinCalificacion"

        FROM capacitacion
    ),
    poblacion AS (
        SELECT
            COUNT(*)::INTEGER AS "totalTrabajadores"
        FROM trabajadores
    )
    SELECT
        p.*,
        r.*
    FROM resumen r
    CROSS JOIN poblacion p
    `,
    obtenerParametros(filtros),
    client,
  );

  const resumen = result.rows[0];

  return {
    ...resumen,
    horasEjecutadas: Number(resumen.horasEjecutadas),
    horasDentroPrograma: Number(resumen.horasDentroPrograma),
    horasFueraPrograma: Number(resumen.horasFueraPrograma),
  };
};

export const obtenerEvolucionMensual = async (db, filtros, client) => {
  const result = await db.query(
    `
    ${capacitacionCTE},
    meses AS (
        SELECT GENERATE_SERIES(
            DATE_TRUNC('month', $1::DATE),
            DATE_TRUNC('month', $2::DATE),
            INTERVAL '1 month'
        )::DATE AS mes
    ),
    resumenMensual AS (
        SELECT
            DATE_TRUNC(
                'month',
                fechaTerminoCurso
            )::DATE AS mes,

            COUNT(*)::INTEGER
                AS "totalParticipaciones",

            COUNT(DISTINCT empleadoId)::INTEGER
                AS "trabajadoresCapacitados",

            COALESCE(SUM(horas), 0)
                AS "horasEjecutadas",

            COALESCE(
                SUM(horas) FILTER (
                    WHERE tipoProgramacion = 'D'
                ), 0
            ) AS "horasDentroPrograma",

            COALESCE(
                SUM(horas) FILTER (
                    WHERE tipoProgramacion = 'F'
                ), 0
            ) AS "horasFueraPrograma",

            (
                COUNT(*) FILTER (
                    WHERE estadoCurso = 'APROBADO'
                )
            )::INTEGER AS "totalAprobados",

            (
                COUNT(*) FILTER (
                    WHERE estadoCurso = 'REPROBADO'
                )
            )::INTEGER AS "totalReprobados"

        FROM capacitacion
        GROUP BY 1
    )
    SELECT
        TO_CHAR(m.mes, 'YYYY-MM') AS periodo,

        COALESCE(r."totalParticipaciones", 0)
            AS "totalParticipaciones",

        COALESCE(r."trabajadoresCapacitados", 0)
            AS "trabajadoresCapacitados",

        COALESCE(r."horasEjecutadas", 0)
            AS "horasEjecutadas",

        COALESCE(r."horasDentroPrograma", 0)
            AS "horasDentroPrograma",

        COALESCE(r."horasFueraPrograma", 0)
            AS "horasFueraPrograma",

        COALESCE(r."totalAprobados", 0)
            AS "totalAprobados",

        COALESCE(r."totalReprobados", 0)
            AS "totalReprobados"

    FROM meses m
    LEFT JOIN resumenMensual r
        ON r.mes = m.mes

    ORDER BY m.mes
    `,
    obtenerParametros(filtros),
    client,
  );

  return result.rows.map((row) => ({
    ...row,
    horasEjecutadas: Number(row.horasEjecutadas),
    horasDentroPrograma: Number(row.horasDentroPrograma),
    horasFueraPrograma: Number(row.horasFueraPrograma),
  }));
};

export const obtenerCapacitacionPorDepartamento = async (
  db,
  filtros,
  client,
) => {
  const result = await db.query(
    `
    ${capacitacionCTE},
    poblacion AS (
        SELECT
            departamentoId,
            COUNT(*)::INTEGER AS "totalTrabajadores"
        FROM trabajadores
        GROUP BY departamentoId
    ),
    resumen AS (
        SELECT
            departamentoId,

            COUNT(*)::INTEGER
                AS "totalParticipaciones",

            COUNT(DISTINCT empleadoId)::INTEGER
                AS "trabajadoresCapacitados",

            COALESCE(SUM(horas), 0)
                AS "horasEjecutadas",

            COALESCE(
                SUM(horas) FILTER (
                    WHERE tipoProgramacion = 'D'
                ), 0
            ) AS "horasDentroPrograma",

            COALESCE(
                SUM(horas) FILTER (
                    WHERE tipoProgramacion = 'F'
                ), 0
            ) AS "horasFueraPrograma",

            (
                COUNT(*) FILTER (
                    WHERE estadoCurso = 'APROBADO'
                )
            )::INTEGER AS "totalAprobados",

            (
                COUNT(*) FILTER (
                    WHERE estadoCurso = 'REPROBADO'
                )
            )::INTEGER AS "totalReprobados"

        FROM capacitacion
        GROUP BY departamentoId
    )
    SELECT
        d.departamentoId AS "departamentoId",
        d.nombre AS departamento,

        p."totalTrabajadores",

        COALESCE(r."totalParticipaciones", 0)
            AS "totalParticipaciones",

        COALESCE(r."trabajadoresCapacitados", 0)
            AS "trabajadoresCapacitados",

        COALESCE(r."horasEjecutadas", 0)
            AS "horasEjecutadas",

        COALESCE(r."horasDentroPrograma", 0)
            AS "horasDentroPrograma",

        COALESCE(r."horasFueraPrograma", 0)
            AS "horasFueraPrograma",

        COALESCE(r."totalAprobados", 0)
            AS "totalAprobados",

        COALESCE(r."totalReprobados", 0)
            AS "totalReprobados"

    FROM poblacion p
    INNER JOIN departamento d
        ON d.departamentoId = p.departamentoId
    LEFT JOIN resumen r
        ON r.departamentoId = p.departamentoId

    ORDER BY d.nombre
    `,
    obtenerParametros(filtros),
    client,
  );

  return result.rows.map((row) => ({
    ...row,
    horasEjecutadas: Number(row.horasEjecutadas),
    horasDentroPrograma: Number(row.horasDentroPrograma),
    horasFueraPrograma: Number(row.horasFueraPrograma),
  }));
};

export const obtenerCapacitacionPorModalidad = async (db, filtros, client) => {
  const result = await db.query(
    `
    ${capacitacionCTE}
    SELECT
        modalidad,

        COUNT(*)::INTEGER
            AS "totalParticipaciones",

        COUNT(DISTINCT empleadoId)::INTEGER
            AS "trabajadoresCapacitados",

        COUNT(DISTINCT cursoId)::INTEGER
            AS "cursosDistintos",

        COALESCE(SUM(horas), 0)
            AS "horasEjecutadas"

    FROM capacitacion

    GROUP BY modalidad

    ORDER BY "horasEjecutadas" DESC, modalidad
    `,
    obtenerParametros(filtros),
    client,
  );

  return result.rows.map((row) => ({
    ...row,
    horasEjecutadas: Number(row.horasEjecutadas),
  }));
};

export const obtenerCapacitacionPorUbicacion = async (db, filtros, client) => {
  const result = await db.query(
    `
    ${capacitacionCTE}
    SELECT
        NULLIF(
            UPPER(TRIM(ubicacion)),
            ''
        ) AS ubicacion,

        COUNT(*)::INTEGER
            AS "totalParticipaciones",

        COUNT(DISTINCT empleadoId)::INTEGER
            AS "trabajadoresCapacitados",

        COUNT(DISTINCT cursoId)::INTEGER
            AS "cursosDistintos",

        COALESCE(SUM(horas), 0)
            AS "horasEjecutadas"

    FROM capacitacion

    GROUP BY 1

    ORDER BY "horasEjecutadas" DESC, ubicacion
    `,
    obtenerParametros(filtros),
    client,
  );

  return result.rows.map((row) => ({
    ...row,
    horasEjecutadas: Number(row.horasEjecutadas),
  }));
};

export const obtenerCursosMayorParticipacion = async (db, filtros, client) => {
  const result = await db.query(
    `
    ${capacitacionCTE}
    SELECT
        cursoId AS "cursoId",
        codigoCurso AS "codigoCurso",
        nombre AS "nombreCurso",

        COUNT(*)::INTEGER
            AS "totalParticipaciones",

        COUNT(DISTINCT empleadoId)::INTEGER
            AS "trabajadoresCapacitados",

        COALESCE(SUM(horas), 0)
            AS "horasEjecutadas",

        (
            COUNT(*) FILTER (
                WHERE estadoCurso = 'APROBADO'
            )
        )::INTEGER AS "totalAprobados",

        (
            COUNT(*) FILTER (
                WHERE estadoCurso = 'REPROBADO'
            )
        )::INTEGER AS "totalReprobados"

    FROM capacitacion

    GROUP BY
        cursoId,
        codigoCurso,
        nombre

    ORDER BY
        "totalParticipaciones" DESC,
        "horasEjecutadas" DESC,
        nombre,
        cursoId

    LIMIT 10
    `,
    obtenerParametros(filtros),
    client,
  );

  return result.rows.map((row) => ({
    ...row,
    horasEjecutadas: Number(row.horasEjecutadas),
  }));
};
