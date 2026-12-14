import { Router } from "express";

import { protect, restrictTo } from "../auth/auth.controller.js";
import { validate } from "./../../middlewares/validate.data.js";

import {
  analizarInscripcionesPlanSchema,
  confirmarInscripcionesPlanSchema,
} from "./dtos/inscripcionPlan.schema.js";

import * as inscripcionController from "./inscripcion.controller.js";

const router = Router();

router.use(protect);

router.post(
  "/plan/analizar",
  restrictTo("administrador"),
  validate(analizarInscripcionesPlanSchema),
  inscripcionController.analizarInscripcionesPlan,
);

router.post(
  "/plan/confirmar",
  restrictTo("administrador"),
  validate(confirmarInscripcionesPlanSchema),
  inscripcionController.confirmarInscripcionesPlan,
);

export default router;
