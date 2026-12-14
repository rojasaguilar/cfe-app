import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import morgan from "morgan";

import authRouter from "./modules/auth/auth.router.js";
import depaRouter from "./modules/departamentos/depa.router.js";
import globalErrorHandler from "./middlewares/error.handler.js";
import puestoRouter from "./modules/puestos/puesto.router.js";
import plazaRouter from "./modules/plazas/plaza.router.js";
import empleadoRouter from "./modules/empleados/empleado.router.js";
import bateriaRouter from "./modules/baterias/bateria.router.js";
import cursosRouter from "./modules/cursos/curso.router.js";
import planRouter from "./modules/planCapacitacion/plan.router.js";
import eventRouter from "./events/events.router.js";
import necesidadRouter from "./modules/necesidad/necesidad.router.js";
import inscripcionesRouter from "./modules/inscripciones/inscripcion.routes.js";
import metricasRouter from "./modules/metricas/routes/metricas.routes.js";

//listeners
import { registerPlanListeners } from "./events/listeners/plan.listener.js";
import { loginListener } from "./events/listeners/login.listener.js";
import { NecesidadListeners } from "./events/listeners/necesidad.listener.js";

import envVars from "./config/config.dotenv.js";

const app = express();

app.use(express.json({ limit: "2mb" }));
app.use(cookieParser());
app.use(morgan("dev"));

app.use(
  cors({
    origin: envVars.FRONTEND_URL, // La URL exacta de tu frontend en Vite
    // origin: "http://127.0.0.1:5500", // La URL exacta de tu frontend en Vite
    credentials: true, // Permite el paso de cookies
  }),
);

app.use("/api/v1/planes", express.json({ limit: "10mb" }));

// Montar el router bajo el prefijo '/api/v1/auth'
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/departamentos", depaRouter);
app.use("/api/v1/puestos", puestoRouter);
app.use("/api/v1/plazas", plazaRouter);
app.use("/api/v1/empleados", empleadoRouter);
app.use("/api/v1/baterias", bateriaRouter);
app.use("/api/v1/cursos", cursosRouter);
app.use("/api/v1/planes", planRouter);
app.use("/api/v1/events", eventRouter);
app.use("/api/v1/necesidades", necesidadRouter);
app.use("/api/v1/inscripciones", inscripcionesRouter);
app.use("/api/v1/metricas", metricasRouter);

app.use(globalErrorHandler);

//listeners
registerPlanListeners();
loginListener();
NecesidadListeners();

export default app;
