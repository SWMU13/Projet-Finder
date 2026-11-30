import express from "express";
import cors from "cors";
import chambresRoutes from "./route/chambres.js";
import hotelsRoutes from "./route/hotel.js";
import reservationsRoutes from "./route/reservations.js";
import authRoutes from "./route/auth.js";
import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";
const app = express();

app.use(cors({origin: "http://localhost:5173",credentials: true,}));
app.use(express.json());
app.use("/chambres", chambresRoutes);
app.use("/hotels", hotelsRoutes);
app.use("/reservations", reservationsRoutes);
app.use("/auth", authRoutes);




const spec = swaggerJsdoc({
  definition: {
    openapi: "3.0.0",
    info: { title: "Mon API", version: "1.0.0" },
    components: {
      securitySchemes: {
        bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
      },
    },
  },
  apis: ["./src/route/*.js"],
  tags: ["Hotels", "Chambres", "Reservations", "Authentification", "Comptes"],
});
app.use("/docs", swaggerUi.serve, swaggerUi.setup(spec));

app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

export default app;
