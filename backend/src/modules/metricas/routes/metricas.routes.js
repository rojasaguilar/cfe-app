import { Router } from "express";

import {
  getMetricasResumenController,
  getMetricasCapacitacionController,
  getMetricasCreditosController,
  getMetricasCreditosEmpleadosController,
  getMetricasPlantillaController,
} from "../controllers/metricas.controller.js";

import {
  metricasResumenSchema,
  metricasCapacitacionSchema,
  metricasCreditosSchema,
  metricasCreditosEmpleadosSchema,
  metricasPlantillaSchema,
} from "../schemas/metricas.schema.js";

import { validateQuery } from "../../../middlewares/validateQuery.js";
import { protect, restrictTo } from "../../auth/auth.controller.js";

const router = Router();

router.use(protect, restrictTo("administrador"));

router.get(
  "/resumen",
  validateQuery(metricasResumenSchema),
  getMetricasResumenController,
);

router.get(
  "/capacitacion",
  validateQuery(metricasCapacitacionSchema),
  getMetricasCapacitacionController,
);

router.get(
  "/creditos",
  validateQuery(metricasCreditosSchema),
  getMetricasCreditosController,
);

router.get(
  "/creditos/empleados",
  validateQuery(metricasCreditosEmpleadosSchema),
  getMetricasCreditosEmpleadosController,
);

router.get(
  "/plantilla",
  validateQuery(metricasPlantillaSchema),
  getMetricasPlantillaController,
);

export default router;
