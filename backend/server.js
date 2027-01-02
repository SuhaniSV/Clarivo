import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import session from "express-session";
import MongoStore from "connect-mongo";
import mongoose from "mongoose";
import passport from "passport";
import rateLimit from "express-rate-limit";
import authRoutes from "./src/routes/auth.js";
import "./src/config/passport.js";

const app = express();
const port = process.env.PORT || 10000;
const frontendUrl = process.env.FRONTEND_URL || "https://suhanisv.github.io";

if (!process.env.MONGODB_URI || !process.env.SESSION_SECRET) {
  console.error("Missing required MONGODB_URI or SESSION_SECRET environment variable.");
  process.exit(1);
}

app.set("trust proxy", 1);
app.use(helmet());
app.use(cors({ origin: frontendUrl.split(",").map((v) => v.trim()), credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 120, standardHeaders: "draft-7", legacyHeaders: false }));

app.use(session({
  name: "clarivo.sid",
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({ mongoUrl: process.env.MONGODB_URI, collectionName: "sessions" }),
  cookie: { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: process.env.NODE_ENV === "production" ? "none" : "lax", maxAge: 7 * 24 * 60 * 60 * 1000 }
}));
app.use(passport.initialize());
app.use(passport.session());

app.get("/", (_req, res) => res.json({ name: "Clarivo API", status: "ok" }));
app.get("/api/health", (_req, res) => res.json({ status: "healthy", database: mongoose.connection.readyState === 1 ? "connected" : "connecting" }));
app.use("/api/auth", authRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: "Something went wrong. Please try again." });
});

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    app.listen(port, () => console.log(`Clarivo API listening on port ${port}`));
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  });
