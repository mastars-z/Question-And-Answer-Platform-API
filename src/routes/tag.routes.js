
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
/**
 * @swagger
 * /api/v1/tags:
 *   get:
 *     summary: Get all tags
 *     tags: [Tags]
 *     responses:
 *       200:
 *         description: Tags retrieved successfully.
 *       500:
 *         description: Internal server error.
 */
router.get("/", getTags);

// Create a tag (Admin only)
/**
 * @swagger
 * /api/v1/tags:
 *   post:
 *     summary: Create a new tag
 *     tags: [Tags]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 30
 *                 example: javascript
 *     responses:
 *       201:
 *         description: Tag created successfully.
 *       400:
 *         description: Invalid tag name.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Admin access required.
 *       409:
 *         description: Tag already exists.
 *       500:
 *         description: Internal server error.
 */
router.post(
  "/",
  authenticate,
  authorize("ADMIN"),
  validate(createTagSchema),
  createTag
);

// Assign tags to your own question
/**
 * @swagger
 * /api/v1/tags/questions/{questionId}:
 *   post:
 *     summary: Assign tags to a question
 *     tags: [Tags]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: questionId
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID of the question.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - tagIds
 *             properties:
 *               tagIds:
 *                 type: array
 *                 minItems: 1
 *                 maxItems: 10
 *                 items:
 *                   type: integer
 *                   minimum: 1
 *                 example: [1, 2, 3]
 *     responses:
 *       200:
 *         description: Tags assigned successfully.
 *       400:
 *         description: Invalid question ID or tag IDs.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: You are not allowed to modify this question.
 *       404:
 *         description: Question or tag not found.
 *       500:
 *         description: Internal server error.
 */
router.post(
  "/questions/:questionId",
  authenticate,
  validate(assignTagsSchema),
  assignTagsToQuestion
);

// Remove a tag from your own question
/**
 * @swagger
 * /api/v1/tags/questions/{questionId}/{tagId}:
 *   delete:
 *     summary: Remove a tag from your own question
 *     tags: [Tags]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: questionId
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID of the question.
 *       - in: path
 *         name: tagId
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID of the tag to remove.
 *     responses:
 *       200:
 *         description: Tag removed successfully.
 *       400:
 *         description: Invalid question ID or tag ID.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: You are not allowed to modify this question.
 *       404:
 *         description: Question not found or tag not assigned.
 *       500:
 *         description: Internal server error.
 */
router.delete(
  "/questions/:questionId/:tagId",
  authenticate,
  removeTagFromQuestion
);

export default router;
