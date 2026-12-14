import { useMetricasQuery } from "./useMetricasQuery.js";

import {
  getMetricasCreditosEmpleadosService,
} from "../services/metricas.service.js";

export const useMetricasCreditosEmpleados = (filtros) =>
  useMetricasQuery(
    getMetricasCreditosEmpleadosService,
    filtros,
  );