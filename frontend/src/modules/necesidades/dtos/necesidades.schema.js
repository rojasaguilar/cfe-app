import { z } from "zod";

export const transicionNecesidadSchema = z.discriminatedUnion("evento", [
  z.strictObject({
    evento: z.literal("APROBAR"),
    cursoId: z.uuidv4({
      error: "Debes seleccionar un curso definitivo",
    }),
  }),

  z.strictObject({
    evento: z.literal("RECHAZAR"),
    motivoRechazo: z
      .string()
      .trim()
      .min(5, "El motivo debe contener al menos 5 caracteres"),
  }),

  z.strictObject({
    evento: z.literal("ABRIR_APORTES"),
  }),

  z.strictObject({
    evento: z.literal("CERRAR_APORTES"),
  }),

  z.strictObject({
    evento: z.literal("ENVIAR"),
  }),

  z.strictObject({
    evento: z.literal("CANCELAR"),
  }),
]);
