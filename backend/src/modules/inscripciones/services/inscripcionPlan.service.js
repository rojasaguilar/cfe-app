import * as repository from "../repositories/inscripcionPlan.repository.js";

import {
  EstadoAnalisisInscripcion as Estado,
  IncidenciaInscripcion as Incidencia,
} from "../constants/inscripcion.constants.js";

import { Database } from "../../../config/Database.js";

import { validarInscripcionPlan } from "../utils/validarInscripcionPlan.js";

import {
  obtenerEmpleadosPorIds,
  obtenerEmpleadosPorRPE,
} from "./../../empleados/empleado.repository.js";
import { obtenerCursosPorIds } from "./../../cursos/cursos.repository.js";
import { obtenerOfertasPorIds } from "./../../planCapacitacion/ofertasPlan.repository.js";

import {
  valoresUnicos,
  indexarPor,
  agruparPor,
  crearClaveParticipacion,
  crearClaveInscripcion,
  crearIncidencia,
  crearResumen,
} from "../utils/inscripcion.utils.js";

import { resolverOferta } from "../utils/resolverOferta.js";

import { homologarModalidad } from "../utils/homologarModalidad.js";

import { AppError } from "./../../../utils/error.js";

const analizarEmpleado = ({
  empleadoCSV,
  grupo,
  curso,
  ofertas,
  empleadosMap,
  participaciones,
  existentesMap,
  procesados,
}) => {
  const empleado = empleadosMap.get(empleadoCSV.rpe);

  const resultado = {
    rpe: empleadoCSV.rpe,
    empleadoId: empleado?.empleadoid ?? null,
    nombres: empleado?.nombres ?? null,
    apellidos: empleado?.apellidos ?? null,
    departamento: empleado?.departamento ?? null,
    puesto: empleado?.puesto ?? null,
    ofertaId: null,
    modalidad: null,
    ubicacion: null,
    planificado: null,
    estado: Estado.NO_ELEGIBLE,
    incidencias: [],
    ofertasCandidatas: [],
  };

  if (!empleado) {
    resultado.incidencias.push(
      crearIncidencia(
        Incidencia.EMPLEADO_NO_ENCONTRADO,
        "No existe un empleado con el RPE proporcionado.",
      ),
    );
  } else if (empleado.activo !== true) {
    resultado.incidencias.push(
      crearIncidencia(
        Incidencia.EMPLEADO_INACTIVO,
        "El empleado se encuentra inactivo.",
      ),
    );
  }

  if (!curso) {
    resultado.incidencias.push(
      crearIncidencia(
        Incidencia.CURSO_NO_ENCONTRADO,
        "El código del curso no existe en el catálogo.",
      ),
    );
  } else if (!curso.activo) {
    resultado.incidencias.push(
      crearIncidencia(
        Incidencia.CURSO_INACTIVO,
        "El curso se encuentra inactivo.",
      ),
    );
  } else if (ofertas.length === 0) {
    resultado.incidencias.push(
      crearIncidencia(
        Incidencia.CURSO_FUERA_DEL_PLAN,
        "El curso no pertenece al plan seleccionado.",
      ),
    );
  }

  if (resultado.incidencias.length > 0) {
    return resultado;
  }

  const clave = crearClaveInscripcion(
    empleado.empleadoid,
    curso.cursoid,
    grupo.fechaInicio,
  );

  const existente = existentesMap.get(clave);

  if (existente) {
    const ofertaExistente = ofertas.find(
      (oferta) => oferta.ofertaid === existente.ofertaid,
    );

    if (
      existente.tipoprogramacion !== "D" ||
      !ofertaExistente
    ) {
      resultado.estado = Estado.NO_ELEGIBLE;
      resultado.kardexId = existente.kardexid;

      resultado.incidencias.push(
        crearIncidencia(
          Incidencia.CONFLICTO_INSCRIPCION,
          "Existe un registro en kardex para el mismo empleado, curso y fecha, pero su origen no corresponde al plan seleccionado.",
        ),
      );

      return resultado;
    }

    resultado.estado = Estado.EXISTENTE;
    resultado.kardexId = existente.kardexid;
    resultado.estadoCurso = existente.estadocurso;
    resultado.ofertaId = existente.ofertaid;
    resultado.modalidad = existente.modalidad ?? null;
    resultado.ubicacion = existente.ubicacion ?? null;

    resultado.planificado = participaciones.has(
      crearClaveParticipacion(
        empleado.empleadoid,
        existente.ofertaid,
      ),
    );

    resultado.incidencias.push(
      crearIncidencia(
        Incidencia.INSCRIPCION_EXISTENTE,
        "El empleado ya tiene registrada esta inscripción.",
      ),
    );

    return resultado;
  }

  if (procesados.has(clave)) {
    resultado.incidencias.push(
      crearIncidencia(
        Incidencia.DUPLICADO_EN_ARCHIVO,
        "La inscripción aparece más de una vez en el archivo.",
      ),
    );

    return resultado;
  }

  procesados.add(clave);

  const resolucion = resolverOferta({
    ofertas,
    grupo,
    empleadoId: empleado.empleadoid,
    participaciones,
  });

  resultado.ofertasCandidatas =
    resolucion.ofertasCandidatas;

  resultado.incidencias.push(
    ...resolucion.incidencias,
  );

  if (!resolucion.oferta) {
    resultado.estado = resolucion.requiereRevision
      ? Estado.PENDIENTE_REVISION
      : Estado.NO_ELEGIBLE;

    return resultado;
  }

  const oferta = resolucion.oferta;

  resultado.ofertaId = oferta.ofertaId;
  resultado.planificado = oferta.planificado;
  resultado.ubicacion = oferta.ubicacion;

  const modalidad = homologarModalidad(
    grupo.modalidad,
    oferta.modalidad,
  );

  resultado.modalidad = modalidad.modalidad;

  if (modalidad.incidencia) {
    resultado.incidencias.push(modalidad.incidencia);
  }

  if (!oferta.puedeInscribir || modalidad.modalidad === null) {
    resultado.estado = Estado.NO_ELEGIBLE;

    resultado.incidencias = [
      ...new Map(
        [
          ...resultado.incidencias,
          ...oferta.incidencias,
        ].map((incidencia) => [
          incidencia.codigo,
          incidencia,
        ]),
      ).values(),
    ];

    return resultado;
  }

  if (!resultado.planificado) {
    resultado.incidencias.push(
      crearIncidencia(
        Incidencia.EMPLEADO_NO_PLANIFICADO,
        "El empleado no fue contemplado en las aportaciones aprobadas para esta oferta.",
      ),
    );
  }

  if (
    resolucion.requiereRevision ||
    modalidad.requiereRevision
  ) {
    resultado.estado = Estado.PENDIENTE_REVISION;

    return resultado;
  }

  resultado.estado = resultado.planificado
    ? Estado.VALIDO
    : Estado.NO_PLANIFICADO;

  return resultado;
};
export const analizarInscripcionesPlan = async (data) => {
  const { planId, cursos } = data;

  const plan = await repository.obtenerPlan(planId);

  if (!plan) {
    throw new AppError(
      "inscripcion_service",
      "El plan de capacitación no existe",
      404,
    );
  }

  if (plan.estado === "CANCELADO") {
    throw new AppError(
      "inscripcion_service",
      "No se pueden realizar inscripciones en un plan cancelado",
      409,
    );
  }

  const rpes = valoresUnicos(
    cursos.flatMap((curso) => curso.empleados.map((empleado) => empleado.rpe)),
  );

  const codigosCursos = valoresUnicos(cursos.map((curso) => curso.codigoCurso));

  const fechasInicio = valoresUnicos(cursos.map((curso) => curso.fechaInicio));

  const [empleadosDB, cursosDB] = await Promise.all([
    obtenerEmpleadosPorRPE(rpes),
    repository.obtenerCursosPorCodigo(codigosCursos),
  ]);

  const empleadosIds = empleadosDB.map((empleado) => empleado.empleadoid);

  const cursosIds = cursosDB.map((curso) => curso.cursoid);

  const [ofertasDB, existentesDB] = await Promise.all([
    repository.obtenerOfertasDelPlan(planId, cursosIds),

    repository.obtenerInscripcionesExistentes(
      empleadosIds,
      cursosIds,
      fechasInicio,
    ),
  ]);

  const ofertasIds = ofertasDB.map((oferta) => oferta.ofertaid);

  const participacionesDB = await repository.obtenerParticipacionesPlanificadas(
    planId,
    empleadosIds,
    ofertasIds,
  );

  const empleadosMap = indexarPor(empleadosDB, (empleado) => empleado.rpe);

  const cursosMap = indexarPor(cursosDB, (curso) => curso.codigocurso);

  const ofertasMap = agruparPor(ofertasDB, (oferta) => oferta.cursoid);

  const existentesMap = indexarPor(existentesDB, (inscripcion) =>
    crearClaveInscripcion(
      inscripcion.empleadoid,
      inscripcion.cursoid,
      inscripcion.fechainiciocurso,
    ),
  );

  const participaciones = new Set(
    participacionesDB.map((participacion) =>
      crearClaveParticipacion(participacion.empleadoid, participacion.ofertaid),
    ),
  );

  const procesados = new Set();

  const cursosAnalizados = cursos.map((grupo, index) => {
    const curso = cursosMap.get(grupo.codigoCurso);

    const ofertas = curso ? (ofertasMap.get(curso.cursoid) ?? []) : [];

    const empleadosAnalizados = grupo.empleados.map(
      (empleadoCSV, empleadoIndex) => ({
        analisisId: `${index}-${empleadoIndex}`,

        ...analizarEmpleado({
          empleadoCSV,
          grupo,
          curso,
          ofertas,
          empleadosMap,
          participaciones,
          existentesMap,
          procesados,
        }),
      }),
    );

    return {
      grupoId: index,
      cursoId: curso?.cursoid ?? null,
      codigoCurso: grupo.codigoCurso,
      nombreCurso: curso?.nombrecurso ?? null,
      tipoCurso: curso?.tipocurso ?? null,
      fechaInicio: grupo.fechaInicio,
      fechaTerminoProgramada: grupo.fechaTerminoProgramada,
      modalidadCSV: grupo.modalidad,
      ubicacion: grupo.ubicacion,

      perteneceAlPlan: ofertas.length > 0,

      resumen: crearResumen(empleadosAnalizados),

      empleados: empleadosAnalizados,
    };
  });

  const todasLasInscripciones = cursosAnalizados.flatMap(
    (curso) => curso.empleados,
  );

  return {
    planId: plan.planid,
    estadoPlan: plan.estado,

    resumen: {
      totalGrupos: cursosAnalizados.length,
      totalCursos: codigosCursos.length,
      ...crearResumen(todasLasInscripciones),
    },

    cursos: cursosAnalizados,
  };
};

export const confirmarInscripcionesPlan = async (data) => {
  const db = Database.getInstance();

  const planId = data.planId.toLowerCase();

  const inscripciones = data.inscripciones.map((inscripcion) => ({
    ...inscripcion,
    empleadoId: inscripcion.empleadoId.toLowerCase(),
    cursoId: inscripcion.cursoId.toLowerCase(),
    ofertaId: inscripcion.ofertaId.toLowerCase(),
  }));

  try {
    return await db.transaction(async (client) => {
      const plan = await repository.obtenerPlan(planId, client);

      if (!plan) {
        throw new AppError(
          "inscripcion_service",
          "El plan de capacitación no existe",
          404,
        );
      }

      if (plan.estado === "CANCELADO") {
        throw new AppError(
          "inscripcion_service",
          "No se pueden realizar inscripciones en un plan cancelado",
          409,
        );
      }

      const empleadosIds = valoresUnicos(
        inscripciones.map((inscripcion) => inscripcion.empleadoId),
      );

      const cursosIds = valoresUnicos(
        inscripciones.map((inscripcion) => inscripcion.cursoId),
      );

      const ofertasIds = valoresUnicos(
        inscripciones.map((inscripcion) => inscripcion.ofertaId),
      );

      const fechasInicio = valoresUnicos(
        inscripciones.map((inscripcion) => inscripcion.fechaInicio),
      );

      const empleadosDB = await obtenerEmpleadosPorIds(empleadosIds, client);

      const cursosDB = await obtenerCursosPorIds(cursosIds, client);

      const ofertasDB = await obtenerOfertasPorIds(planId, ofertasIds, client);

      const participacionesDB =
        await repository.obtenerParticipacionesPlanificadas(
          planId,
          empleadosIds,
          ofertasIds,
          client,
        );

      const existentesDB = await repository.obtenerInscripcionesExistentes(
        empleadosIds,
        cursosIds,
        fechasInicio,
        client,
      );

      const empleadosMap = indexarPor(
        empleadosDB,
        (empleado) => empleado.empleadoid,
      );

      const cursosMap = indexarPor(cursosDB, (curso) => curso.cursoid);

      const ofertasMap = indexarPor(ofertasDB, (oferta) => oferta.ofertaid);

      const existentesMap = indexarPor(existentesDB, (inscripcion) =>
        crearClaveInscripcion(
          inscripcion.empleadoid,
          inscripcion.cursoid,
          inscripcion.fechainiciocurso,
        ),
      );

      const participaciones = new Set(
        participacionesDB.map((participacion) =>
          crearClaveParticipacion(
            participacion.empleadoid,
            participacion.ofertaid,
          ),
        ),
      );

      const procesados = new Set();

      const inscripcionesValidas = [];
      const inscripcionesInvalidas = [];

      for (const [index, inscripcion] of inscripciones.entries()) {
        const resultado = validarInscripcionPlan({
          inscripcion,
          empleadosMap,
          cursosMap,
          ofertasMap,
          existentesMap,
          participaciones,
          procesados,
        });

        if (!resultado.valido) {
          inscripcionesInvalidas.push({
            index,
            empleadoId: inscripcion.empleadoId,
            cursoId: inscripcion.cursoId,
            ofertaId: inscripcion.ofertaId,
            fechaInicio: inscripcion.fechaInicio,
            incidencias: resultado.incidencias,
          });

          continue;
        }

        inscripcionesValidas.push(resultado);
      }

      if (inscripcionesInvalidas.length > 0) {
        const error = new AppError(
          "inscripcion_service",
          "Una o más inscripciones seleccionadas no son válidas",
          422,
        );

        error.details = {
          totalSolicitadas: inscripciones.length,
          totalValidas: inscripcionesValidas.length,
          totalInvalidas: inscripcionesInvalidas.length,
          inscripcionesInvalidas,
        };

        throw error;
      }

      const registros = await repository.insertarInscripcionesPlan(
        inscripcionesValidas.map((resultado) => resultado.inscripcion),
        client,
      );

      if (registros.length !== inscripcionesValidas.length) {
        throw new AppError(
          "inscripcion_plan_service",
          "No fue posible registrar todas las inscripciones solicitadas.",
          409,
        );
      }

      const totalPlanificados = inscripcionesValidas.filter(
        (resultado) => resultado.planificado,
      ).length;

      const totalNoPlanificados =
        inscripcionesValidas.length - totalPlanificados;

      const totalDiscrepanciasAceptadas = inscripcionesValidas.filter(
        (resultado) => resultado.discrepanciasAceptadas,
      ).length;

      return {
        planId,

        resumen: {
          totalSolicitadas: inscripciones.length,
          totalRegistradas: registros.length,
          totalEmpleados: empleadosIds.length,
          totalCursos: cursosIds.length,
          totalOfertas: ofertasIds.length,
          totalPlanificados,
          totalNoPlanificados,
          totalDiscrepanciasAceptadas,
        },

        inscripciones: registros,
      };
    });
  } catch (error) {
    if (
      error.code === "23505" &&
      error.constraint?.toLowerCase() === "uq_iniciocurso_curso_empleado"
    ) {
      throw new AppError(
        "inscripcion_service",
        "Una de las inscripciones ya fue registrada. Realiza nuevamente el análisis.",
        409,
      );
    }

    throw error;
  }
};
