import { useMetricasQuery } from "./useMetricasQuery.js";

import {
  getMetricasCapacitacionService,
} from "../services/metricas.service.js";

export const useMetricasCapacitacion = (filtros) =>
  useMetricasQuery(
    getMetricasCapacitacionService,
    filtros,
  );