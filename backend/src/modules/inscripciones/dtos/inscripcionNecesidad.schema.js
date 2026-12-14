import { z } from "zod";

import {
  ModalidadesKardex,
} from "../constants/inscripcion.constants.js";

export const necesidadParamsSchema = z.strictObject({
  necesidadId: z.uuidv4(),
});

export const inscripcionNecesidadSchema = z
  .strictObject({
    fechaInicio: z.iso.date(),

    fechaTerminoProgramada: z.iso.date(),

    modalidad: z.enum(ModalidadesKardex),

    empleados: z
      .array(z.uuidv4())
      .min(1, "Debe seleccionar al menos un empleado"),
  })
  .refine(
    (data) =>
      data.fechaTerminoProgramada >= data.fechaInicio,
    {
      path: ["fechaTerminoProgramada"],
      message:
        "La fecha de término no puede ser anterior a la fecha de inicio",
    },
  )
  .superRefine((data, ctx) => {
    const empleados = new Set();

    data.empleados.forEach((empleadoId, index) => {
      const id = empleadoId.toLowerCase();

      if (empleados.has(id)) {
        ctx.addIssue({
          code: "custom",
          path: ["empleados", index],
          message: "El empleado está duplicado",
        });
      }

      empleados.add(id);
    });
  });