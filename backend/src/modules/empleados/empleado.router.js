import express from "express";
import * as empleadoController from "./empleado.controller.js";

import { protect, restrictTo } from "../auth/auth.controller.js";

import { validate } from "../../middlewares/validate.data.js";
import { createEmpleadoSchema } from "./dtos/create.empleado.dto.js";
import { updateEmpleadoSchema } from "./dtos/update.empleado.dto.js";
import { createCuentaUsuarioSchema } from "../auth/dtos/create.cuentaEmpleado.dto.js";

const router = express.Router();

router.use(protect);

router
  .route("/")
  .get(
    restrictTo("administrador", "jefe-departamento"),
    empleadoController.getAllEmpleados,
  )
  .post(
    restrictTo("administrador"),
    validate(createEmpleadoSchema),
    empleadoController.createEmpleado,
  );

router
  .route("/:empleadoId")
  .get(empleadoController.getEmpleado)
  .patch(
    restrictTo("administrador"),
    validate(updateEmpleadoSchema),
    empleadoController.updateEmpleado,
  )
  .delete(restrictTo("administrador"), empleadoController.deleteEmpleado);

router.get("/:empleadoId/baterias", empleadoController.getBateriasByEmpleado);

router.patch(
  "/:empleadoId/assign",
  restrictTo("administrador"),
  empleadoController.assignPlaza,
);

router.get("/:empleadoId/kardex", empleadoController.getKardex);

router.get("/:empleadoId/cuenta-usuario", empleadoController.getCuenta);
router.post(
  "/:empleadoId/cuenta-usuario",
  restrictTo("administrador"),
  validate(createCuentaUsuarioSchema),
  empleadoController.activateCuenta,
);

router.get(
  "/departamento/:empleadoId",
  restrictTo("jefe-departamento"),
  empleadoController.getAllEmpleadosFromDepartamento,
);

export default router;
