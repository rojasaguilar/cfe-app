import { z } from "zod";

const cursoItemSchema = z.object({
  cursoId: z.uuidv4({
    required_error: "Es necesario asignar un curso a una bateria",

    invalid_type_error: "formato invalido",
  }),
});

export const createBateriaSchema = z.object({
  puestoId: z.uuidv4({
    required_error: "Es necesario asignar un puesto a una bateria",

    invalid_type_error: "formato invalido",
  }),
  departamentoId: z.uuidv4({
    required_error: "Es necesario asignar un departamento a una bateria",

    invalid_type_error: "formato invalido",
  }),
  cursos: z
    .array(cursoItemSchema, {
      required_error: "Debes proporcionar el arreglo de cursos",
      invalid_type_error: "El campo cursos debe ser un arreglo",
    })
    .min(1, { message: "Debe incluir al menos un curso" })
    .max(15, { message: "Limite de 15 curso por bateria alcanzado" }),
});
