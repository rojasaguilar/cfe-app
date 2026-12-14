const creditosCTE = `
    WITH trabajadores AS (
        SELECT
            e.empleadoId,
            e.rpe,
            e.rtt,
            e.nombres,
            e.apellidos,
            p.plazaId,
            p.puestoId,
            p.departamentoId,
            d.nombre AS departamento,
            pu.nombrePuesto,
            b.bateriaId
        FROM empleado e
        INNER JOIN plaza p
            ON p.plazaId = e.plazaId
        INNER JOIN departamento d
            ON d.departamentoId = p.departamentoId
        INNER JOIN puesto pu
            ON pu.puestoId = p.puestoId
        LEFT JOIN bateria b
            ON b.puestoId = p.puestoId
            AND b.departamentoId = p.departamentoId
            AND b.activo = TRUE
        WHERE e.activo = TRUE
          AND p.activo = TRUE
          AND (
              $2::UUID IS NULL
              OR p.departamentoId = $2::UUID
          )
    ),
    cursosAcreditados AS (
        SELECT DISTINCT
            k.empleadoId,
            k.cursoId
        FROM kardex k
        INNER JOIN trabajadores t
            ON t.empleadoId = k.empleadoId
        WHERE k.estadoCurso = 'APROBADO'
          AND k.fechaTerminoCurso <= $1::DATE
    ),
    creditos AS (
        SELECT
            t.empleadoId,

            COUNT(cb.cursoId)::INTEGER
                AS cursosRequeridos,

            COUNT(ca.cursoId)::INTEGER
                AS cursosAcreditados,

            COALESCE(
                SUM(
                    COALESCE(c.horasTeoria, 0)
                    + COALESCE(c.horasPracticas, 0)
                ),
                0
            ) AS htcp,

            COALESCE(
                SUM(
                    COALESCE(c.horasTeoria, 0)
                    + COALESCE(c.horasPracticas, 0)
                ) FILTER (
                    WHERE ca.cursoId IS NOT NULL
                ),
                0
            ) AS htct

        FROM trabajadores t
        LEFT JOIN curso_bateria cb
            ON cb.bateriaId = t.bateriaId
        LEFT JOIN curso c
            ON c.cursoId = cb.cursoId
        LEFT JOIN cursosAcreditados ca
            ON ca.empleadoId = t.empleadoId
            AND ca.cursoId = cb.cursoId

        GROUP BY t.empleadoId
    ),
    creditosTrabajadores AS (
        SELECT
            t.*,
            c.cursosRequeridos,
            c.cursosAcreditados,
            c.htcp,
            c.htct,

            CASE
                WHEN t.bateriaId IS NULL
                    THEN 'SIN_BATERIA'

                WHEN c.cursosRequeridos = 0
                    THEN 'BATERIA_VACIA'

                WHEN c.cursosRequeridos = c.cursosAcreditados
                    THEN 'COMPLETA'

                ELSE 'INCOMPLETA'
            END AS estadoBateria

        FROM trabajadores t
        INNER JOIN creditos c
            ON c.empleadoId = t.empleadoId
    )
`;

const obtenerParametros = (filtros) => [
  filtros.fechaCorte,
  filtros.departamentoId ?? null,
];

const normalizarCreditos = (registro) => ({
  ...registro,
  htcp: Number(registro.htcp),
  htct: Number(registro.htct),
  cursosRequeridos: Number(registro.cursosRequeridos),
  cursosAcreditados: Number(registro.cursosAcreditados),
});

const agregacionesCreditos = `
    COUNT(*)::INTEGER
        AS "totalTrabajadores",

    (
        COUNT(*) FILTER (
            WHERE bateriaId IS NOT NULL
        )
    )::INTEGER AS "trabajadoresConBateria",

    (
        COUNT(*) FILTER (
            WHERE estadoBateria = 'SIN_BATERIA'
        )
    )::INTEGER AS "trabajadoresSinBateria",

    (
        COUNT(*) FILTER (
            WHERE estadoBateria = 'BATERIA_VACIA'
        )
    )::INTEGER AS "bateriasVacias",

    (
        COUNT(*) FILTER (
            WHERE estadoBateria = 'COMPLETA'
        )
    )::INTEGER AS "bateriasCompletas",

    (
        COUNT(*) FILTER (
            WHERE estadoBateria = 'INCOMPLETA'
        )
    )::INTEGER AS "bateriasIncompletas",

    COALESCE(SUM(cursosRequeridos), 0)
        AS "cursosRequeridos",

    COALESCE(SUM(cursosAcreditados), 0)
        AS "cursosAcreditados",

    COALESCE(SUM(htcp), 0)
        AS htcp,

    COALESCE(SUM(htct), 0)
        AS htct
`;

export const obtenerResumenCreditos = async (db, filtros, client) => {
  const result = await db.query(
    `
    ${creditosCTE}
    SELECT
        ${agregacionesCreditos}
    FROM creditosTrabajadores
    `,
    obtenerParametros(filtros),
    client,
  );

  return normalizarCreditos(result.rows[0]);
};

export const obtenerCreditosPorDepartamento = async (db, filtros, client) => {
  const result = await db.query(
    `
    ${creditosCTE}
    SELECT
        departamentoId AS "departamentoId",
        departamento,

        ${agregacionesCreditos}

    FROM creditosTrabajadores

    GROUP BY
        departamentoId,
        departamento

    ORDER BY departamento
    `,
    obtenerParametros(filtros),
    client,
  );

  return result.rows.map(normalizarCreditos);
};

export const obtenerCreditosPorPuesto = async (db, filtros, client) => {
  const result = await db.query(
    `
    ${creditosCTE}
    SELECT
        puestoId AS "puestoId",
        nombrePuesto AS "nombrePuesto",
        departamentoId AS "departamentoId",
        departamento,

        ${agregacionesCreditos}

    FROM creditosTrabajadores

    GROUP BY
        puestoId,
        nombrePuesto,
        departamentoId,
        departamento

    ORDER BY
        departamento,
        nombrePuesto
    `,
    obtenerParametros(filtros),
    client,
  );

  return result.rows.map(normalizarCreditos);
};

export const obtenerCreditosPorEmpleado = async (db, filtros, client) => {
  const result = await db.query(
    `
    ${creditosCTE}
    SELECT
        empleadoId AS "empleadoId",
        rpe,
        rtt,
        nombres,
        apellidos,
        plazaId AS "plazaId",
        puestoId AS "puestoId",
        nombrePuesto AS "nombrePuesto",
        departamentoId AS "departamentoId",
        departamento,
        bateriaId AS "bateriaId",
        cursosRequeridos AS "cursosRequeridos",
        cursosAcreditados AS "cursosAcreditados",
        htcp,
        htct,
        estadoBateria AS "estadoBateria"

    FROM creditosTrabajadores

    WHERE (
        $3::TEXT IS NULL
        OR estadoBateria = $3::TEXT
    )

    ORDER BY
        departamento,
        apellidos,
        nombres,
        empleadoId
    `,
    [...obtenerParametros(filtros), filtros.estadoBateria ?? null],
    client,
  );

  return result.rows.map(normalizarCreditos);
};
