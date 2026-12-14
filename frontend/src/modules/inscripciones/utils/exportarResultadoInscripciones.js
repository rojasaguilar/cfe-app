import Papa from "papaparse";

const obtenerClave = ({
  empleadoId,
  cursoId,
  ofertaId,
  fechaInicio,
}) =>
  JSON.stringify([
    String(empleadoId ?? "").toLowerCase(),
    String(cursoId ?? "").toLowerCase(),
    String(ofertaId ?? "").toLowerCase(),
    String(fechaInicio ?? "").split("T")[0],
  ]);

export const exportarResultadoInscripciones = (
  resultado,
  inscripcionesSeleccionadas,
) => {
  if (!resultado?.inscripciones?.length) {
    throw new Error(
      "No existen inscripciones para exportar.",
    );
  }

  const mapaInscripciones = new Map(
    inscripcionesSeleccionadas.map(
      ({ curso, empleado, decision }) => [
        obtenerClave({
          empleadoId: empleado.empleadoId,
          cursoId: curso.cursoId,
          ofertaId: decision.ofertaId,
          fechaInicio: curso.fechaInicio,
        }),
        {
          curso,
          empleado,
          decision,
        },
      ],
    ),
  );

  const registros = resultado.inscripciones.map(
    (registro) => {
      const kardexId =
        registro.kardexid ?? registro.kardexId;

      const empleadoId =
        registro.empleadoid ?? registro.empleadoId;

      const cursoId =
        registro.cursoid ?? registro.cursoId;

      const ofertaId =
        registro.ofertaid ?? registro.ofertaId;

      const fechaInicio =
        registro.fechainiciocurso ??
        registro.fechaInicioCurso;

      const informacion = mapaInscripciones.get(
        obtenerClave({
          empleadoId,
          cursoId,
          ofertaId,
          fechaInicio,
        }),
      );

      const oferta =
        informacion?.empleado.ofertasCandidatas?.find(
          (item) => item.ofertaId === ofertaId,
        );

      return {
        KARDEX_ID: kardexId,
        EMPLEADO_ID: empleadoId,
        CURSO_ID: cursoId,
        OFERTA_ID: ofertaId,
        RPE: informacion?.empleado.rpe ?? "",
        EMPLEADO: [
          informacion?.empleado.nombres,
          informacion?.empleado.apellidos,
        ]
          .filter(Boolean)
          .join(" "),
        DEPARTAMENTO:
          informacion?.empleado.departamento ?? "",
        CODIGO_CURSO:
          informacion?.curso.codigoCurso ?? "",
        NOMBRE_CURSO:
          informacion?.curso.nombreCurso ?? "",
        CONSECUTIVO_OFERTA:
          oferta?.consecutivo ?? "",
        FECHA_INICIO: fechaInicio,
        MODALIDAD: registro.modalidad,
        ESTADO_CURSO:
          registro.estadocurso ??
          registro.estadoCurso,
        TIPO_PROGRAMACION:
          registro.tipoprogramacion ??
          registro.tipoProgramacion,
        NO_PLANIFICADO_AUTORIZADO: informacion
          ? informacion.decision.aceptarNoPlanificado
            ? "SI"
            : "NO"
          : "",
        DISCREPANCIAS_AUTORIZADAS: informacion
          ? informacion.decision.aceptarDiscrepancias
            ? "SI"
            : "NO"
          : "",
      };
    },
  );

  const csv = Papa.unparse(registros, {
    delimiter: ",",
    header: true,
    escapeFormulae: true,
  });

  const blob = new Blob(["\uFEFF", csv], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);

  const enlace = document.createElement("a");

  const fecha = new Date()
    .toISOString()
    .split("T")[0];

  enlace.href = url;
  enlace.download = `inscripciones_registradas_${fecha}.csv`;

  document.body.appendChild(enlace);

  enlace.click();
  enlace.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
};