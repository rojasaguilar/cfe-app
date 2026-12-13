import { z } from "zod";

const empleadoItemSchema = z.strictObject({
  empleadoId: z.uuidv4({
    error: "Formato de empleadoId inválido",
  }),
});

export const createAporteNecesidadSchema = z.strictObject({
  empleados: z
    .array(empleadoItemSchema, {
      error: (issue) =>
        issue.input === undefined
          ? "Debe proponer al menos un empleado"
          : "Formato de empleados inválido",
    })
    .min(1, "Debe proponer al menos un empleado")
    .refine(
      (empleados) =>
        new Set(empleados.map((e) => e.empleadoId.toLowerCase())).size ===
        empleados.length,
      {
        message: "No se permiten empleados duplicados",
      },
    ),
});