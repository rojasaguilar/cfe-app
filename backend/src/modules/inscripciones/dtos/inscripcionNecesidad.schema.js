import { z } from "zod";

import {
  ModalidadesKardex,
  ModalidadesConUbicacion,
} from "../constants/inscripcion.constants.js";

export const necesidadParamsSchema = z.strictObject({
  necesidadId: z.uuidv4(),
});

export const inscripcionNecesidadSchema = z
  .strictObject({
    fechaInicio: z.iso.date(),

    fechaTerminoProgramada: z.iso.date(),

    modalidad: z.enum(ModalidadesKardex),

    ubicacion: z
      .string()
      .trim()
      .toUpperCase()
      .max(60, "La ubicación no puede superar los 60 caracteres")
      .nullable()
      .optional()
      .transform((value) => value || null),

    empleados: z
      .array(z.uuidv4())
      .min(1, "Debe seleccionar al menos un empleado"),
  })
  .refine(
    (data) => data.fechaTerminoProgramada >= data.fechaInicio,
    {
      path: ["fechaTerminoProgramada"],
      message:
        "La fecha de término no puede ser anterior a la fecha de inicio",
    },
  )
  .refine(
    (data) =>
      !ModalidadesConUbicacion.includes(data.modalidad) ||
      Boolean(data.ubicacion),
    {
      path: ["ubicacion"],
      message:
        "La ubicación es obligatoria para la modalidad seleccionada",
    },
  )
  .superRefine((data, ctx) => {
    const empleados = data.empleados.map((id) =>
      id.toLowerCase(),
    );

    if (new Set(empleados).size !== empleados.length) {
      ctx.addIssue({
        code: "custom",
        path: ["empleados"],
        message: "Existen empleados duplicados",
      });
    }
  });