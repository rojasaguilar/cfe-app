import { z } from "zod";

export const rechazarAporteSchema = z.strictObject({
  motivoRechazo: z
    .string({
      error: "El motivo de rechazo es obligatorio",
    })
    .trim()
    .min(10, "Debes proporcionar un motivo de rechazo")
    .max(1000, "El motivo no puede superar los 1000 caracteres"),
});
