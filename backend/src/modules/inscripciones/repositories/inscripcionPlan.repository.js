import { Database } from "./../../../config/Database.js";

export const obtenerPlan = async (planId, client) => {
  const db = Database.getInstance();

  const result = await db.query(
    `SELECT
        planId,
        estado,
        fechaApertura,
        fechaCierre,
        validoHasta
     FROM planCapacitacion
     WHERE planId = $1
     ${client ? "FOR SHARE" : ""}`,
    [planId],
    client,
  );

  return result.rows[0] ?? null;
};

export const obtenerCursosPorCodigo = async (codigos, client) => {
  const db = Database.getInstance();

  const result = await db.query(
    `SELECT
        cursoId,
        codigoCurso,
        nombre AS nombreCurso,
        tipoCurso,
        activo
     FROM curso
     WHERE codigoCurso = ANY($1::VARCHAR[])`,
    [codigos],
    client,
  );

  return result.rows;
};

export const obtenerOfertasDelPlan = async (planId, cursosIds, client) => {
  const db = Database.getInstance();

  const result = await db.query(
    `SELECT
        ofertaId,
        planId,
        cursoId,
        consecutivo,
        ubicacion,
        fechaInicio::TEXT AS fechaInicio,
        fechaTermino::TEXT AS fechaTermino,
        modalidad,
        duracion,
        capacidad,
        inscritos,
        estadoOferta
     FROM oferta_planCapacitacion
     WHERE planId = $1
       AND cursoId = ANY($2::UUID[])
     ORDER BY fechaInicio, consecutivo`,
    [planId, cursosIds],
    client,
  );

  return result.rows;
};

export const obtenerParticipacionesPlanificadas = async (
  planId,
  empleadosIds,
  ofertasIds,
  client,
) => {
  const db = Database.getInstance();

  const result = await db.query(
    `SELECT DISTINCT
        ace.empleadoId,
        ace.ofertaId
     FROM aportacion_cursos_empleados ace
     INNER JOIN aportes_planCapacitacion ap
        ON ap.aporteId = ace.aporteId
       AND ap.planId = ace.planId
     WHERE ace.planId = $1
       AND ap.estado = 'APROBADA'
       AND ace.empleadoId = ANY($2::UUID[])
       AND ace.ofertaId = ANY($3::UUID[])`,
    [planId, empleadosIds, ofertasIds],
    client,
  );

  return result.rows;
};

export const obtenerInscripcionesExistentes = async (
  empleadosIds,
  cursosIds,
  fechasInicio,
  client,
) => {
  const db = Database.getInstance();

  const result = await db.query(
    `SELECT
        kardexId,
        empleadoId,
        cursoId,
        ofertaId,
        fechaInicioCurso::TEXT AS fechaInicioCurso,
        estadoCurso,
        tipoProgramacion
     FROM kardex
     WHERE empleadoId = ANY($1::UUID[])
       AND cursoId = ANY($2::UUID[])
       AND fechaInicioCurso = ANY($3::DATE[])`,
    [empleadosIds, cursosIds, fechasInicio],
    client,
  );

  return result.rows;
};

export const insertarInscripcionesPlan = async (inscripciones, client) => {
  const db = Database.getInstance();

  const result = await db.query(
    `INSERT INTO kardex (
        empleadoId,
        cursoId,
        ofertaId,
        fechaInicioCurso,
        fechaTerminoProgramada,
        estadoCurso,
        tipoProgramacion,
        modalidad,
        ubicacion
     )
     SELECT
        i."empleadoId",
        i."cursoId",
        i."ofertaId",
        i."fechaInicio",
        i."fechaTerminoProgramada",
        'INSCRITO',
        'D',
        i.modalidad,
        o.ubicacion
     FROM JSONB_TO_RECORDSET($1::JSONB) AS i (
        "empleadoId" UUID,
        "cursoId" UUID,
        "ofertaId" UUID,
        "fechaInicio" DATE,
        "fechaTerminoProgramada" DATE,
        modalidad VARCHAR(40)
     )
     INNER JOIN oferta_planCapacitacion o
        ON o.ofertaId = i."ofertaId"
        AND o.cursoId = i."cursoId"
     RETURNING
        kardexId,
        empleadoId,
        cursoId,
        ofertaId,
        fechaInicioCurso::TEXT AS fechaInicioCurso,
        fechaTerminoProgramada::TEXT AS fechaTerminoProgramada,
        estadoCurso,
        tipoProgramacion,
        modalidad,
        ubicacion`,
    [JSON.stringify(inscripciones)],
    client,
  );

  return result.rows;
};
