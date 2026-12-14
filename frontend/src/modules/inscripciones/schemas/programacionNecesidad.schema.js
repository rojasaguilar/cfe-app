import { z } from "zod";

import {
  ModalidadesKardex,
  ModalidadesConUbicacion,
  LongitudMaximaUbicacion
} from "./../constants/inscripcion.constants.js";

export const programacionNecesidadSchema = z
  .strictObject({
    fechaInicio: z.iso.date({
      error: "Selecciona una fecha de inicio válida",
    }),

    fechaTerminoProgramada: z.iso.date({
      error: "Selecciona una fecha de término válida",
    }),

    modalidad: z.enum(ModalidadesKardex, {
      error: "Selecciona una modalidad válida",
    }),

    ubicacion: z
      .string()
      .trim()
      .toUpperCase()
      .max(
        LongitudMaximaUbicacion,
        "La ubicación no puede superar los 60 caracteres",
      )
      .nullable()
      .optional()
      .transform((value) => value || null),

    empleados: z.array(z.uuidv4()).min(1, "Selecciona al menos un empleado"),
  })
  .refine((data) => data.fechaTerminoProgramada >= data.fechaInicio, {
    path: ["fechaTerminoProgramada"],
    message: "La fecha de término no puede ser anterior a la fecha de inicio",
  })
  .refine(
    (data) =>
      !ModalidadesConUbicacion.includes(data.modalidad) ||
      Boolean(data.ubicacion),
    {
      path: ["ubicacion"],
      message: "La ubicación es obligatoria para esta modalidad",
    },
  )
  .refine(
    (data) =>
      new Set(data.empleados.map((id) => id.toLowerCase())).size ===
      data.empleados.length,
    {
      path: ["empleados"],
      message: "Existen empleados duplicados",
    },
  );
