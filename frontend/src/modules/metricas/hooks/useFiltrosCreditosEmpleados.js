import { useState } from "react";

import {
  metricasCreditosEmpleadosSchema,
} from "../schemas/metricas.schema.js";

const obtenerFechaActual = () => {
  const fecha = new Date();

  return [
    fecha.getFullYear(),
    String(fecha.getMonth() + 1).padStart(2, "0"),
    String(fecha.getDate()).padStart(2, "0"),
  ].join("-");
};

const obtenerFiltrosIniciales = () => ({
  fechaCorte: obtenerFechaActual(),
  departamentoId: "",
  estadoBateria: "",
});

const construirConsulta = (filtros) => ({
  fechaCorte: filtros.fechaCorte,
  departamentoId: filtros.departamentoId || undefined,
  estadoBateria: filtros.estadoBateria || undefined,
});

export const useFiltrosCreditosEmpleados = () => {
  const [filtros, setFiltros] = useState(
    obtenerFiltrosIniciales,
  );

  const [filtrosAplicados, setFiltrosAplicados] = useState(
    () => construirConsulta(obtenerFiltrosIniciales()),
  );

  const [errores, setErrores] = useState({});

  const actualizarCampo = (campo, valor) => {
    setFiltros((prev) => ({
      ...prev,
      [campo]: valor,
    }));

    setErrores((prev) => ({
      ...prev,
      [campo]: undefined,
    }));
  };

  const aplicarFiltros = () => {
    const resultado =
      metricasCreditosEmpleadosSchema.safeParse(
        construirConsulta(filtros),
      );

    if (!resultado.success) {
      setErrores(
        Object.fromEntries(
          resultado.error.issues.map((issue) => [
            issue.path[0],
            issue.message,
          ]),
        ),
      );

      return false;
    }

    setErrores({});
    setFiltrosAplicados(resultado.data);

    return true;
  };

  const restablecerFiltros = () => {
    const iniciales = obtenerFiltrosIniciales();

    setFiltros(iniciales);
    setFiltrosAplicados(construirConsulta(iniciales));
    setErrores({});
  };

  const consultaActual = construirConsulta(filtros);

  const hayCambios = Object.keys(consultaActual).some(
    (key) =>
      consultaActual[key] !== filtrosAplicados[key],
  );

  return {
    filtros,
    filtrosAplicados,
    errores,
    hayCambios,
    actualizarCampo,
    aplicarFiltros,
    restablecerFiltros,
  };
};