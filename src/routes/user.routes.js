import express from "express";

import {
  getMyProfile,
  updateMyProfile,
  uploadProfileImage,
} from "../controllers/user.controller.js";

import authenticate from "../middleware/authenticate.js";
import validate from "../middleware/validate.js";
import upload from "../middleware/upload.js";

import { updateProfileSchema } from "../validators/user.validator.js";

const router = express.Router();

// Get the authenticated user's profile
/**
 * @swagger
 * /api/v1/users/me:
 *   get:
 *     summary: Get the authenticated user's profile
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profile retrieved successfully.
 *       401:
 *         description: Authentication required.
 *       404:
 *         description: User profile not found.
 *       500:
 *         description: Internal server error.
 */
router.get("/me", authenticate, getMyProfile);

// Update the authenticated user's profile
/**
 * @swagger
 * /api/v1/users/me:
 *   patch:
 *     summary: Update the authenticated user's profile
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             minProperties: 1
 *             properties:
 *               fullName:
 *                 type: string
 *                 minLength: 2
 *                 example: Kokebe Aschalew
 *               bio:
 *                 type: string
 *                 nullable: true
 *                 maxLength: 500
 *                 example: Software Engineering student.
 *     responses:
 *       200:
 *         description: Profile updated successfully.
 *       400:
 *         description: Invalid profile data or no fields provided.
 *       401:
 *         description: Authentication required.
 *       500:
 *         description: Internal server error.
 */
router.patch(
  "/me",
  authenticate,
  validate(updateProfileSchema),
  updateMyProfile
);

// Upload the authenticated user's profile picture
/**
 * @swagger
 * /api/v1/users/me/profile-image:
 *   post:
 *     summary: Upload the authenticated user's profile picture
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - profileImage
 *             properties:
 *               profileImage:
 *                 type: string
 *                 format: binary
 *                 description: JPEG, PNG, or WebP image (maximum 2 MB).
 *     responses:
 *       200:
 *         description: Profile picture uploaded successfully.
 *       400:
 *         description: No image selected or invalid image format.
 *       401:
 *         description: Authentication required.
 *       500:
 *         description: Failed to upload profile picture.
 */
router.post(
  "/me/profile-image",
  authenticate,
  upload.single("profileImage"),
  uploadProfileImage
);

export default router;