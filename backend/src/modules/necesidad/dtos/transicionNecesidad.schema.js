import { z } from "zod";
import { NecesidadEvento } from "./../domain/necesidad.state-machine.js";

export const transicionNecesidadSchema = z.discriminatedUnion("evento", [
  z.strictObject({
    evento: z.literal(NecesidadEvento.APROBAR),
    cursoId: z.uuidv4({
      error: "Debes seleccionar un curso definitivo válido",
    }),
  }),

  z.strictObject({
    evento: z.literal(NecesidadEvento.RECHAZAR),
    motivoRechazo: z
      .string({
        error: "El motivo de rechazo es obligatorio",
      })
      .trim()
      .min(5, "El motivo debe contener al menos 5 caracteres"),
  }),

  z.strictObject({
    evento: z.literal(NecesidadEvento.ABRIR_APORTES),
  }),

  z.strictObject({
    evento: z.literal(NecesidadEvento.CERRAR_APORTES),
  }),

  z.strictObject({
    evento: z.literal(NecesidadEvento.ENVIAR),
  }),

  z.strictObject({
    evento: z.literal(NecesidadEvento.CANCELAR),
  }),
]);