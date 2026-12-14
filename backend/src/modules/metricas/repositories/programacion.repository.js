import {
  EstadosCapacitacionEjecutada,
  EstadosCapacitacionProgramada,
} from "../constants/metricas.constants.js";

const programacionCTE = `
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
    programacion AS (
        SELECT
            k.kardexId,
            k.empleadoId,
            k.cursoId,
            k.estadoCurso,
            k.tipoProgramacion,
            k.fechaInicioCurso,
            k.fechaTerminoProgramada,
            k.fechaTerminoCurso,
            k.modalidad,
            k.ubicacion,
            t.departamentoId,

            COALESCE(c.horasTeoria, 0)
            + COALESCE(c.horasPracticas, 0)
                AS horas

        FROM kardex k

        INNER JOIN trabajadores t
            ON t.empleadoId = k.empleadoId

        INNER JOIN curso c
            ON c.cursoId = k.cursoId

        WHERE k.fechaInicioCurso
            BETWEEN $1::DATE AND $2::DATE

          AND k.estadoCurso::TEXT = ANY($4::TEXT[])
    )
`;

const obtenerParametros = (filtros) => [
  filtros.desde,
  filtros.hasta,
  filtros.departamentoId ?? null,
  EstadosCapacitacionProgramada,
  EstadosCapacitacionEjecutada,
];

const agregacionesProgramacion = `
    COUNT(*)::INTEGER
        AS "totalInscripciones",

    COUNT(DISTINCT empleadoId)::INTEGER
        AS "trabajadoresProgramados",

    COUNT(DISTINCT cursoId)::INTEGER
        AS "cursosProgramados",

    (
        COUNT(*) FILTER (
            WHERE tipoProgramacion = 'D'
        )
    )::INTEGER AS "inscripcionesDentroPrograma",

    (
        COUNT(*) FILTER (
            WHERE tipoProgramacion = 'F'
        )
    )::INTEGER AS "inscripcionesFueraPrograma",

    (
        COUNT(*) FILTER (
            WHERE estadoCurso = 'INSCRITO'
        )
    )::INTEGER AS "inscripcionesPorIniciar",

    (
        COUNT(*) FILTER (
            WHERE estadoCurso = 'CURSANDO'
        )
    )::INTEGER AS "inscripcionesEnEjecucion",

    (
        COUNT(*) FILTER (
            WHERE estadoCurso::TEXT = ANY($5::TEXT[])
        )
    )::INTEGER AS "inscripcionesConcluidas",

    COALESCE(SUM(horas), 0)
        AS "horasProgramadas",

    COALESCE(
        SUM(horas) FILTER (
            WHERE tipoProgramacion = 'D'
        ),
        0
    ) AS "horasProgramadasDentroPrograma",

    COALESCE(
        SUM(horas) FILTER (
            WHERE tipoProgramacion = 'F'
        ),
        0
    ) AS "horasProgramadasFueraPrograma",

    COALESCE(
        SUM(horas) FILTER (
            WHERE estadoCurso = 'INSCRITO'
        ),
        0
    ) AS "horasPorIniciar",

    COALESCE(
        SUM(horas) FILTER (
            WHERE estadoCurso = 'CURSANDO'
        ),
        0
    ) AS "horasEnEjecucion",

    COALESCE(
        SUM(horas) FILTER (
            WHERE estadoCurso::TEXT = ANY($5::TEXT[])
        ),
        0
    ) AS "horasConcluidas"
`;

const normalizarProgramacion = (registro) => ({
  ...registro,

  horasProgramadas: Number(registro.horasProgramadas),

  horasProgramadasDentroPrograma: Number(
    registro.horasProgramadasDentroPrograma,
  ),

  horasProgramadasFueraPrograma: Number(registro.horasProgramadasFueraPrograma),

  horasPorIniciar: Number(registro.horasPorIniciar),

  horasEnEjecucion: Number(registro.horasEnEjecucion),

  horasConcluidas: Number(registro.horasConcluidas),
});

export const obtenerResumenProgramacion = async (db, filtros, client) => {
  const result = await db.query(
    `
    ${programacionCTE},
    resumen AS (
        SELECT
            ${agregacionesProgramacion}
        FROM programacion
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

  return normalizarProgramacion(result.rows[0]);
};

export const obtenerProgramacionPorDepartamento = async (
  db,
  filtros,
  client,
) => {
  const result = await db.query(
    `
    ${programacionCTE},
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

            ${agregacionesProgramacion}

        FROM programacion

        GROUP BY departamentoId
    )
    SELECT
        p.departamentoId AS "departamentoId",

        COALESCE(
            d.nombre,
            'SIN DEPARTAMENTO'
        ) AS departamento,

        p."totalTrabajadores",

        COALESCE(r."totalInscripciones", 0)
            AS "totalInscripciones",

        COALESCE(r."trabajadoresProgramados", 0)
            AS "trabajadoresProgramados",

        COALESCE(r."cursosProgramados", 0)
            AS "cursosProgramados",

        COALESCE(r."inscripcionesDentroPrograma", 0)
            AS "inscripcionesDentroPrograma",

        COALESCE(r."inscripcionesFueraPrograma", 0)
            AS "inscripcionesFueraPrograma",

        COALESCE(r."inscripcionesPorIniciar", 0)
            AS "inscripcionesPorIniciar",

        COALESCE(r."inscripcionesEnEjecucion", 0)
            AS "inscripcionesEnEjecucion",

        COALESCE(r."inscripcionesConcluidas", 0)
            AS "inscripcionesConcluidas",

        COALESCE(r."horasProgramadas", 0)
            AS "horasProgramadas",

        COALESCE(r."horasProgramadasDentroPrograma", 0)
            AS "horasProgramadasDentroPrograma",

        COALESCE(r."horasProgramadasFueraPrograma", 0)
            AS "horasProgramadasFueraPrograma",

        COALESCE(r."horasPorIniciar", 0)
            AS "horasPorIniciar",

        COALESCE(r."horasEnEjecucion", 0)
            AS "horasEnEjecucion",

        COALESCE(r."horasConcluidas", 0)
            AS "horasConcluidas"

    FROM poblacion p

    LEFT JOIN departamento d
        ON d.departamentoId = p.departamentoId

    LEFT JOIN resumen r
        ON r.departamentoId IS NOT DISTINCT FROM p.departamentoId

    ORDER BY departamento
    `,
    obtenerParametros(filtros),
    client,
  );

  return result.rows.map(normalizarProgramacion);
};

export const obtenerEvolucionProgramacionMensual = async (
  db,
  filtros,
  client,
) => {
  const result = await db.query(
    `
    ${programacionCTE},
    meses AS (
        SELECT
            GENERATE_SERIES(
                DATE_TRUNC('month', $1::DATE),
                DATE_TRUNC('month', $2::DATE),
                INTERVAL '1 month'
            )::DATE AS mes
    ),
    resumen AS (
        SELECT
            DATE_TRUNC(
                'month',
                fechaInicioCurso
            )::DATE AS mes,

            ${agregacionesProgramacion}

        FROM programacion

        GROUP BY 1
    )
    SELECT
        TO_CHAR(m.mes, 'YYYY-MM') AS periodo,

        COALESCE(r."totalInscripciones", 0)
            AS "totalInscripciones",

        COALESCE(r."trabajadoresProgramados", 0)
            AS "trabajadoresProgramados",

        COALESCE(r."cursosProgramados", 0)
            AS "cursosProgramados",

        COALESCE(r."inscripcionesDentroPrograma", 0)
            AS "inscripcionesDentroPrograma",

        COALESCE(r."inscripcionesFueraPrograma", 0)
            AS "inscripcionesFueraPrograma",

        COALESCE(r."inscripcionesPorIniciar", 0)
            AS "inscripcionesPorIniciar",

        COALESCE(r."inscripcionesEnEjecucion", 0)
            AS "inscripcionesEnEjecucion",

        COALESCE(r."inscripcionesConcluidas", 0)
            AS "inscripcionesConcluidas",

        COALESCE(r."horasProgramadas", 0)
            AS "horasProgramadas",

        COALESCE(r."horasProgramadasDentroPrograma", 0)
            AS "horasProgramadasDentroPrograma",

        COALESCE(r."horasProgramadasFueraPrograma", 0)
            AS "horasProgramadasFueraPrograma",

        COALESCE(r."horasPorIniciar", 0)
            AS "horasPorIniciar",

        COALESCE(r."horasEnEjecucion", 0)
            AS "horasEnEjecucion",

        COALESCE(r."horasConcluidas", 0)
            AS "horasConcluidas"

    FROM meses m

    LEFT JOIN resumen r
        ON r.mes = m.mes

    ORDER BY m.mes
    `,
    obtenerParametros(filtros),
    client,
  );

  return result.rows.map(normalizarProgramacion);
};