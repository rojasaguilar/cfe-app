import { z } from "zod";

import {
  EstadoBateria,
} from "../constants/metricas.constants.js";

const filtrosBase = z.strictObject({
  departamentoId: z.uuidv4().optional(),
});

const filtrosPeriodo = filtrosBase
  .extend({
    desde: z.iso.date(),
    hasta: z.iso.date(),
  })
  .refine(
    (data) => data.desde <= data.hasta,
    {
      path: ["hasta"],
      message:
        "La fecha final no puede ser anterior a la inicial",
    },
  );

export const metricasResumenSchema = filtrosPeriodo;

export const metricasCapacitacionSchema = filtrosPeriodo;

export const metricasCreditosSchema = filtrosBase.extend({
  fechaCorte: z.iso.date(),
});

export const metricasCreditosEmpleadosSchema =
  metricasCreditosSchema.extend({
    estadoBateria: z
      .enum(Object.values(EstadoBateria))
      .optional(),
  });

export const metricasPlantillaSchema = filtrosBase;