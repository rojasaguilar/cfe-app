import { useState } from "react";

import {
  metricasCreditosSchema,
} from "../schemas/metricas.schema.js";

const obtenerFechaActual = () => {
  const fecha = new Date();

  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");

  return `${anio}-${mes}-${dia}`;
};

const obtenerFiltrosIniciales = () => ({
  fechaCorte: obtenerFechaActual(),
  departamentoId: "",
});

const construirConsulta = (filtros) => ({
  fechaCorte: filtros.fechaCorte,
  departamentoId: filtros.departamentoId || undefined,
});

export const useFiltrosFechaCorte = () => {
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
    const resultado = metricasCreditosSchema.safeParse(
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

  const hayCambios =
    filtros.fechaCorte !== filtrosAplicados.fechaCorte ||
    (filtros.departamentoId || undefined) !==
      filtrosAplicados.departamentoId;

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