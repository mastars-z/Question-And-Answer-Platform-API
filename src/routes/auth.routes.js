
import express from "express";

import {
  register,
  verifyEmail,
  login,
  refreshAccessToken,
  logout,
} from "../controllers/auth.controller.js";

import {
  registerSchema,
  loginSchema,
} from "../validators/auth.validator.js";

import validate from "../middleware/validate.js";

const router = express.Router();

// Registration
router.post("/register", validate(registerSchema), register);
router.get("/verify-email", verifyEmail);

// Login
router.post("/login", validate(loginSchema), login);

// Refresh access token
router.post("/refresh", refreshAccessToken);

// Logout
router.post("/logout", logout);

export default router;
