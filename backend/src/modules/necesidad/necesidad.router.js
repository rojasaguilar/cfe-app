import express from "express";
import * as necesidadController from "./necesidad.controller.js";
import { protect, restrictTo } from "../auth/auth.controller.js";
import { validate } from "../../middlewares/validate.data.js";
import { createNecesidadSchema } from "./dtos/create.necesidad.dto.js";
import { aprobarNecesidadSchema } from "./dtos/aprobarNecesidad.dto.js";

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

router.route("/:necesidadId").get(necesidadController.getNecesidad);

router
  .route("/:necesidadId/aprobar")
  .patch(
    restrictTo("administrador"),
    validate(aprobarNecesidadSchema),
    necesidadController.aprobarNecesidad,
  );

  // router
  // .route("/:necesidadId/rechazar")
  // .patch(
  //   restrictTo("administrador"),
  //   validate(aprobarNecesidadSchema),
  //   necesidadController.aprobarNecesidad,
  // );


export default router;
