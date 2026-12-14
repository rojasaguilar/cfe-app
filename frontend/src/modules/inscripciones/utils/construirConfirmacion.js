export const construirConfirmacion = (
  planId,
  inscripcionesSeleccionadas,
) => {
  if (!planId) {
    throw new Error(
      "No se ha seleccionado un plan de capacitación",
    );
  }

  if (!inscripcionesSeleccionadas.length) {
    throw new Error(
      "Debe seleccionar al menos una inscripción",
    );
  }

  const inscripciones =
    inscripcionesSeleccionadas.map(
      ({ curso, empleado, decision }) => {
        if (
          !curso.cursoId ||
          !empleado.empleadoId ||
          !decision.ofertaId
        ) {
          throw new Error(
            `La inscripción del empleado ${empleado.rpe} está incompleta`,
          );
        }

        return {
          empleadoId: empleado.empleadoId,
          cursoId: curso.cursoId,
          ofertaId: decision.ofertaId,
          fechaInicio: curso.fechaInicio,
          fechaTerminoProgramada:
            curso.fechaTerminoProgramada,
          modalidad: curso.modalidadCSV,
          ubicacion: curso.ubicacion,
          aceptarNoPlanificado:
            decision.aceptarNoPlanificado,
          aceptarDiscrepancias:
            decision.aceptarDiscrepancias,
        };
      },
    );

  return {
    planId,
    inscripciones,
  };
};