import express from "express";
import * as planController from "./plan.controller.js";
import { protect, restrictTo } from "../auth/auth.controller.js";
import { validate } from "../../middlewares/validate.data.js";
import { createPlanSchema } from "./dtos/create.plan.dto.js";
import { createAporteSchema } from "./dtos/createAporte.dto.js";
import { rechazarAporteSchema } from "./dtos/rechazarAporte.dto.js";

const router = express.Router();

router.use(protect);

router
  .route("/")
  .get(
    restrictTo("administrador", "jefe-departamento"),
    planController.getAllPlanes,
  )
  .post(
    restrictTo("administrador"),
    validate(createPlanSchema),
    planController.createPlan,
  );

router
  .route("/:planId")
  .get(
    restrictTo("administrador", "jefe-departamento"),
    planController.getPlanById,
  );
router.get("/:planId/ofertas", planController.getOfertasByPlanId);
router
  .route("/:planId/aportes")
  .get(
    restrictTo("administrador", "jefe-departamento"),
    planController.getAportesByPlanId,
  )
  .post(
    restrictTo("jefe-departamento"),
    validate(createAporteSchema),
    planController.createAporte,
  );

router
  .route("/:planId/aportes/:aporteId")
  .get(
    restrictTo("administrador", "jefe-departamento"),
    planController.getAporte,
  )
  .patch(restrictTo("jefe-departamento"), planController.updateAporte);

router.patch(
  "/:planId/aportes/:aporteId/aprobar",
  restrictTo("administrador"),
  planController.aprobarAporte,
);

router.patch(
  "/:planId/aportes/:aporteId/rechazar",
  restrictTo("administrador"),
  validate(rechazarAporteSchema),
  planController.rechazarAporte,
);

export default router;
