import { z } from "zod";

export const createDepaSchema = z.strictObject({
  nombre: z
    .string()
    .trim()
    .min(5, "El departamento debe tener un nombre de al menos 5 caracteres")
    .max(50)
    .toUpperCase(),
  noPlaza: z
    .string()
    .trim()
    .regex(
      /^01CA[0-9]{4}$/,
      "El número de plaza debe tener el formato 01CAXXXX",
    ),
  responsableId: z
    .uuidv4({
      invalid_type_error: "formato de id de empleado invalido",
    })
    .optional(),
});
