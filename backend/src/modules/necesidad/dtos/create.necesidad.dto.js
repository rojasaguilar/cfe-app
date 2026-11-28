import { z } from "zod";

const cursoItemSchema = z.strictObject({
  cursoId: z.uuidv4({
    error: "Formato de cursoId inválido",
  }),
});

const empleadoItemSchema = z.strictObject({
  empleadoId: z.uuidv4({
    error: "Formato de empleadoId inválido",
  }),
});

export const createNecesidadSchema = z.strictObject({
  tema: z.string().trim().min(1, "El tema de la necesidad es obligatorio"),

  cursos: z
    .array(cursoItemSchema, {
      error: "Formato de cursos inválido",
    })
    .min(1, "Debe incluir al menos un curso")
    .optional(),

  empleados: z
    .array(empleadoItemSchema, {
      error: (issue) =>
        issue.input === undefined
          ? "Debe proponer al menos un empleado"
          : "Formato de empleados inválido",
    })
    .min(1, "Debe proponer al menos un empleado"),
  borrador: z.boolean().optional().default(false),
});
