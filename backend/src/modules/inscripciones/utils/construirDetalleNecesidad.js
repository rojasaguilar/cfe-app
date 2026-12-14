import { EstadoParticipanteNecesidad as Estado } from "../constants/inscripcion.constants.js";

import { construirResumenNecesidad } from "./coberturaNecesidad.js";

const obtenerEstadoParticipante = (empleado, inscripciones) => {
  if (inscripciones.length > 0) {
    return Estado.INSCRITO;
  }

  if (!empleado.activo) {
    return Estado.NO_ELEGIBLE;
  }

  return Estado.PENDIENTE;
};

const agruparInscripcionesPorEmpleado = (inscripciones) => {
  const mapa = new Map();

  for (const inscripcion of inscripciones) {
    const { empleadoId } = inscripcion;

    if (!mapa.has(empleadoId)) {
      mapa.set(empleadoId, []);
    }

    mapa.get(empleadoId).push(inscripcion);
  }

  return mapa;
};

const resumirParticipantes = (participantes) => {
  const totalPropuestos = participantes.length;

  const totalInscritos = participantes.filter(
    (empleado) => empleado.estadoInscripcion === Estado.INSCRITO,
  ).length;

  const totalAprobados = participantes.filter(
    (empleado) => empleado.aprobado,
  ).length;

  const totalActivos = participantes.filter(
    (empleado) => empleado.activo,
  ).length;

  const totalElegibles = participantes.filter(
    (empleado) => empleado.puedeInscribir,
  ).length;

  return construirResumenNecesidad({
    totalPropuestos,
    totalInscritos,
    totalPendientes: totalPropuestos - totalInscritos,
    totalAprobados,
    totalActivos,
    totalInactivos: totalPropuestos - totalActivos,
    totalElegibles,
  });
};

const agruparProgramaciones = (inscripciones) => {
  const mapa = new Map();

  for (const inscripcion of inscripciones) {
    const ubicacion = inscripcion.ubicacion ?? null;

    const clave = JSON.stringify([
      inscripcion.cursoId,
      inscripcion.fechaInicioCurso,
      inscripcion.fechaTerminoProgramada,
      inscripcion.modalidad,
      ubicacion,
    ]);

    if (!mapa.has(clave)) {
      mapa.set(clave, {
        cursoId: inscripcion.cursoId,
        fechaInicio: inscripcion.fechaInicioCurso,
        fechaTerminoProgramada: inscripcion.fechaTerminoProgramada,
        modalidad: inscripcion.modalidad,
        ubicacion,
        totalInscritos: 0,
        totalAprobados: 0,
        totalReprobados: 0,
        totalCursando: 0,
        totalSinCalificacion: 0,
        totalPorIniciar: 0,
        empleados: [],
      });
    }

    const programacion = mapa.get(clave);

    programacion.totalInscritos++;

    switch (inscripcion.estadoCurso) {
      case "APROBADO":
        programacion.totalAprobados++;
        break;

      case "REPROBADO":
        programacion.totalReprobados++;
        break;

      case "CURSANDO":
        programacion.totalCursando++;
        break;

      case "CURSADO_SIN_CALIFICACION":
        programacion.totalSinCalificacion++;
        break;

      case "INSCRITO":
        programacion.totalPorIniciar++;
        break;
    }

    programacion.empleados.push({
      empleadoId: inscripcion.empleadoId,
      kardexId: inscripcion.kardexId,
      estadoCurso: inscripcion.estadoCurso,
      calificacion: inscripcion.calificacion,
    });
  }

  return Array.from(mapa.values());
};

export const construirDetalleNecesidad = (
  necesidad,
  participantes,
  inscripciones,
) => {
  const inscripcionesPorEmpleado =
    agruparInscripcionesPorEmpleado(inscripciones);

  const departamentos = new Map();
  const empleadosUnicos = new Map();

  const cursoDisponible =
    necesidad.estado === "APROBADA" &&
    Boolean(necesidad.curso?.cursoId) &&
    necesidad.curso?.activo === true;

  for (const participante of participantes) {
    const {
      departamentoId,
      departamento,
      esSolicitante,
      aporteId,
      ...empleado
    } = participante;

    const historial = inscripcionesPorEmpleado.get(empleado.empleadoId) ?? [];

    const inscripcionesCurso = historial.filter(
      (inscripcion) => inscripcion.cursoId === necesidad.cursoAsignadoId,
    );

    const estadoInscripcion = obtenerEstadoParticipante(
      empleado,
      inscripcionesCurso,
    );

    const aprobado = inscripcionesCurso.some(
      (inscripcion) => inscripcion.estadoCurso === "APROBADO",
    );

    const puedeInscribir =
      cursoDisponible &&
      estadoInscripcion === Estado.PENDIENTE &&
      historial.length === 0;

    const empleadoDetalle = {
      ...empleado,
      estadoInscripcion,
      aprobado,
      puedeInscribir,
      inscripciones: historial,
    };

    if (!departamentos.has(departamentoId)) {
      departamentos.set(departamentoId, {
        departamentoId,
        nombre: departamento,
        esSolicitante,
        aporteId,
        empleados: [],
      });
    }

    const grupo = departamentos.get(departamentoId);

    grupo.empleados.push(empleadoDetalle);

    empleadosUnicos.set(empleado.empleadoId, empleadoDetalle);
  }

  const departamentosDetalle = Array.from(departamentos.values()).map(
    (departamento) => ({
      ...departamento,
      resumen: resumirParticipantes(departamento.empleados),
    }),
  );

  const resumen = {
    ...resumirParticipantes(Array.from(empleadosUnicos.values())),
    totalDepartamentos: departamentosDetalle.length,
  };

  const programaciones = agruparProgramaciones(inscripciones);

  return {
    ...necesidad,

    puedeInscribir: cursoDisponible && resumen.totalElegibles > 0,

    resumen: {
      ...resumen,
      totalProgramaciones: programaciones.length,
    },

    departamentos: departamentosDetalle,

    programaciones,
  };
};
