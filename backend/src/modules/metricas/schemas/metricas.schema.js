import { z } from "zod";

const filtrosBase = z.strictObject({
  departamentoId: z.uuidv4().optional(),
});

const filtrosPeriodo = filtrosBase
  .extend({
    desde: z.iso.date(),
    hasta: z.iso.date(),
  })
  .superRefine((data, ctx) => {
    if (data.desde > data.hasta) {
      ctx.addIssue({
        code: "custom",
        path: ["hasta"],
        message: "La fecha final no puede ser anterior a la inicial",
      });

      return;
    }

    const limite = new Date(`${data.desde}T00:00:00Z`);

    limite.setUTCFullYear(limite.getUTCFullYear() + 5);

    const fechaFinal = new Date(`${data.hasta}T00:00:00Z`);

    if (fechaFinal > limite) {
      ctx.addIssue({
        code: "custom",
        path: ["hasta"],
        message: "El periodo de consulta no puede superar los 5 años",
      });
    }
  });

export const metricasResumenSchema = filtrosPeriodo;

export const metricasCapacitacionSchema = filtrosPeriodo;

export const metricasCreditosSchema = filtrosBase.extend({
  fechaCorte: z.iso.date(),
});

export const metricasPlantillaSchema = filtrosBase;

export const metricasCreditosEmpleadosSchema = metricasCreditosSchema.extend({
  estadoBateria: z
    .enum(["SIN_BATERIA", "BATERIA_VACIA", "COMPLETA", "INCOMPLETA"])
    .optional(),
});
