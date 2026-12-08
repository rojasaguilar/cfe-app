import { z } from "zod";

export const aprobarNecesidadSchema = z.strictObject({
  cursoId: z.uuidv4({
    error: "Debes seleccionar un curso válido",
  }),
});
