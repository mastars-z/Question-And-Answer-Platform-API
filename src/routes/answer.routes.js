import express from "express";
import { deleteAnswerController, getAnswerByIdController, updateAnswerController } from "../controllers/answer.controller.js";
import { createAnswerCommentController, getAnswerCommentsController } from "../controllers/comment.controller.js";
import { voteOnAnswerController } from "../controllers/vote.controller.js";
import authenticate from "../middleware/authenticate.js";

const router = express.Router()


/**
 * @swagger
 * /api/v1/answers/{answerId}:
 *   get:
 *     summary: Get an answer by ID
 *     tags: [Answers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: answerId
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID of the answer.
 *     responses:
 *       200:
 *         description: Answer retrieved successfully.
 *       400:
 *         description: Invalid answer ID.
 *       401:
 *         description: Authentication required.
 *       404:
 *         description: Answer not found.
 *       500:
 *         description: Internal server error.
 */

router.get("/:answerId", authenticate, getAnswerByIdController)


/**
 * @swagger
 * /api/v1/answers/{answerId}/comments:
 *   get:
 *     summary: Get all comments on an answer
 *     tags: [Comments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: answerId
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID of the answer.
 *     responses:
 *       200:
 *         description: Comments retrieved successfully.
 *       400:
 *         description: Invalid answer ID.
 *       401:
 *         description: Authentication required.
 *       404:
 *         description: Answer not found.
 *       500:
 *         description: Internal server error.
 */

router.get("/:answerId/comments", authenticate, getAnswerCommentsController)


/**
 * @swagger
 * /api/v1/answers/{answerId}:
 *   patch:
 *     summary: Update your own answer
 *     tags: [Answers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: answerId
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID of the answer to update.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - content
 *             properties:
 *               content:
 *                 type: string
 *                 minLength: 1
 *                 example: JWT uses access tokens and refresh tokens for authentication.
 *     responses:
 *       200:
 *         description: Answer updated successfully.
 *       400:
 *         description: Invalid answer ID or answer content.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: You are not allowed to update this answer.
 *       404:
 *         description: Answer not found.
 *       500:
 *         description: Internal server error.
 */

router.patch("/:answerId", authenticate, updateAnswerController)

/**
 * @swagger
 * /api/v1/answers/{answerId}:
 *   delete:
 *     summary: Delete your own answer
 *     tags: [Answers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: answerId
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID of the answer to delete.
 *     responses:
 *       200:
 *         description: Answer deleted successfully.
 *       400:
 *         description: Invalid answer ID.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: You are not allowed to delete this answer.
 *       404:
 *         description: Answer not found.
 *       500:
 *         description: Internal server error.
 */

router.delete("/:answerId", authenticate, deleteAnswerController)


/**
 * @swagger
 * /api/v1/answers/{answerId}/comments:
 *   post:
 *     summary: Add a comment to an answer
 *     tags: [Comments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: answerId
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID of the answer to comment on.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - content
 *             properties:
 *               content:
 *                 type: string
 *                 minLength: 1
 *                 example: This answer explains the concept clearly.
 *     responses:
 *       201:
 *         description: Comment created successfully.
 *       400:
 *         description: Invalid answer ID or comment content.
 *       401:
 *         description: Authentication required.
 *       404:
 *         description: Answer not found.
 *       500:
 *         description: Internal server error.
 */

router.post("/:answerId/comments",authenticate, createAnswerCommentController)


/**
 * @swagger
 * /api/v1/answers/{answerId}/vote:
 *   post:
 *     summary: Vote on an answer
 *     tags: [Votes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: answerId
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID of the answer to vote on.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - voteType
 *             properties:
 *               voteType:
 *                 type: string
 *                 enum: [UP, DOWN]
 *                 example: UP
 *     responses:
 *       200:
 *         description: Vote created or updated successfully.
 *       400:
 *         description: Invalid answer ID or vote type.
 *       401:
 *         description: Authentication required.
 *       404:
 *         description: Answer not found.
 *       500:
 *         description: Internal server error.
 */

router.post("/:answerId/vote",authenticate, voteOnAnswerController)

export default router;