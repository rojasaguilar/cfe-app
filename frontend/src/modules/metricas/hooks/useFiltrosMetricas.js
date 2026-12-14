import { useState } from "react";

import {
  PeriodoMetricas,
} from "../constants/metricas.constants.js";

import {
  metricasResumenSchema,
} from "../schemas/metricas.schema.js";

const obtenerPeriodo = (anio, periodo) => {
  switch (periodo) {
    case PeriodoMetricas.PRIMER_SEMESTRE:
      return {
        desde: `${anio}-01-01`,
        hasta: `${anio}-06-30`,
      };

    case PeriodoMetricas.SEGUNDO_SEMESTRE:
      return {
        desde: `${anio}-07-01`,
        hasta: `${anio}-12-31`,
      };

    default:
      return {
        desde: `${anio}-01-01`,
        hasta: `${anio}-12-31`,
      };
  }
};

const obtenerFiltrosIniciales = () => {
  const anio = new Date().getFullYear();

  return {
    anio,
    periodo: PeriodoMetricas.ANUAL,
    departamentoId: "",
    ...obtenerPeriodo(anio, PeriodoMetricas.ANUAL),
  };
};

const construirFiltrosConsulta = (filtros) => ({
  desde: filtros.desde,
  hasta: filtros.hasta,
  departamentoId: filtros.departamentoId || undefined,
});

export const useFiltrosMetricas = () => {
  const [filtros, setFiltros] = useState(
    obtenerFiltrosIniciales,
  );

  const [filtrosAplicados, setFiltrosAplicados] = useState(
    () => construirFiltrosConsulta(obtenerFiltrosIniciales()),
  );

  const [errores, setErrores] = useState({});

  const cambiarAnio = (anio) => {
    setFiltros((prev) => ({
      ...prev,
      anio: Number(anio),

      ...(prev.periodo !== PeriodoMetricas.PERSONALIZADO
        ? obtenerPeriodo(anio, prev.periodo)
        : {}),
    }));

    setErrores({});
  };

  const cambiarPeriodo = (periodo) => {
    setFiltros((prev) => ({
      ...prev,
      periodo,

      ...(periodo !== PeriodoMetricas.PERSONALIZADO
        ? obtenerPeriodo(prev.anio, periodo)
        : {}),
    }));

    setErrores({});
  };

  const actualizarCampo = (campo, valor) => {
    setFiltros((prev) => ({
      ...prev,
      [campo]: valor,

      ...(["desde", "hasta"].includes(campo)
        ? { periodo: PeriodoMetricas.PERSONALIZADO }
        : {}),
    }));

    setErrores((prev) => ({
      ...prev,
      [campo]: undefined,
    }));
  };

  const aplicarFiltros = () => {
    const result = metricasResumenSchema.safeParse(
      construirFiltrosConsulta(filtros),
    );

    if (!result.success) {
      const nuevosErrores = Object.fromEntries(
        result.error.issues.map((issue) => [
          issue.path[0],
          issue.message,
        ]),
      );

      setErrores(nuevosErrores);

      return false;
    }

    setErrores({});
    setFiltrosAplicados(result.data);

    return true;
  };

  const restablecerFiltros = () => {
    const iniciales = obtenerFiltrosIniciales();

    setFiltros(iniciales);

    setFiltrosAplicados(
      construirFiltrosConsulta(iniciales),
    );

    setErrores({});
  };

  const hayCambios =
    filtros.desde !== filtrosAplicados.desde ||
    filtros.hasta !== filtrosAplicados.hasta ||
    (filtros.departamentoId || undefined) !==
      filtrosAplicados.departamentoId;

  return {
    filtros,
    filtrosAplicados,
    errores,
    hayCambios,
    cambiarAnio,
    cambiarPeriodo,
    actualizarCampo,
    aplicarFiltros,
    restablecerFiltros,
  };
};