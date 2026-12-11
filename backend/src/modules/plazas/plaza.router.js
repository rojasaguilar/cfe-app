import express from "express";
import * as plazaController from "./plaza.controller.js";
import { protect, restrictTo } from "../auth/auth.controller.js";
import { validate } from "./../../middlewares/validate.data.js";
import { createPlazaSchema } from "./dtos/createPlaza.dto.js";

const router = express.Router();

router.use(protect);

router
  .route("/")
  .get(
    restrictTo("administrador", "jefe-departamento"),
    plazaController.getAllPlazas,
  )
  .post(
    restrictTo("administrador"),
    validate(createPlazaSchema),
    plazaController.createPlaza,
  );

router
  .route("/:plazaId")
  .get(plazaController.getPlaza)
  .patch(restrictTo("administrador"), plazaController.updatePlaza)
  .delete(restrictTo("administrador"), plazaController.deletePlaza);

export default router;
