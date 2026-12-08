import { z } from "zod";

export const changeEstadoNecesidadSchema = z.discriminatedUnion(
  "estado",
  [
    z.strictObject({
      estado: z.literal("APROBADA"),
    }),

    z.strictObject({
      estado: z.literal("RECHAZADA"),

      motivoRechazo: z
        .string({
          error: "Debes proporcionar el motivo del rechazo",
        })
        .trim()
        .min(5, "El motivo debe contener al menos 5 caracteres")
        .max(300, "El motivo no puede superar los 300 caracteres"),
    }),
  ],
);