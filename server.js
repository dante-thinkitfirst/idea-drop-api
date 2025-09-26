import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import ideaRoutes from "./routes/ideaRoutes.js";
import authRouter from "./routes/authRoutes.js";
import { errorHandler } from "./middleware/errorHandler.js";
import connectDB from "./config/db.js";

dotenv.config();

const app = express();
// If behind a proxy (e.g., Vercel, Render, Heroku, Nginx), trust it so 'secure' cookies work
app.set("trust proxy", 1);
const PORT = process.env.PORT || 8000;

//Connect to MongoDB
connectDB();

// Configure CORS to allow credentials and a specific origin
const allowedOrigin =
  process.env.CLIENT_ORIGIN ||
  "http://localhost:3000" ||
  "https://idea-drop-ui-sigma.vercel.app/";
app.use(
  cors({
    origin: allowedOrigin,
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

//Routes
app.use("/api/ideas", ideaRoutes);
app.use("/api/auth", authRouter);

//404 Fallback Route
app.use((req, res, next) => {
  const error = new Error(`Route ${req.originalUrl} not found`);
  res.status(404);
  next(error);
});

//Error Handler
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
