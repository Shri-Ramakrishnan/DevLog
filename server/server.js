import cookieParser from "cookie-parser";
import cors from "cors";
import dns from "node:dns";
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import express from "express";
import mongoose from "mongoose";
import morgan from "morgan";

import adminRoutes from "./routes/adminRoutes.js";
import articleRoutes from "./routes/articleRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import commentRoutes from "./routes/commentRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";
import socialRoutes from "./routes/socialRoutes.js";

import { errorHandler, notFound } from "./middleware/errorMiddleware.js";
import seedAdmin from "./utils/seedAdmin.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dns.setServers(["8.8.8.8", "8.8.4.4"]);

const app = express();

/*
====================================================
CORS FIX FOR LOCAL + VERCEL PRODUCTION
====================================================
IMPORTANT:
In Render Environment Variables set:

CLIENT_URL=https://devlog-one-pearl.vercel.app

OR if multiple origins needed:

CLIENT_URL=http://localhost:5173,https://devlog-one-pearl.vercel.app
====================================================
*/

const allowedOrigins = (
  process.env.CLIENT_URL ||
  "http://localhost:5173,https://devlog-one-pearl.vercel.app"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: function (origin, callback) {
      // Allow requests with no origin (Postman, mobile apps, health checks)
      if (!origin) {
        return callback(null, true);
      }

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      console.log("Blocked by CORS:", origin);
      return callback(new Error("CORS origin not allowed"));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan("dev"));

app.use(
  "/uploads",
  express.static(path.join(__dirname, "uploads"))
);

/*
====================================================
HEALTH CHECK ROUTE
====================================================
*/
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "DevLog backend is running successfully",
  });
});

/*
====================================================
API ROUTES
====================================================
*/
app.use("/api/auth", authRoutes);
app.use("/api/articles", articleRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/social", socialRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/profiles", profileRoutes);
app.use("/api/admin", adminRoutes);

/*
====================================================
ERROR HANDLERS
====================================================
*/
app.use(notFound);
app.use(errorHandler);

/*
====================================================
PORT
====================================================
*/
const port = process.env.PORT || 5000;

/*
====================================================
MONGODB CONNECTION
====================================================
*/
const connectDB = async () => {
  const { MONGODB_URI } = process.env;

  if (!MONGODB_URI) {
    throw new Error("MONGODB_URI is not defined.");
  }

  try {
    const connection = await mongoose.connect(MONGODB_URI);

    console.log(
      `MongoDB connected: ${connection.connection.host}`
    );

    return connection;
  } catch (error) {
    console.error(
      "MongoDB connection failed:",
      error.message
    );
    process.exit(1);
  }
};

mongoose.connection.on("error", (error) => {
  console.error(
    "MongoDB runtime error:",
    error.message
  );
});

/*
====================================================
START SERVER
====================================================
*/
const startServer = async () => {
  await connectDB();

  await seedAdmin();

  app.listen(port, () => {
    console.log(`DevLog API running on port ${port}`);
    console.log("Allowed CORS Origins:", allowedOrigins);
  });
};

startServer().catch((error) => {
  console.error(
    "Failed to start server:",
    error.message
  );
  process.exit(1);
});