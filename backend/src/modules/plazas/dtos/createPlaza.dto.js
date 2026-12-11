import { z } from "zod";

export const tipoPlazaSchema = z.enum(
  [
    "PERMANENTE CONFIANZA",
    "PERMANENTE SINDICALIZADO",
    "TEMPORAL CONFIANZA",
    "TEMPORAL SINDICALIZADO",
  ],
  {
    error: "El tipo de plaza no es válido",
  },
);

export const createPlazaSchema = z
  .strictObject({
    noPlaza: z
      .string({
        error: "El número de plaza es obligatorio",
      })
      .trim()
      .min(1, "El número de plaza es obligatorio")
      .max(30, "El número de plaza no puede superar los 30 caracteres")
      .toUpperCase(),

    puestoId: z.uuidv4({
      error: "El identificador del puesto no es válido",
    }),

    tipoPlaza: tipoPlazaSchema,

    plazaPadreId: z
      .uuidv4({
        error: "El identificador de la plaza padre no es válido",
      })
      .nullable()
      .optional(),

    departamentoId: z.uuidv4({
      error: "El identificador del departamento no es válido",
    }),

    activo: z.boolean().default(true),
  })
  .superRefine((data, ctx) => {
    if (
      data.tipoPlaza === "PERMANENTE CONFIANZA" &&
      !/^01CA[0-9]{4}$/.test(data.noPlaza)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["noPlaza"],
        message:
          "Una plaza permanente de confianza debe tener el formato 01CA0000",
      });
    }

    if (
      data.tipoPlaza === "PERMANENTE SINDICALIZADO" &&
      !/^01SA[0-9]{4}$/.test(data.noPlaza)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["noPlaza"],
        message:
          "Una plaza permanente sindicalizada debe tener el formato 01SA0000",
      });
    }
  });