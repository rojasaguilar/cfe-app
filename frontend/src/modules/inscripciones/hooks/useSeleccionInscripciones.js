import { useMemo, useState } from "react";

import {
  EstadoAnalisisInscripcion as Estado,
  ModalidadesKardex,
} from "../constants/inscripcion.constants.js";

const crearSeleccion = (empleado) => ({
  ofertaId: empleado.ofertaId,
  aceptarNoPlanificado: empleado.planificado === false,
  aceptarDiscrepancias: false,
});

const puedeSeleccionarseDirectamente = (empleado) =>
  [Estado.VALIDO, Estado.NO_PLANIFICADO].includes(empleado.estado) &&
  Boolean(empleado.ofertaId) &&
  Boolean(empleado.modalidad);

export const useSeleccionInscripciones = (analisis) => {
  const [seleccion, setSeleccion] = useState({});

  const participantes = useMemo(() => {
    return (analisis?.cursos ?? []).flatMap((curso) =>
      curso.empleados.map((empleado) => ({
        curso,
        empleado,
      })),
    );
  }, [analisis]);

  const participantesMap = useMemo(() => {
    return new Map(
      participantes.map((participante) => [
        participante.empleado.analisisId,
        participante,
      ]),
    );
  }, [participantes]);

  const inicializarSeleccion = (nuevoAnalisis) => {
    const seleccionInicial = {};

    for (const curso of nuevoAnalisis.cursos) {
      for (const empleado of curso.empleados) {
        if (
          empleado.estado === Estado.VALIDO &&
          puedeSeleccionarseDirectamente(empleado)
        ) {
          seleccionInicial[empleado.analisisId] = crearSeleccion(empleado);
        }
      }
    }

    setSeleccion(seleccionInicial);
  };

  const limpiarSeleccion = () => {
    setSeleccion({});
  };

  const estaSeleccionado = (analisisId) => {
    return Object.hasOwn(seleccion, analisisId);
  };

  const obtenerSeleccion = (analisisId) => {
    return seleccion[analisisId] ?? null;
  };

  const deseleccionarEmpleado = (analisisId) => {
    setSeleccion((prev) => {
      const siguiente = { ...prev };

      delete siguiente[analisisId];

      return siguiente;
    });
  };

  const seleccionarEmpleado = (analisisId, autorizarNoPlanificado = false) => {
    const participante = participantesMap.get(analisisId);

    if (!participante) return false;

    const { empleado } = participante;

    if (!puedeSeleccionarseDirectamente(empleado)) {
      return false;
    }

    if (empleado.planificado === false && !autorizarNoPlanificado) {
      return false;
    }

    setSeleccion((prev) => ({
      ...prev,
      [analisisId]: crearSeleccion(empleado),
    }));

    return true;
  };

  const toggleEmpleado = (analisisId, autorizarNoPlanificado = false) => {
    if (estaSeleccionado(analisisId)) {
      deseleccionarEmpleado(analisisId);
      return true;
    }

    return seleccionarEmpleado(analisisId, autorizarNoPlanificado);
  };

  const seleccionarValidos = () => {
    setSeleccion((prev) => {
      const siguiente = { ...prev };

      for (const { empleado } of participantes) {
        if (
          empleado.estado === Estado.VALIDO &&
          puedeSeleccionarseDirectamente(empleado)
        ) {
          siguiente[empleado.analisisId] = crearSeleccion(empleado);
        }
      }

      return siguiente;
    });
  };

  const seleccionarValidosGrupo = (grupoId) => {
    const grupo = analisis?.cursos.find((curso) => curso.grupoId === grupoId);

    if (!grupo) return;

    setSeleccion((prev) => {
      const siguiente = { ...prev };

      for (const empleado of grupo.empleados) {
        if (
          empleado.estado === Estado.VALIDO &&
          puedeSeleccionarseDirectamente(empleado)
        ) {
          siguiente[empleado.analisisId] = crearSeleccion(empleado);
        }
      }

      return siguiente;
    });
  };

  const deseleccionarGrupo = (grupoId) => {
    const grupo = analisis?.cursos.find((curso) => curso.grupoId === grupoId);

    if (!grupo) return;

    setSeleccion((prev) => {
      const siguiente = { ...prev };

      for (const empleado of grupo.empleados) {
        delete siguiente[empleado.analisisId];
      }

      return siguiente;
    });
  };

  const resolverInscripcion = (
    analisisId,
    { ofertaId, aceptarNoPlanificado = false, aceptarDiscrepancias = false },
  ) => {
    const participante = participantesMap.get(analisisId);

    if (!participante) {
      throw new Error("La inscripción no existe");
    }

    const { empleado } = participante;

    if (empleado.estado !== Estado.PENDIENTE_REVISION) {
      throw new Error("La inscripción no requiere revisión");
    }

    const oferta = empleado.ofertasCandidatas.find(
      (candidata) => candidata.ofertaId === ofertaId,
    );

    if (!oferta) {
      throw new Error("Debe seleccionar una oferta válida");
    }

    if (!oferta.modalidad) {
      throw new Error("La oferta no tiene una modalidad definida");
    }

    if (!ModalidadesKardex.includes(oferta.modalidad)) {
      throw new Error(
        "La modalidad de la oferta no es compatible con el kardex",
      );
    }

    if (oferta.planificado === false && !aceptarNoPlanificado) {
      throw new Error("Debe autorizar al empleado no planificado");
    }

    const tieneDiscrepancias = Object.values(oferta.coincidencias ?? {}).some(
      (coincidencia) => coincidencia === false,
    );

    if (tieneDiscrepancias && !aceptarDiscrepancias) {
      throw new Error("Debe autorizar las discrepancias de programación");
    }

    setSeleccion((prev) => ({
      ...prev,
      [analisisId]: {
        ofertaId,
        aceptarNoPlanificado:
          oferta.planificado === false && aceptarNoPlanificado,
        aceptarDiscrepancias: tieneDiscrepancias && aceptarDiscrepancias,
      },
    }));
  };

  const inscripcionesSeleccionadas = useMemo(() => {
    return participantes
      .filter(({ empleado }) => Object.hasOwn(seleccion, empleado.analisisId))
      .map(({ curso, empleado }) => ({
        curso,
        empleado,
        decision: seleccion[empleado.analisisId],
      }));
  }, [participantes, seleccion]);

  const resumenSeleccion = useMemo(() => {
    const empleadosIds = new Set();
    const cursosIds = new Set();
    const ofertasIds = new Set();

    let totalPlanificados = 0;
    let totalNoPlanificados = 0;
    let totalDiscrepancias = 0;

    for (const { curso, empleado, decision } of inscripcionesSeleccionadas) {
      empleadosIds.add(empleado.empleadoId);
      cursosIds.add(curso.cursoId);
      ofertasIds.add(decision.ofertaId);

      if (decision.aceptarNoPlanificado) {
        totalNoPlanificados++;
      } else {
        totalPlanificados++;
      }

      if (decision.aceptarDiscrepancias) {
        totalDiscrepancias++;
      }
    }

    return {
      totalSeleccionadas: inscripcionesSeleccionadas.length,
      totalEmpleados: empleadosIds.size,
      totalCursos: cursosIds.size,
      totalOfertas: ofertasIds.size,
      totalPlanificados,
      totalNoPlanificados,
      totalDiscrepancias,
    };
  }, [inscripcionesSeleccionadas]);

  const obtenerResumenGrupo = (grupoId) => {
    const grupo = analisis?.cursos.find((curso) => curso.grupoId === grupoId);

    if (!grupo) return null;

    const validos = grupo.empleados.filter(
      (empleado) =>
        empleado.estado === Estado.VALIDO &&
        puedeSeleccionarseDirectamente(empleado),
    );

    const totalSeleccionados = grupo.empleados.filter((empleado) =>
      estaSeleccionado(empleado.analisisId),
    ).length;

    const validosSeleccionados = validos.filter((empleado) =>
      estaSeleccionado(empleado.analisisId),
    ).length;

    return {
      totalEmpleados: grupo.empleados.length,
      totalValidos: validos.length,
      totalSeleccionados,
      todosValidosSeleccionados:
        validos.length > 0 && validosSeleccionados === validos.length,
      seleccionParcial:
        totalSeleccionados > 0 && totalSeleccionados < grupo.empleados.length,
    };
  };

  return {
    seleccion,
    resumenSeleccion,
    inscripcionesSeleccionadas,
    inicializarSeleccion,
    limpiarSeleccion,
    estaSeleccionado,
    obtenerSeleccion,
    seleccionarEmpleado,
    deseleccionarEmpleado,
    toggleEmpleado,
    seleccionarValidos,
    seleccionarValidosGrupo,
    deseleccionarGrupo,
    resolverInscripcion,
    obtenerResumenGrupo,
  };
};
