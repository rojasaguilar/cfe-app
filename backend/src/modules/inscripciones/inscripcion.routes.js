import { Router } from "express";

import { protect, restrictTo } from "../auth/auth.controller.js";
import { validate } from "./../../middlewares/validate.data.js";

import {
  analizarInscripcionesPlanSchema,
  confirmarInscripcionesPlanSchema,
} from "./dtos/inscripcionPlan.schema.js";

import {
  getNecesidadesInscripcionController,
  getNecesidadInscripcionByIdController,
  analizarInscripcionesNecesidadController,
  confirmarInscripcionesNecesidadController,
} from "./controllers/inscripcionNecesidad.controller.js";

import * as inscripcionController from "./controllers/inscripcion.controller.js";
import { inscripcionNecesidadSchema } from "./dtos/inscripcionNecesidad.schema.js";

import { getUbicacionesController } from "./controllers/inscripcion.controller.js";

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

router.get(
  "/ubicaciones",
  restrictTo("administrador"),
  getUbicacionesController,
);

router.get(
  "/necesidades",
  restrictTo("administrador"),
  getNecesidadesInscripcionController,
);

router.get(
  "/necesidades/:necesidadId",
  restrictTo("administrador"),
  getNecesidadInscripcionByIdController,
);

router.post(
  "/necesidades/:necesidadId/analizar",
  restrictTo("administrador"),
  validate(inscripcionNecesidadSchema),
  analizarInscripcionesNecesidadController,
);

router.post(
  "/necesidades/:necesidadId/confirmar",
  restrictTo("administrador"),
  validate(inscripcionNecesidadSchema),
  confirmarInscripcionesNecesidadController,
);

export default router;
