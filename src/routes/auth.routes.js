
import express from "express";

import {
  register,
  login,
  refreshAccessToken,
  logout,
  verifyEmail
} from "../controllers/auth.controller.js";

import {
  registerSchema,
  loginSchema,
} from "../validators/auth.validator.js";

import validate from "../middleware/validate.js";

const router = express.Router();

// Verify Email

/**
 * @swagger
 * /api/v1/auth/verify-email:
 *   get:
 *     summary: Verify a user's email address
 *     tags: [Authentication]
 *     description: Verifies the user's email using the token sent to their email address.
 *     parameters:
 *       - in: query
 *         name: token
 *         required: true
 *         schema:
 *           type: string
 *         description: Email verification token.
 *     responses:
 *       200:
 *         description: Email verified successfully.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Email verified successfully. You can now log in.
 *       400:
 *         description: Verification token is missing, invalid, or expired.
 */

router.get("/verify-email", verifyEmail);

// Registration

/**
 * @swagger
 * /api/v1/auth/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RegisterRequest'
 *     responses:
 *       201:
 *         description: Registration successful. Verification email sent.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Registration successful
 *               data:
 *                 user:
 *                   id: 1
 *                   fullName: Example User
 *                   email: user@example.com
 *                   role: USER
 *                   isEmailVerified: false
 *       409:
 *         description: An account with this email already exists.
 *       500:
 *         description: Internal server error.
 */

router.post("/register", validate(registerSchema), register);

// Login

/**
 * @swagger
 * /api/v1/auth/login:
 *   post:
 *     summary: Log in an existing user
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginRequest'
 *     responses:
 *       200:
 *         description: Login successful. Returns an access token and user information.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Login successful
 *               data:
 *                 accessToken: eyJhbGciOiJIUzI1NiJ9.example
 *                 user:
 *                   id: 1
 *                   fullName: Example User
 *                   email: user@example.com
 *                   role: USER
 *                   isEmailVerified: true
 *       401:
 *         description: Invalid email or password.
 *       403:
 *         description: Account is blocked or email is not verified.
 *       500:
 *         description: Internal server error.
 */

router.post("/login", validate(loginSchema), login);

// Refresh access token

/**
 * @swagger
 * /api/v1/auth/refresh:
 *   post:
 *     summary: Refresh the access token
 *     tags: [Authentication]
 *     description: Uses the refreshToken HttpOnly cookie to generate a new access token and rotate the refresh token.
 *     responses:
 *       200:
 *         description: Access token refreshed successfully.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Access token refreshed successfully
 *               data:
 *                 accessToken: eyJhbGciOiJIUzI1NiJ9.example
 *       401:
 *         description: Refresh token is missing, invalid, or expired.
 *       403:
 *         description: Account is unavailable.
 */

router.post("/refresh", refreshAccessToken);

// Logout

/**
 * @swagger
 * /api/v1/auth/logout:
 *   post:
 *     summary: Log out the current user
 *     tags: [Authentication]
 *     description: Revokes the refresh token stored in the HttpOnly cookie and clears the cookie.
 *     responses:
 *       200:
 *         description: Logout successful.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Logout successful
 *       500:
 *         description: Internal server error.
 */

router.post("/logout", logout);

export default router;
