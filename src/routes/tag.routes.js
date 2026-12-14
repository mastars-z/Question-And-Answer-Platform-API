
import express from "express";

import {
  createTag,
  getTags,
  assignTagsToQuestion,
  removeTagFromQuestion,
} from "../controllers/tag.controller.js";

import authenticate from "../middleware/authenticate.js";
import authorize from "../middleware/authorize.js";
import validate from "../middleware/validate.js";

import {
  createTagSchema,
  assignTagsSchema,
} from "../validators/tag.validator.js";

const router = express.Router();

// Get all tags (public)
router.get("/", getTags);

// Create a tag (Admin only)
router.post(
  "/",
  authenticate,
  authorize("ADMIN"),
  validate(createTagSchema),
  createTag
);

// Assign tags to your own question
router.post(
  "/questions/:questionId",
  authenticate,
  validate(assignTagsSchema),
  assignTagsToQuestion
);

// Remove a tag from your own question
router.delete(
  "/questions/:questionId/:tagId",
  authenticate,
  removeTagFromQuestion
);

export default router;
