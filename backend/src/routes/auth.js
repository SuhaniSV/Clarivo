import { Router } from "express";
import bcrypt from "bcryptjs";
import passport from "passport";
import User from "../models/User.js";

const router = Router();
const frontendAppUrl = process.env.FRONTEND_APP_URL || "https://suhanisv.github.io/Clarivo";
const safeUser = (user) => ({ id: user.id, name: user.name, email: user.email, avatar: user.avatar, provider: user.provider });
const requireAuth = (req, res, next) => req.isAuthenticated() ? next() : res.status(401).json({ message: "Please sign in first." });

router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body || {};
    if (!name?.trim() || !email?.trim() || typeof password !== "string" || password.length < 8) return res.status(400).json({ message: "Enter your name, a valid email and a password of at least 8 characters." });
    const normalizedEmail = email.trim().toLowerCase();
    if (await User.exists({ email: normalizedEmail })) return res.status(409).json({ message: "An account with this email already exists." });
    const user = await User.create({ name: name.trim(), email: normalizedEmail, passwordHash: await bcrypt.hash(password, 12), provider: "local" });
    req.login(user, (error) => error ? res.status(500).json({ message: "Could not start session." }) : res.status(201).json({ user: safeUser(user) }));
  } catch (error) { if (error.code === 11000) return res.status(409).json({ message: "Email already registered." }); res.status(500).json({ message: "Registration failed." }); }
});

router.post("/login", async (req, res) => {
  try {
    const email = req.body?.email?.trim().toLowerCase();
    const password = req.body?.password;
    if (!email || typeof password !== "string") return res.status(400).json({ message: "Email and password are required." });
    const user = await User.findOne({ email }).select("+passwordHash");
    if (!user?.passwordHash || !(await bcrypt.compare(password, user.passwordHash))) return res.status(401).json({ message: "Incorrect email or password." });
    req.login(user, (error) => error ? res.status(500).json({ message: "Could not start session." }) : res.json({ user: safeUser(user) }));
  } catch { res.status(500).json({ message: "Login failed." }); }
});

router.get("/google", (req, res, next) => {
  if (!process.env.GOOGLE_CLIENT_ID) return res.status(503).json({ message: "Google sign-in is not configured yet." });
  passport.authenticate("google", { scope: ["profile", "email"] })(req, res, next);
});
router.get("/google/callback", (req, res, next) => {
  passport.authenticate("google", { failureRedirect: frontendAppUrl + "/?auth=failed" })(req, res, () => {
    req.session.save(() => res.redirect(frontendAppUrl + "/?auth=success"));
  });
});

router.get("/me", requireAuth, (req, res) => res.json({ user: safeUser(req.user) }));
router.post("/logout", (req, res) => req.logout((error) => {
  if (error) return res.status(500).json({ message: "Logout failed." });
  req.session.destroy(() => res.clearCookie("clarivo.sid", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: process.env.NODE_ENV === "production" ? "none" : "lax" }).json({ message: "Signed out." }));
}));

export default router;
