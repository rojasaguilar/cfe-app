import { Database } from "../../../config/Database.js";
import { AppError } from "../../../utils/error.js";

import { obtenerNecesidadesAprobadas } from "../repositories/inscripcionNecesidad.repository.js";

import { construirResumenNecesidad } from "../utils/coberturaNecesidad.js";

import { EstadoCoberturaNecesidad as Estado } from "../constants/inscripcion.constants.js";

import {
  obtenerNecesidadPorId,
  obtenerParticipantesNecesidad,
  obtenerInscripcionesNecesidad,
  obtenerEmpleadosSeleccionados,
  obtenerConflictosInscripcionNecesidad,
  bloquearCursoNecesidad,
  bloquearEmpleadosNecesidad,
  insertarInscripcionesNecesidad,
} from "../repositories/inscripcionNecesidad.repository.js";

import { construirDetalleNecesidad } from "../utils/construirDetalleNecesidad.js";

import { validarInscripcionNecesidad } from "../utils/validarInscripcionNecesidad.js";

import { validarNecesidadParaInscripcion } from "../utils/validarNecesidadParaInscripcion.js";

import { EstadoAnalisisInscripcion } from "../constants/inscripcion.constants.js";

export const getNecesidadesInscripcion = async () => {
  const db = Database.getInstance();

  const necesidades = await obtenerNecesidadesAprobadas(db);

  const resultado = necesidades.map((necesidad) => {
    const resumen = construirResumenNecesidad(necesidad.resumen);

    const puedeInscribir =
      Boolean(necesidad.curso?.cursoId) &&
      necesidad.curso?.activo === true &&
      resumen.totalElegibles > 0;

    return {
      ...necesidad,
      puedeInscribir,
      resumen,
    };
  });

  const resumen = {
    totalNecesidades: resultado.length,

    sinParticipantes: 0,
    sinInscripciones: 0,
    parcialmenteInscritas: 0,
    totalmenteInscritas: 0,

    disponiblesParaInscripcion: 0,

    totalPropuestos: 0,
    totalInscritos: 0,
    totalPendientes: 0,
    totalElegibles: 0,
    totalAprobados: 0,
  };

  for (const necesidad of resultado) {
    const metricas = necesidad.resumen;

    switch (metricas.estadoInscripciones) {
      case Estado.SIN_PARTICIPANTES:
        resumen.sinParticipantes++;
        break;

      case Estado.SIN_INSCRIPCIONES:
        resumen.sinInscripciones++;
        break;

      case Estado.PARCIALMENTE_INSCRITA:
        resumen.parcialmenteInscritas++;
        break;

      case Estado.TOTALMENTE_INSCRITA:
        resumen.totalmenteInscritas++;
        break;
    }

    if (necesidad.puedeInscribir) {
      resumen.disponiblesParaInscripcion++;
    }

    resumen.totalPropuestos += metricas.totalPropuestos;

    resumen.totalInscritos += metricas.totalInscritos;

    resumen.totalPendientes += metricas.totalPendientes;

    resumen.totalElegibles += metricas.totalElegibles;

    resumen.totalAprobados += metricas.totalAprobados;
  }

  return {
    resumen,
    necesidades: resultado,
  };
};

export const getNecesidadInscripcionById = async (necesidadId) => {
  const db = Database.getInstance();

  const necesidad = await obtenerNecesidadPorId(db, necesidadId);

  if (!necesidad) {
    throw new AppError(
      "inscripcion_necesidad_service",
      "Necesidad no encontrada",
      404,
    );
  }

  if (necesidad.estado !== "APROBADA") {
    throw new AppError(
      "inscripcion_necesidad_service",
      "La necesidad debe estar aprobada para gestionar sus inscripciones",
      409,
    );
  }

  const [participantes, inscripciones] = await Promise.all([
    obtenerParticipantesNecesidad(db, necesidadId),
    obtenerInscripcionesNecesidad(db, necesidadId),
  ]);

  return construirDetalleNecesidad(necesidad, participantes, inscripciones);
};

const construirAnalisisNecesidad = async (db, necesidad, data, client) => {
  const { fechaInicio, fechaTerminoProgramada, modalidad, ubicacion } = data;

  const empleadosIds = data.empleados.map((empleadoId) =>
    empleadoId.toLowerCase(),
  );

  const necesidadId = necesidad.necesidadId;
  const cursoId = necesidad.curso.cursoId;

  const [empleados, participantes, inscripciones, conflictos] =
    await Promise.all([
      obtenerEmpleadosSeleccionados(db, empleadosIds, client),

      obtenerParticipantesNecesidad(db, necesidadId, client),

      obtenerInscripcionesNecesidad(db, necesidadId, client),

      obtenerConflictosInscripcionNecesidad(
        db,
        cursoId,
        fechaInicio,
        empleadosIds,
        client,
      ),
    ]);

  const empleadosMap = new Map(
    empleados.map((empleado) => [empleado.empleadoId, empleado]),
  );

  const participantesSet = new Set(
    participantes.map((participante) => participante.empleadoId),
  );

  const conflictosMap = new Map(
    conflictos.map((conflicto) => [conflicto.empleadoId, conflicto]),
  );

  const inscripcionesMap = new Map();

  for (const inscripcion of inscripciones) {
    const { empleadoId } = inscripcion;

    if (!inscripcionesMap.has(empleadoId)) {
      inscripcionesMap.set(empleadoId, []);
    }

    inscripcionesMap.get(empleadoId).push(inscripcion);
  }

  const empleadosAnalizados = empleadosIds.map((empleadoId) =>
    validarInscripcionNecesidad({
      empleadoId,

      empleado: empleadosMap.get(empleadoId) ?? null,

      fuePropuesto: participantesSet.has(empleadoId),

      inscripcionesExistentes: inscripcionesMap.get(empleadoId) ?? [],

      conflicto: conflictosMap.get(empleadoId) ?? null,
    }),
  );

  const resumen = {
    totalSolicitados: empleadosIds.length,
    validos: 0,
    existentes: 0,
    noElegibles: 0,
  };

  for (const empleado of empleadosAnalizados) {
    switch (empleado.estado) {
      case EstadoAnalisisInscripcion.VALIDO:
        resumen.validos++;
        break;

      case EstadoAnalisisInscripcion.EXISTENTE:
        resumen.existentes++;
        break;

      case EstadoAnalisisInscripcion.NO_ELEGIBLE:
        resumen.noElegibles++;
        break;
    }
  }

  return {
    necesidadId,
    tema: necesidad.tema,
    curso: necesidad.curso,

    programacion: {
      fechaInicio,
      fechaTerminoProgramada,
      modalidad,
      ubicacion,
      tipoProgramacion: "F",
    },

    resumen,

    puedeConfirmar: resumen.validos > 0,

    empleados: empleadosAnalizados,
  };
};

export const analizarInscripcionesNecesidad = async (necesidadId, data) => {
  const db = Database.getInstance();

  const necesidad = await obtenerNecesidadPorId(db, necesidadId);

  const validacion = validarNecesidadParaInscripcion(necesidad);

  if (!validacion.valido) {
    throw new AppError(
      "inscripcion_necesidad_service",
      validacion.mensaje,
      validacion.status,
    );
  }

  return construirAnalisisNecesidad(db, necesidad, data);
};

const construirRegistrosInscripcionNecesidad = (analisis) => {
  const { necesidadId, curso, programacion, empleados } = analisis;

  return empleados
    .filter((empleado) => empleado.estado === EstadoAnalisisInscripcion.VALIDO)
    .map((empleado) => ({
      empleadoId: empleado.empleadoId,
      cursoId: curso.cursoId,
      necesidadId,
      fechaInicio: programacion.fechaInicio,
      fechaTerminoProgramada: programacion.fechaTerminoProgramada,
      modalidad: programacion.modalidad,
    }));
};

export const confirmarInscripcionesNecesidad = async (necesidadId, data) => {
  const db = Database.getInstance();

  try {
    return await db.transaction(async (client) => {
      const necesidad = await obtenerNecesidadPorId(
        db,
        necesidadId,
        client,
        true,
      );

      const validacion = validarNecesidadParaInscripcion(necesidad);

      if (!validacion.valido) {
        throw new AppError(
          "inscripcion_necesidad_service",
          validacion.mensaje,
          validacion.status,
        );
      }

      const curso = await bloquearCursoNecesidad(
        db,
        necesidad.curso.cursoId,
        client,
      );

      if (!curso || curso.activo !== true) {
        throw new AppError(
          "inscripcion_necesidad_service",
          "El curso asignado no se encuentra disponible",
          409,
        );
      }

      const empleadosIds = data.empleados.map((empleadoId) =>
        empleadoId.toLowerCase(),
      );

      await bloquearEmpleadosNecesidad(db, empleadosIds, client);

      const analisis = await construirAnalisisNecesidad(
        db,
        necesidad,
        data,
        client,
      );

      const empleadosInvalidos = analisis.empleados.filter(
        (empleado) => empleado.estado !== EstadoAnalisisInscripcion.VALIDO,
      );

      if (empleadosInvalidos.length > 0) {
        const error = new AppError(
          "inscripcion_necesidad_service",
          "Algunos empleados ya no cumplen las condiciones para ser inscritos",
          422,
        );

        error.details = {
          necesidadId,

          resumen: analisis.resumen,

          inscripcionesInvalidas: empleadosInvalidos,
        };

        throw error;
      }

      const inscripciones = analisis.empleados.map((empleado) => ({
        empleadoId: empleado.empleadoId,
        cursoId: necesidad.curso.cursoId,
        necesidadId,
        fechaInicio: analisis.programacion.fechaInicio,
        fechaTerminoProgramada: analisis.programacion.fechaTerminoProgramada,
        modalidad: analisis.programacion.modalidad,
        ubicacion: analisis.programacion.ubicacion,
      }));

      const registros = await insertarInscripcionesNecesidad(
        db,
        inscripciones,
        client,
      );

      const participantes = await obtenerParticipantesNecesidad(
        db,
        necesidadId,
        client,
      );

      const historial = await obtenerInscripcionesNecesidad(
        db,
        necesidadId,
        client,
      );

      const detalleActualizado = construirDetalleNecesidad(
        necesidad,
        participantes,
        historial,
      );

      return {
        necesidadId,
        tema: necesidad.tema,
        curso: necesidad.curso,

        programacion: analisis.programacion,

        resumen: {
          totalSolicitadas: analisis.resumen.totalSolicitados,

          totalRegistradas: registros.length,

          totalEmpleados: new Set(
            registros.map((registro) => registro.empleadoId),
          ).size,
        },

        cobertura: detalleActualizado.resumen,

        inscripciones: registros,
      };
    });
  } catch (error) {
    if (
      error.code === "23505" &&
      error.constraint === "uq_iniciocurso_curso_empleado"
    ) {
      throw new AppError(
        "inscripcion_necesidad_service",
        "Uno o más empleados ya cuentan con una inscripción para el curso y fecha seleccionados. Realiza nuevamente el análisis.",
        409,
      );
    }

    throw error;
  }
};
