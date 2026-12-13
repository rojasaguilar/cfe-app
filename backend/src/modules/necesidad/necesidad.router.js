import express from "express";
import * as necesidadController from "./necesidad.controller.js";
import { protect, restrictTo } from "../auth/auth.controller.js";
import { validate } from "../../middlewares/validate.data.js";
import { createNecesidadSchema } from "./dtos/create.necesidad.dto.js";
import { transicionNecesidadSchema } from "./dtos/transicionNecesidad.schema.js";
import { createAporteNecesidadSchema } from "./dtos/createAporteNecesidad.schema.js";

const router = express.Router();

router.use(protect);

router
  .route("/")
  .get(
    restrictTo("administrador", "jefe-departamento"),
    necesidadController.getNecesidades,
  )
  .post(
    restrictTo("administrador", "jefe-departamento"),
    validate(createNecesidadSchema),
    necesidadController.createNecesidad,
  );

router
  .route("/:necesidadId")
  .get(
    restrictTo("administrador", "jefe-departamento"),
    necesidadController.getNecesidad,
  );

router
  .route("/:necesidadId/transicion")
  .patch(
    restrictTo("administrador", "jefe-departamento"),
    validate(transicionNecesidadSchema),
    necesidadController.transicionarNecesidad,
  );

router
  .route("/:necesidadId/aportes")
  .post(
    restrictTo("jefe-departamento"),
    validate(createAporteNecesidadSchema),
    necesidadController.createAporteNecesidad,
  );

  router
  .route("/:necesidadId/aportes/:aporteId")
  .put(
    restrictTo("jefe-departamento"),
    validate(createAporteNecesidadSchema),
    necesidadController.updateAporteNecesidad,
  );

  router.get(
  "/:necesidadId/aportes",
  restrictTo("administrador"),
  necesidadController.getAportesNecesidad,
);

// router
// .route("/:necesidadId/rechazar")
// .patch(
//   restrictTo("administrador"),
//   validate(aprobarNecesidadSchema),
//   necesidadController.aprobarNecesidad,
// );

export default router;
