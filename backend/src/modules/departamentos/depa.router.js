import express from "express";
import * as depaController from "./depa.controller.js";
import { protect, restrictTo } from "../auth/auth.controller.js";
import { createDepaSchema } from "./createDepa.dto.js";
import { validate } from "./../../middlewares/validate.data.js";

const router = express.Router();

router.use(protect);

router
  .route("/")
  .get(
    restrictTo("administrador", "jefe-departamento"),
    depaController.getAllDepas,
  )
  .post(
    restrictTo("administrador"),
    validate(createDepaSchema),
    depaController.createDepa,
  );

router
  .route("/:departamentoId")
  .get(depaController.getDepa)
  .patch(depaController.updateDepa)
  .delete(depaController.deleteDepa);

router.get("/:departamentoId/organigrama", depaController.getOrganigrama);

export default router;
