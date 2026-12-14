const plantillaCTE = `
    WITH plantilla AS (
        SELECT
            p.plazaId,
            p.departamentoId,
            p.puestoId,
            p.tipoPlaza,
            d.nombre AS departamento,
            pu.nombrePuesto,
            e.empleadoId

        FROM plaza p

        INNER JOIN departamento d
            ON d.departamentoId = p.departamentoId

        INNER JOIN puesto pu
            ON pu.puestoId = p.puestoId

        LEFT JOIN empleado e
            ON e.plazaId = p.plazaId
            AND e.activo = TRUE

        WHERE p.activo = TRUE
          AND (
              $1::UUID IS NULL
              OR p.departamentoId = $1::UUID
          )
    )
`;

const agregacionesPlantilla = `
    COUNT(*)::INTEGER
        AS "plazasAutorizadas",

    COUNT(empleadoId)::INTEGER
        AS "plazasOcupadas",

    (
        COUNT(*) FILTER (
            WHERE empleadoId IS NULL
        )
    )::INTEGER AS "plazasVacantes"
`;

const obtenerParametros = (filtros) => [filtros.departamentoId ?? null];

export const obtenerResumenPlantilla = async (db, filtros, client) => {
  const result = await db.query(
    `
    ${plantillaCTE}
    SELECT
        ${agregacionesPlantilla}
    FROM plantilla
    `,
    obtenerParametros(filtros),
    client,
  );

  return result.rows[0];
};

export const obtenerPlantillaPorDepartamento = async (db, filtros, client) => {
  const result = await db.query(
    `
    ${plantillaCTE}
    SELECT
        departamentoId AS "departamentoId",
        departamento,

        ${agregacionesPlantilla}

    FROM plantilla

    GROUP BY
        departamentoId,
        departamento

    ORDER BY departamento
    `,
    obtenerParametros(filtros),
    client,
  );

  return result.rows;
};

export const obtenerPlantillaPorPuesto = async (db, filtros, client) => {
  const result = await db.query(
    `
    ${plantillaCTE}
    SELECT
        puestoId AS "puestoId",
        nombrePuesto AS "nombrePuesto",
        departamentoId AS "departamentoId",
        departamento,

        ${agregacionesPlantilla}

    FROM plantilla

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

  return result.rows;
};

export const obtenerPlantillaPorTipo = async (db, filtros, client) => {
  const result = await db.query(
    `
    ${plantillaCTE}
    SELECT
        tipoPlaza AS "tipoPlaza",

        ${agregacionesPlantilla}

    FROM plantilla

    GROUP BY tipoPlaza

    ORDER BY tipoPlaza
    `,
    obtenerParametros(filtros),
    client,
  );

  return result.rows;
};
