import { eventEmitter } from "../../events/eventEmmiter.js";
import { Database } from "../../config/Database.js";
import { AppError } from "../../utils/error.js";

import { getDepa } from "../departamentos/depa.service.js";
import { getPuesto } from "../puestos/puesto.service.js";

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

    // ==========================================
    // 5. CREAR APORTACIONES POR DEPARTAMENTO
    // ==========================================

    // const aportes = await db.query(
    //   `
    //     INSERT INTO aportes_planCapacitacion (
    //       planId,
    //       departamentoId,
    //       responsableId
    //     )
    //     SELECT
    //       $1::uuid,
    //       d.departamentoId,
    //       d.responsableId
    //     FROM departamento d
    //     INNER JOIN empleado e
    //       ON e.empleadoId = d.responsableId
    //     WHERE d.activo = TRUE
    //       AND e.activo = TRUE
    //     RETURNING
    //       aporteId,
    //       departamentoId,
    //       responsableId,
    //       estado
    //   `,
    //   [plan.planid],
    //   client,
    // );

    // ==========================================
    // 6. CONSTRUIR RESPUESTA
    // ==========================================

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

export const getAportesByPlanId = async (planId) => {
  const db = Database.getInstance();

  const result = await db.query(
    `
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

      (
        SELECT COUNT(DISTINCT ace.cursoId)::INTEGER
        FROM aportacion_cursos_empleados ace
        WHERE ace.aporteId = a.aporteId
      ) AS totalcursos,

      (
        SELECT COUNT(DISTINCT ace.empleadoId)::INTEGER
        FROM aportacion_cursos_empleados ace
        WHERE ace.aporteId = a.aporteId
      ) AS totalempleados

    FROM aportes_planCapacitacion a

    INNER JOIN departamento d
      ON d.departamentoId = a.departamentoId

    INNER JOIN empleado e
      ON e.empleadoId = a.responsableId

    WHERE a.planId = $1

    ORDER BY d.nombre
    `,
    [planId],
  );

  return result.rows;
};

// --- ACTUALIZAR (Update) ---
export const updatePlaza = async (plazaId, plazaData) => {
  if (!plazaId) {
    throw new AppError(
      "plaza_service",
      "Por favor, proporciona los datos para actualizar.",
      400,
    );
  }

  if (!plazaData) {
    throw new AppError(
      "plaza_service",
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
      "plaza_service",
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
      "plaza_service",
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
