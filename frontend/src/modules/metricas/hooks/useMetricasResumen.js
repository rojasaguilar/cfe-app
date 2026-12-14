import { useMetricasQuery } from "./useMetricasQuery.js";

import {
  getMetricasResumenService,
} from "../services/metricas.service.js";

export const useMetricasResumen = (filtros) =>
  useMetricasQuery(
    getMetricasResumenService,
    filtros,
  );