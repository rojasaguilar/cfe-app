import { z } from "zod";

export const createCuentaUsuarioSchema = z
  .strictObject({
    // empleadoId: z.uuidv4({
    //   error: "Formato de empleadoId inválido",
    // }),

    email: z.email({
      error: "Formato de correo inválido",
    }),

    password: z
      .string()
      .min(8, "La contraseña debe tener al menos 8 caracteres")
      .max(30, "La contraseña no puede superar los 30 caracteres")
      .regex(
        /^(?=.*[a-zA-Z])(?=.*\d).+$/,
        "Debe contener al menos una letra y un número",
      ),

    passwordConfirm: z
      .string()
      .min(8, "La contraseña debe tener al menos 8 caracteres")
      .max(30, "La contraseña no puede superar los 30 caracteres")
      .regex(
        /^(?=.*[a-zA-Z])(?=.*\d).+$/,
        "Debe contener al menos una letra y un número",
      ),

    rol: z.enum(["administrador", "jefe-departamento", "empleado"]),
  })
  .refine((data) => data.password === data.passwordConfirm, {
    error: "Las contraseñas no coinciden",
    path: ["passwordConfirm"],
  });
