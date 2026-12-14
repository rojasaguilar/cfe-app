import { useMetricasQuery } from "./useMetricasQuery.js";

import {
  getMetricasPlantillaService,
} from "../services/metricas.service.js";

export const useMetricasPlantilla = (filtros = {}) =>
  useMetricasQuery(
    getMetricasPlantillaService,
    filtros,
  );