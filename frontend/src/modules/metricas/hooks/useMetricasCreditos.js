import { useMetricasQuery } from "./useMetricasQuery.js";

import {
  getMetricasCreditosService,
} from "../services/metricas.service.js";

export const useMetricasCreditos = (filtros) =>
  useMetricasQuery(
    getMetricasCreditosService,
    filtros,
  );