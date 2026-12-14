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
router.get("/me", authenticate, getMyProfile);

// Update the authenticated user's profile
router.patch(
  "/me",
  authenticate,
  validate(updateProfileSchema),
  updateMyProfile
);

// Upload the authenticated user's profile picture
router.post(
  "/me/profile-image",
  authenticate,
  upload.single("profileImage"),
  uploadProfileImage
);

export default router;