import { z } from "zod";

const uuidSchema = (entidad) =>
  z
    .uuidv4({
      error: `El identificador de ${entidad} no es válido`,
    })
    .transform((id) => id.toLowerCase());

const ofertaAporteSchema = z.strictObject({
  ofertaId: uuidSchema("la oferta"),

  empleados: z
    .array(uuidSchema("el empleado"), {
      error: "Debe proporcionar un arreglo de empleados",
    })
    .min(1, "Debe proponer al menos un empleado por oferta")
    .refine(
      (empleados) => new Set(empleados).size === empleados.length,
      {
        error: "No se puede repetir un empleado en la misma oferta",
      },
    ),
});

export const createAporteSchema = z
  .strictObject({
    enviar: z.boolean({
      error: "El campo enviar debe ser un booleano",
    }).default(false),

    ofertas: z.array(ofertaAporteSchema, {
      error: "Debe proporcionar un arreglo de ofertas",
    }),
  })
  .superRefine((data, ctx) => {
    const ofertasRegistradas = new Set();

    data.ofertas.forEach((oferta, index) => {
      if (ofertasRegistradas.has(oferta.ofertaId)) {
        ctx.addIssue({
          code: "custom",
          path: ["ofertas", index, "ofertaId"],
          message: "La oferta ya se encuentra en la aportación",
        });
      }

      ofertasRegistradas.add(oferta.ofertaId);
    });

    if (data.enviar && data.ofertas.length === 0) {
      ctx.addIssue({
        code: "custom",
        path: ["ofertas"],
        message:
          "Debe proponer al menos una oferta para enviar la aportación",
      });
    }
  });

export const createAporteParamsSchema = z.strictObject({
  planId: uuidSchema("el plan"),
});