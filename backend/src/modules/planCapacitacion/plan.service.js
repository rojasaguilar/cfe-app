import { eventEmitter } from "../../events/eventEmmiter.js";
import { Database } from "../../config/Database.js";
import { AppError } from "../../utils/error.js";

import { getDepa } from "../departamentos/depa.service.js";
import { getPuesto } from "../puestos/puesto.service.js";

const jefeActualCondition = (param) => `
  EXISTS (
    SELECT 1
    FROM plaza pj

    INNER JOIN puesto pu
      ON pu.puestoId = pj.puestoId

    INNER JOIN empleado ej
      ON ej.plazaId = pj.plazaId

    WHERE pj.departamentoId = d.departamentoId
      AND ej.empleadoId = ${param}
      AND pu.nombrePuesto = 'JEFE DE DEPARTAMENTO'
      AND d.activo IS TRUE
      AND pj.activo IS TRUE
      AND pu.activo IS TRUE
      AND ej.activo IS TRUE
  )
`;

// --- CREAR (Create) ---
export const createPlan = async (planData) => {
  const db = Database.getInstance();

  const result = await db.transaction(async (client) => {
    // ==========================================
    // 1. CREAR CURSOS FALTANTES EN EL CATÁLOGO
    // ==========================================

    const cursosNuevos = await db.query(
      `
        INSERT INTO curso (
          codigoCurso,
          nombre,
          tipoCurso
        )
        SELECT
          c.codigocurso,
          c.nombrecurso,
          'PENDIENTE'
        FROM jsonb_to_recordset($1::jsonb) AS c(
          codigocurso TEXT,
          nombrecurso TEXT
        )
        ON CONFLICT (codigoCurso)
        DO NOTHING
        RETURNING
          cursoId,
          codigoCurso,
          nombre,
          tipoCurso
      `,
      [JSON.stringify(planData.cursos)],
      client,
    );

    // ==========================================
    // 2. CREAR PLAN DE CAPACITACIÓN
    // ==========================================

    const newPlan = await db.query(
      `
        INSERT INTO planCapacitacion (
          validoHasta
        )
        VALUES ($1)
        RETURNING *
      `,
      [planData.validoHasta],
      client,
    );

    const plan = newPlan.rows[0];

    // ==========================================
    // 3. TRANSFORMAR JSON DE OFERTAS
    // ==========================================

    const ofertas = planData.cursos.flatMap((curso) =>
      curso.ofertas.map((oferta) => ({
        ...oferta,
        codigocurso: curso.codigocurso,
      })),
    );

    // ==========================================
    // 4. INSERTAR OFERTAS DEL PLAN
    // ==========================================

    const ofertasInsertadas = await db.query(
      `
        INSERT INTO oferta_planCapacitacion (
          planId,
          cursoId,
          consecutivo,
          ubicacion,
          fechaInicio,
          fechaTermino,
          duracion,
          modalidad,
          inscritos,
          capacidad,
          estadoOferta
        )
        SELECT
          $1::uuid,
          c.cursoId,
          o.consecutivo,
          o.cenac,
          o.fechainicio,
          o.fechatermino,
          o.duracion,
          o.modalidad,
          o.inscritos,
          o.capacidad,
          o.estado
        FROM jsonb_to_recordset($2::jsonb) AS o(
          codigocurso TEXT,
          consecutivo INTEGER,
          cenac TEXT,
          fechainicio DATE,
          fechatermino DATE,
          duracion SMALLINT,
          modalidad TEXT,
          inscritos INTEGER,
          capacidad INTEGER,
          estado TEXT
        )
        INNER JOIN curso c
          ON c.codigoCurso = o.codigocurso
      `,
      [plan.planid, JSON.stringify(ofertas)],
      client,
    );

    // Verificar que no se perdieron registros
    if (ofertasInsertadas.rowCount !== ofertas.length) {
      throw new Error(
        "No fue posible registrar todas las ofertas de capacitación",
      );
    }

    return {
      plan,

      resumen: {
        totalCursos: planData.cursos.length,

        cursosNuevos: cursosNuevos.rowCount,

        cursosExistentes: planData.cursos.length - cursosNuevos.rowCount,

        totalOfertas: ofertasInsertadas.rowCount,

        // aportesCreados: aportes.rowCount,
      },

      cursosPendientesClasificacion: cursosNuevos.rows,
    };
  });

  // ==========================================
  // 7. EMITIR EVENTO DESPUÉS DEL COMMIT
  // ==========================================

  try {
    eventEmitter.emit("plan.created", result.plan);
  } catch (error) {
    console.error("Error al emitir plan.created:", error);
  }

  return result;
};

// --- LEER UNO (Read) ---
export const getPlanById = async (planId) => {
  const db = Database.getInstance();

  const result = await db.query(
    `
    SELECT
      p.*,

      jsonb_build_object(
        'totalCursos', (
          SELECT COUNT(DISTINCT o.cursoId)
          FROM oferta_planCapacitacion o
          WHERE o.planId = p.planId
        ),

        'totalOfertas', (
          SELECT COUNT(*)
          FROM oferta_planCapacitacion o
          WHERE o.planId = p.planId
        ),

        'totalCenacs', (
          SELECT COUNT(DISTINCT o.ubicacion)
          FROM oferta_planCapacitacion o
          WHERE o.planId = p.planId
        ),

        'cursosPendientes', (
          SELECT COUNT(DISTINCT c.cursoId)
          FROM oferta_planCapacitacion o
          INNER JOIN curso c ON c.cursoId = o.cursoId
          WHERE o.planId = p.planId
            AND c.tipoCurso = 'PENDIENTE'
        ),

        'totalAportes', (
          SELECT COUNT(*)
          FROM aportes_planCapacitacion a
          WHERE a.planId = p.planId
        ),

        'aportesBorrador', (
          SELECT COUNT(*)
          FROM aportes_planCapacitacion a
          WHERE a.planId = p.planId
            AND a.estado = 'BORRADOR'
        ),

        'aportesEnviados', (
          SELECT COUNT(*)
          FROM aportes_planCapacitacion a
          WHERE a.planId = p.planId
            AND a.estado = 'ENVIADA'
        ),

        'aportesAprobados', (
          SELECT COUNT(*)
          FROM aportes_planCapacitacion a
          WHERE a.planId = p.planId
            AND a.estado = 'APROBADA'
        ),

        'aportesRechazados', (
          SELECT COUNT(*)
          FROM aportes_planCapacitacion a
          WHERE a.planId = p.planId
            AND a.estado = 'RECHAZADA'
        )

      ) AS resumen

    FROM planCapacitacion p

    WHERE p.planId = $1
    `,
    [planId],
  );

  return result.rows[0] ?? null;
};

export const getOfertasByPlanId = async (planId) => {
  const db = Database.getInstance();

  const result = await db.query(
    `
    SELECT
      c.cursoId,
      c.codigoCurso,
      c.nombre AS nombrecurso,
      c.tipoCurso,
      c.horasPracticas,
      c.horasTeoria,
      c.generaDC3,

      COUNT(o.ofertaId)::INTEGER AS totalofertas,

      jsonb_agg(
        jsonb_build_object(
          'ofertaid', o.ofertaId,
          'consecutivo', o.consecutivo,
          'cenac', o.ubicacion,
          'fechainicio', o.fechaInicio,
          'fechatermino', o.fechaTermino,
          'duracion', o.duracion,
          'modalidad', o.modalidad,
          'inscritos', o.inscritos,
          'capacidad', o.capacidad,
          'estado', o.estadoOferta,
          'lleno', COALESCE(
            o.inscritos >= o.capacidad,
            FALSE
          )
        )
        ORDER BY o.fechaInicio, o.ubicacion
      ) AS ofertas

    FROM oferta_planCapacitacion o

    INNER JOIN curso c
      ON c.cursoId = o.cursoId

    WHERE o.planId = $1

    GROUP BY c.cursoId

    ORDER BY c.nombre, c.codigoCurso
    `,
    [planId],
  );

  return result.rows;
};

export const getAllPlanes = async (params = {}) => {
  const db = Database.getInstance();

  let baseQuery = "SELECT * FROM planCapacitacion";
  const conditions = [];
  const values = [];
  let paramCounter = 1;

  const camposPermitidos = [
    "fechaApertura",
    "fechaCierre",
    "validoHasta",
    "estado",
  ];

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

  // baseQuery += " ORDER BY nombre ASC";

  // 5. Ejecutar la consulta pasando el arreglo de valores de forma segura
  const planes = await db.query(baseQuery, values);

  return planes.rows;
};

export const getAportesByPlanId = async (planId, user) => {
  const db = Database.getInstance();

  const { rol, empleadoid } = user;

  let queryStr = `
    SELECT
      a.aporteId,
      a.planId,

      jsonb_build_object(
        'departamentoid', d.departamentoId,
        'nombre', d.nombre
      ) AS departamento,

      jsonb_build_object(
        'empleadoid', e.empleadoId,
        'nombres', e.nombres,
        'apellidos', e.apellidos
      ) AS responsable,

      a.fechaCreacion,
      a.fechaEnvio,
      a.fechaRevision,
      a.estado,
      a.motivoRechazo,

      resumen.totalcursos,
      resumen.totalofertas,
      resumen.totalempleados,
      resumen.totalasignaciones

    FROM aportes_planCapacitacion a

    INNER JOIN departamento d
      ON d.departamentoId = a.departamentoId

    INNER JOIN empleado e
      ON e.empleadoId = a.responsableId

    LEFT JOIN LATERAL (
      SELECT
        COUNT(DISTINCT o.cursoId)::INTEGER
          AS totalcursos,

        COUNT(DISTINCT ace.ofertaId)::INTEGER
          AS totalofertas,

        COUNT(DISTINCT ace.empleadoId)::INTEGER
          AS totalempleados,

        COUNT(*)::INTEGER
          AS totalasignaciones

      FROM aportacion_cursos_empleados ace

      INNER JOIN oferta_planCapacitacion o
        ON o.ofertaId = ace.ofertaId

      WHERE ace.aporteId = a.aporteId
    ) resumen ON TRUE

    WHERE a.planId = $1

    
    `;

  if (rol === "jefe-departamento") {
    queryStr += `
    AND ${jefeActualCondition("$2")}
    ORDER BY d.nombre
  `;

    const result = await db.query(queryStr, [planId, empleadoid]);

    return result.rows;
  }

  const result = await db.query(queryStr, [planId]);

  return result.rows;
};

export const createAporte = async (planId, responsableId, aporteData) => {
  const db = Database.getInstance();

  const { enviar, ofertas } = aporteData;

  const estado = enviar ? "ENVIADA" : "BORRADOR";

  return await db.transaction(async (client) => {
    // 1. Verificar que el plan existe y está abierto

    const planResult = await db.query(
      `
      SELECT
        planId,
        estado,
        validoHasta > NOW() AS vigente
      FROM planCapacitacion
      WHERE planId = $1
      FOR SHARE
      `,
      [planId],
      client,
    );

    if (planResult.rowCount === 0) {
      throw Object.assign(new Error("El plan de capacitación no existe"), {
        status: 404,
      });
    }

    const plan = planResult.rows[0];

    if (plan.estado !== "ABIERTO" || !plan.vigente) {
      throw Object.assign(
        new Error("El plan no está disponible para aportaciones"),
        { status: 409 },
      );
    }

    // 2. Obtener el departamento del responsable

    const departamentoResult = await db.query(
      `SELECT d.departamentoId
   FROM departamento d

   INNER JOIN plaza p
     ON p.departamentoId = d.departamentoId

   INNER JOIN puesto pu
     ON pu.puestoId = p.puestoId

   INNER JOIN empleado e
     ON e.plazaId = p.plazaId

   WHERE e.empleadoId = $1
     AND pu.nombrePuesto = 'JEFE DE DEPARTAMENTO'
     AND d.activo IS TRUE
     AND p.activo IS TRUE
     AND pu.activo IS TRUE
     AND e.activo IS TRUE

   FOR SHARE OF d, p, pu, e`,
      [responsableId],
      client,
    );

    if (departamentoResult.rowCount === 0) {
      throw Object.assign(
        new Error("El usuario no es responsable de un departamento"),
        { status: 403 },
      );
    }

    if (departamentoResult.rowCount > 1) {
      throw Object.assign(
        new Error("El usuario es responsable de múltiples departamentos"),
        { status: 409 },
      );
    }

    const departamentoId = departamentoResult.rows[0].departamentoid;

    // 3. Extraer identificadores únicos

    const ofertasId = ofertas.map((oferta) => oferta.ofertaId);

    const empleadosId = [
      ...new Set(ofertas.flatMap((oferta) => oferta.empleados)),
    ];

    // 4. Validar que las ofertas pertenecen al plan

    if (ofertasId.length > 0) {
      const ofertasResult = await db.query(
        `
        SELECT ofertaId
        FROM oferta_planCapacitacion
        WHERE planId = $1
          AND ofertaId = ANY($2::UUID[])
        FOR SHARE
        `,
        [planId, ofertasId],
        client,
      );

      if (ofertasResult.rowCount !== ofertasId.length) {
        throw Object.assign(
          new Error("Una o más ofertas no existen o no pertenecen al plan"),
          { status: 422 },
        );
      }
    }

    // 5. Validar que los empleados pertenecen al departamento

    if (empleadosId.length > 0) {
      const empleadosResult = await db.query(
        `
        SELECT e.empleadoId
        FROM empleado e

        INNER JOIN plaza p
          ON p.plazaId = e.plazaId

        WHERE p.departamentoId = $1
          AND e.empleadoId = ANY($2::UUID[])

        FOR SHARE OF e, p
        `,
        [departamentoId, empleadosId],
        client,
      );

      if (empleadosResult.rowCount !== empleadosId.length) {
        throw Object.assign(
          new Error(
            "Uno o más empleados no existen o no pertenecen al departamento",
          ),
          { status: 422 },
        );
      }
    }

    // 6. Crear la cabecera de la aportación

    const aporteResult = await db.query(
      `
  INSERT INTO aportes_planCapacitacion (
    planId,
    departamentoId,
    responsableId,
    estado,
    fechaEnvio
  )
  VALUES (
    $1,
    $2,
    $3,
    $4,
    CASE
      WHEN $5::BOOLEAN THEN NOW()
      ELSE NULL
    END
  )
  ON CONFLICT (planId, departamentoId)
  DO NOTHING
  RETURNING *
  `,
      [planId, departamentoId, responsableId, estado, enviar],
      client,
    );

    if (aporteResult.rowCount === 0) {
      throw Object.assign(
        new Error(
          "El departamento ya cuenta con una aportación para este plan",
        ),
        { status: 409 },
      );
    }

    const aporte = aporteResult.rows[0];

    // 7. Preparar los detalles de la aportación

    const detalles = ofertas.flatMap((oferta) =>
      oferta.empleados.map((empleadoId) => ({
        ofertaId: oferta.ofertaId,
        empleadoId,
      })),
    );

    // 8. Insertar los detalles de manera masiva

    if (detalles.length > 0) {
      await db.query(
        `
        INSERT INTO aportacion_cursos_empleados (
          aporteId,
          planId,
          empleadoId,
          ofertaId
        )
        SELECT
          $1::UUID,
          $2::UUID,
          detalle.empleadoId,
          detalle.ofertaId

        FROM UNNEST(
          $3::UUID[],
          $4::UUID[]
        ) AS detalle(empleadoId, ofertaId)
        `,
        [
          aporte.aporteid,
          planId,
          detalles.map((detalle) => detalle.empleadoId),
          detalles.map((detalle) => detalle.ofertaId),
        ],
        client,
      );
    }

    // 9. Retornar la aportación creada

    return {
      ...aporte,
      resumen: {
        totalofertas: ofertasId.length,
        totalempleados: empleadosId.length,
        totalasignaciones: detalles.length,
      },
    };
  });
};

export const getAporte = async (planId, aporteId, user) => {
  const db = Database.getInstance();

  const { rol, empleadoid } = user;

  const params = [planId, aporteId];

  let queryStr = `
    SELECT
      a.aporteId,
      a.planId,

      jsonb_build_object(
        'planid', p.planId,
        'fechaapertura', p.fechaApertura,
        'fechacierre', p.fechaCierre,
        'validohasta', p.validoHasta,
        'estado', p.estado
      ) AS plan,

      jsonb_build_object(
        'departamentoid', d.departamentoId,
        'nombre', d.nombre
      ) AS departamento,

      jsonb_build_object(
        'empleadoid', r.empleadoId,
        'nombres', r.nombres,
        'apellidos', r.apellidos,
        'rpe', r.rpe,
        'rtt', r.rtt
      ) AS responsable,

      a.fechaCreacion,
      a.fechaEnvio,
      a.fechaRevision,
      a.estado,
      a.motivoRechazo,

      jsonb_build_object(
        'totalcursos', resumen.totalcursos,
        'totalofertas', resumen.totalofertas,
        'totalempleados', resumen.totalempleados,
        'totalasignaciones', resumen.totalasignaciones
      ) AS resumen,

      COALESCE(detalle.ofertas, '[]'::jsonb) AS ofertas,

      EXISTS (
        SELECT 1
        FROM aportacion_cursos_empleados ace
        INNER JOIN oferta_planCapacitacion o
          ON o.ofertaId = ace.ofertaId
        WHERE ace.aporteId = a.aporteId
          AND o.planId <> a.planId
      ) AS ofertas_invalidas

    FROM aportes_planCapacitacion a

    INNER JOIN planCapacitacion p
      ON p.planId = a.planId

    INNER JOIN departamento d
      ON d.departamentoId = a.departamentoId

    INNER JOIN empleado r
      ON r.empleadoId = a.responsableId

    -- Resumen de la aportación

    LEFT JOIN LATERAL (
      SELECT
        COUNT(DISTINCT o.cursoId)::INTEGER
          AS totalcursos,

        COUNT(DISTINCT ace.ofertaId)::INTEGER
          AS totalofertas,

        COUNT(DISTINCT ace.empleadoId)::INTEGER
          AS totalempleados,

        COUNT(*)::INTEGER
          AS totalasignaciones

      FROM aportacion_cursos_empleados ace

      INNER JOIN oferta_planCapacitacion o
        ON o.ofertaId = ace.ofertaId

      WHERE ace.aporteId = a.aporteId
        AND o.planId = a.planId

    ) resumen ON TRUE

    -- Detalle de las ofertas

    LEFT JOIN LATERAL (
      SELECT
        jsonb_agg(
          jsonb_build_object(
            'ofertaid', o.ofertaId,
            'consecutivo', o.consecutivo,
            'ubicacion', o.ubicacion,
            'fechainicio', o.fechaInicio,
            'fechatermino', o.fechaTermino,
            'duracion', o.duracion,
            'modalidad', o.modalidad,
            'inscritos', o.inscritos,
            'capacidad', o.capacidad,
            'estadooferta', o.estadoOferta,
            'disponibles', o.capacidad - o.inscritos,

            'curso', jsonb_build_object(
              'cursoid', c.cursoId,
              'codigocurso', c.codigoCurso,
              'nombrecurso', c.nombre,
              'tipocurso', c.tipoCurso,
              'horaspracticas', c.horasPracticas,
              'horasteoria', c.horasTeoria,
              'generadc3', c.generaDC3,
              'activo', c.activo
            ),

            'totalempleados', participantes.totalempleados,

            'empleados', participantes.empleados
          )
          ORDER BY o.fechaInicio, c.nombre, o.ofertaId
        ) AS ofertas

      FROM oferta_planCapacitacion o

      INNER JOIN curso c
        ON c.cursoId = o.cursoId

      -- Empleados propuestos para cada oferta

      INNER JOIN LATERAL (
        SELECT
          COUNT(*)::INTEGER AS totalempleados,

          COALESCE(
            jsonb_agg(
              jsonb_build_object(
                'empleadoid', e.empleadoId,
                'nombres', e.nombres,
                'apellidos', e.apellidos,
                'rpe', e.rpe,
                'rtt', e.rtt,
                'fotourl', e.fotoUrl,
                'activo', e.activo,

                'plaza', CASE
                  WHEN pl.plazaId IS NOT NULL THEN
                    jsonb_build_object(
                      'plazaid', pl.plazaId,
                      'noplaza', pl.noPlaza
                    )
                  ELSE NULL
                END,

                'puesto', CASE
                  WHEN pu.puestoId IS NOT NULL THEN
                    jsonb_build_object(
                      'puestoid', pu.puestoId,
                      'nombrepuesto', pu.nombrePuesto
                    )
                  ELSE NULL
                END
              )
              ORDER BY e.apellidos, e.nombres
            ),
            '[]'::jsonb
          ) AS empleados

        FROM aportacion_cursos_empleados ace

        INNER JOIN empleado e
          ON e.empleadoId = ace.empleadoId

        LEFT JOIN plaza pl
          ON pl.plazaId = e.plazaId

        LEFT JOIN puesto pu
          ON pu.puestoId = pl.puestoId

        WHERE ace.aporteId = a.aporteId
          AND ace.ofertaId = o.ofertaId

      ) participantes ON participantes.totalempleados > 0

      WHERE o.planId = a.planId

        AND EXISTS (
          SELECT 1
          FROM aportacion_cursos_empleados ace
          WHERE ace.aporteId = a.aporteId
            AND ace.ofertaId = o.ofertaId
        )

    ) detalle ON TRUE

    WHERE a.planId = $1
      AND a.aporteId = $2
  `;

  if (rol === "jefe-departamento") {
    queryStr += `
    AND ${jefeActualCondition("$3")}
  `;

    params.push(empleadoid);
  }

  const result = await db.query(queryStr, params);

  if (result.rowCount === 0) {
    throw new AppError(
      "aporte_service",
      "Aportación no encontrada para este plan de capacitación",
      404,
    );
  }

  const { ofertas_invalidas, ...aporte } = result.rows[0];

  if (ofertas_invalidas) {
    throw new AppError(
      "aporte_service",
      "La aportación contiene ofertas que no pertenecen al plan",
      409,
    );
  }

  return aporte;
};

export const aprobarAporte = async (planId, aporteId) => {
  const db = Database.getInstance();
  console.log("intento");

  const result = await db.query(
    `UPDATE aportes_planCapacitacion
     SET
       estado = 'APROBADA',
       fechaRevision = NOW(),
       motivoRechazo = NULL

     WHERE planId = $1
       AND aporteId = $2
       AND estado = 'ENVIADA'

     RETURNING *`,
    [planId, aporteId],
  );

  if (result.rowCount === 0) {
    throw new AppError(
      "aporte_service",
      "La aportación no existe o no se encuentra pendiente de revisión",
      409,
    );
  }

  return result.rows[0];
};

export const rechazarAporte = async (planId, aporteId, data) => {
  const { motivoRechazo } = data;

  const db = Database.getInstance();

  return db.transaction(async (client) => {
    // 1. Verificar que la aportación exista
    // y pertenezca al plan de capacitación

    const aporteResult = await db.query(
      `SELECT aporteId, estado
       FROM aportes_planCapacitacion
       WHERE planId = $1
         AND aporteId = $2
       FOR UPDATE`,
      [planId, aporteId],
      client,
    );

    if (aporteResult.rowCount === 0) {
      throw new AppError(
        "aporte_service",
        "La aportación no existe en este plan de capacitación",
        404,
      );
    }

    const aporte = aporteResult.rows[0];

    // 2. Validar transición de estado

    if (aporte.estado !== "ENVIADA") {
      throw new AppError(
        "aporte_service",
        `No se puede rechazar una aportación en estado ${aporte.estado}`,
        409,
      );
    }

    // 3. Rechazar aportación

    const result = await db.query(
      `UPDATE aportes_planCapacitacion
       SET
         estado = 'RECHAZADA',
         fechaRevision = NOW(),
         motivoRechazo = $3
       WHERE planId = $1
         AND aporteId = $2
         AND estado = 'ENVIADA'
       RETURNING *`,
      [planId, aporteId, motivoRechazo],
      client,
    );

    return result.rows[0];
  });
};

export const updateAporte = async (planId, aporteId, aporteData, user) => {
  const db = Database.getInstance();

  console.log(planId, aporteId, aporteData, user);

  const { enviar, ofertas } = aporteData;
  const { rol, empleadoid } = user;

  if (rol !== "jefe-departamento") {
    throw new AppError(
      "aporte_service",
      "No tienes permisos para editar esta aportación",
      403,
    );
  }

  return db.transaction(async (client) => {
    // ==========================================
    // 1. VALIDAR PLAN DE CAPACITACIÓN
    // ==========================================

    const planResult = await db.query(
      `SELECT
        planId,
        estado,
        validoHasta,
        validoHasta > NOW() AS vigente

       FROM planCapacitacion

       WHERE planId = $1

       FOR SHARE`,
      [planId],
      client,
    );

    if (planResult.rowCount === 0) {
      throw new AppError(
        "aporte_service",
        "El plan de capacitación no existe",
        404,
      );
    }

    const plan = planResult.rows[0];

    if (plan.estado !== "ABIERTO" || !plan.vigente) {
      throw new AppError(
        "aporte_service",
        "El plan de capacitación no admite modificaciones",
        409,
      );
    }

    // ==========================================
    // 2. VALIDAR APORTACIÓN
    // ==========================================

    const aporteResult = await db.query(
      `SELECT
        a.aporteId,
        a.departamentoId,
        a.responsableId,
        a.estado

       FROM aportes_planCapacitacion a

       WHERE a.planId = $1
         AND a.aporteId = $2

       FOR UPDATE`,
      [planId, aporteId],
      client,
    );

    if (aporteResult.rowCount === 0) {
      throw new AppError("aporte_service", "La aportación no existe", 404);
    }

    const aporte = aporteResult.rows[0];

    // ==========================================
    // 3. VALIDAR JEFE ACTUAL DEL DEPARTAMENTO
    // ==========================================

    const responsableResult = await db.query(
      `SELECT e.empleadoId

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
      [empleadoid, aporte.departamentoid],
      client,
    );

    if (responsableResult.rowCount === 0) {
      throw new AppError(
        "aporte_service",
        "No eres el responsable actual de este departamento",
        403,
      );
    }

    // ==========================================
    // 4. VALIDAR ESTADO DE LA APORTACIÓN
    // ==========================================

    const estadosEditables = ["BORRADOR", "RECHAZADA"];

    if (!estadosEditables.includes(aporte.estado)) {
      throw new AppError(
        "aporte_service",
        `No se puede editar una aportación en estado ${aporte.estado}`,
        409,
      );
    }

    // ==========================================
    // 5. OBTENER OFERTAS Y EMPLEADOS ÚNICOS
    // ==========================================

    const ofertaIds = [...new Set(ofertas.map((oferta) => oferta.ofertaId))];

    const empleadoIds = [
      ...new Set(ofertas.flatMap((oferta) => oferta.empleados)),
    ];

    if (enviar && (ofertaIds.length === 0 || empleadoIds.length === 0)) {
      throw new AppError(
        "aporte_service",
        "Debes proponer al menos una asignación para enviar la aportación",
        400,
      );
    }

    // ==========================================
    // 6. VALIDAR OFERTAS
    // ==========================================

    const ofertasResult = await db.query(
      `SELECT ofertaId

       FROM oferta_planCapacitacion

       WHERE planId = $1
         AND ofertaId = ANY($2::UUID[])

       FOR SHARE`,
      [planId, ofertaIds],
      client,
    );

    if (ofertasResult.rowCount !== ofertaIds.length) {
      throw new AppError(
        "aporte_service",
        "Una o más ofertas no existen o no pertenecen al plan de capacitación",
        400,
      );
    }

    // ==========================================
    // 7. VALIDAR EMPLEADOS
    // ==========================================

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
      [empleadoIds, aporte.departamentoid],
      client,
    );

    if (empleadosResult.rowCount !== empleadoIds.length) {
      throw new AppError(
        "aporte_service",
        "Uno o más empleados están inactivos o no pertenecen al departamento",
        400,
      );
    }

    // ==========================================
    // 8. ELIMINAR ASIGNACIONES ANTERIORES
    // ==========================================

    await db.query(
      `DELETE FROM aportacion_cursos_empleados
       WHERE aporteId = $1`,
      [aporteId],
      client,
    );

    // ==========================================
    // 9. PREPARAR NUEVAS ASIGNACIONES
    // ==========================================

    const asignaciones = new Map();

    for (const oferta of ofertas) {
      for (const empleadoId of oferta.empleados) {
        const key = `${oferta.ofertaId}:${empleadoId}`;

        asignaciones.set(key, {
          ofertaId: oferta.ofertaId,
          empleadoId,
        });
      }
    }

    const nuevasAsignaciones = [...asignaciones.values()];

    // ==========================================
    // 10. INSERTAR NUEVAS ASIGNACIONES
    // ==========================================

    if (nuevasAsignaciones.length > 0) {
      const ofertasAsignadasIds = nuevasAsignaciones.map(
        (asignacion) => asignacion.ofertaId,
      );

      const empleadosAsignadosIds = nuevasAsignaciones.map(
        (asignacion) => asignacion.empleadoId,
      );

      await db.query(
        `INSERT INTO aportacion_cursos_empleados (
      aporteId,
      planId,
      ofertaId,
      empleadoId
    )
    SELECT
      $1::UUID,
      $2::UUID,
      asignaciones.ofertaId,
      asignaciones.empleadoId
    FROM UNNEST(
      $3::UUID[],
      $4::UUID[]
    ) AS asignaciones(ofertaId, empleadoId)`,
        [aporteId, planId, ofertasAsignadasIds, empleadosAsignadosIds],
        client,
      );
    }

    // ==========================================
    // 11. ACTUALIZAR APORTACIÓN
    // ==========================================

    const nuevoEstado = enviar ? "ENVIADA" : "BORRADOR";

    const result = await db.query(
      `UPDATE aportes_planCapacitacion

   SET
     estado = $3::VARCHAR(20),

     fechaEnvio = CASE
       WHEN $3::VARCHAR(20) = 'ENVIADA' THEN NOW()
       ELSE NULL
     END,

     fechaRevision = NULL,
     motivoRechazo = NULL,
     responsableId = $4

   WHERE planId = $1
     AND aporteId = $2

   RETURNING *`,
      [planId, aporteId, nuevoEstado, empleadoid],
      client,
    );

    return result.rows[0];
  });
};
