import express from "express";
// Student A: Question controllers
import {createQuestion, getQuestions, getQuestionById, updateQuestion, deleteQuestion} from "../controllers/question.controller.js";
// Student B: Answer, comment, and vote controllers
import {acceptAnswerController, createAnswerController, getAllAnswersController} from "../controllers/answer.controller.js";
import {createQuestionCommentController, getQuestionCommentsController} from "../controllers/comment.controller.js";
import { voteOnQuestionController } from "../controllers/vote.controller.js";

//Middleware
import authenticate from "../middleware/authenticate.js";
import validate from "../middleware/validate.js";

import {createQuestionSchema, updateQuestionSchema} from "../validators/question.validator.js";

const router = express.Router();

// Get all questions

/**
 * @swagger
 * /api/v1/questions:
 *   get:
 *     summary: Get all questions
 *     tags: [Questions]
 *     description: Retrieve questions with optional searching, pagination, and sorting.
 *     parameters:
 *       - in: query
 *         name: search
 *         required: false
 *         schema:
 *           type: string
 *         description: Search questions by title or description.
 *       - in: query
 *         name: page
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number.
 *       - in: query
 *         name: limit
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Number of questions per page.
 *       - in: query
 *         name: sort
 *         required: false
 *         schema:
 *           type: string
 *           enum: [newest, popular, unanswered]
 *           default: newest
 *         description: Sorting method.
 *     responses:
 *       200:
 *         description: Questions retrieved successfully.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Questions retrieved successfully
 *               data:
 *                 questions: []
 *                 hasNextPage: false
 *                 hasPreviousPage: false
 *               pagination:
 *                 page: 1
 *                 limit: 10
 *                 total: 0
 *                 totalPages: 0
 *       400:
 *         description: Invalid pagination or sorting parameters.
 *       500:
 *         description: Internal server error.
 */

router.get("/", getQuestions);

// Get one question

/**
 * @swagger
 * /api/v1/questions/{id}:
 *   get:
 *     summary: Get a question by ID
 *     tags: [Questions]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID of the question.
 *     responses:
 *       200:
 *         description: Question retrieved successfully.
 *       400:
 *         description: Invalid question ID.
 *       404:
 *         description: Question not found.
 *       500:
 *         description: Internal server error.
 */

router.get("/:id", getQuestionById);

// Create a question (authenticated users)

/**
 * @swagger
 * /api/v1/questions:
 *   post:
 *     summary: Create a new question
 *     tags: [Questions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateQuestionRequest'
 *     responses:
 *       201:
 *         description: Question created successfully.
 *       400:
 *         description: Invalid question data.
 *       401:
 *         description: Authentication required.
 *       500:
 *         description: Internal server error.
 */

router.post("/", authenticate, validate(createQuestionSchema),createQuestion);

// Update your own question

/**
 * @swagger
 * /api/v1/questions/{id}:
 *   patch:
 *     summary: Update your own question
 *     tags: [Questions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID of the question to update.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateQuestionRequest'
 *     responses:
 *       200:
 *         description: Question updated successfully.
 *       400:
 *         description: Invalid question ID or request data.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: You can only update your own questions.
 *       404:
 *         description: Question not found.
 *       500:
 *         description: Internal server error.
 */

router.patch("/:id", authenticate, validate(updateQuestionSchema), updateQuestion);

// Delete your own question

/**
 * @swagger
 * /api/v1/questions/{id}:
 *   delete:
 *     summary: Delete your own question
 *     tags: [Questions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID of the question to delete.
 *     responses:
 *       200:
 *         description: Question deleted successfully.
 *       400:
 *         description: Invalid question ID.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: You can only delete your own questions.
 *       404:
 *         description: Question not found.
 *       500:
 *         description: Internal server error.
 */

router.delete("/:id", authenticate, deleteQuestion);

// Create new answer

/**
 * @swagger
 * /api/v1/questions/{questionId}/answers:
 *   post:
 *     summary: Create an answer for a question
 *     tags: [Answers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: questionId
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID of the question to answer.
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
 *                 example: JWT uses access and refresh tokens to manage authentication.
 *     responses:
 *       201:
 *         description: Answer created successfully.
 *       400:
 *         description: Invalid question ID or answer content.
 *       401:
 *         description: Authentication required.
 *       404:
 *         description: Question not found.
 */

router.post("/:questionId/answers", authenticate, createAnswerController);
// Get All answers

/**
 * @swagger
 * /api/v1/questions/{questionId}/answers:
 *   get:
 *     summary: Get all answers for a question
 *     tags: [Answers]
 *     parameters:
 *       - in: path
 *         name: questionId
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID of the question.
 *     responses:
 *       200:
 *         description: Answers retrieved successfully.
 *       400:
 *         description: Invalid question ID.
 *       404:
 *         description: Question not found.
 *       500:
 *         description: Internal server error.
 */

router.get("/:questionId/answers", getAllAnswersController);

// Get comment on question and all questions

/**
 * @swagger
 * /api/v1/questions/{questionId}/comments:
 *   get:
 *     summary: Get all comments on a question
 *     tags: [Comments]
 *     parameters:
 *       - in: path
 *         name: questionId
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID of the question.
 *     responses:
 *       200:
 *         description: Comments retrieved successfully.
 *       400:
 *         description: Invalid question ID.
 *       404:
 *         description: Question not found.
 *       500:
 *         description: Internal server error.
 */

router.get("/:questionId/comments", getQuestionCommentsController);


/**
 * @swagger
 * /api/v1/questions/{questionId}/comments:
 *   post:
 *     summary: Add a comment to a question
 *     tags: [Comments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: questionId
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID of the question to comment on.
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
 *                 example: This is a helpful explanation.
 *     responses:
 *       201:
 *         description: Comment created successfully.
 *       400:
 *         description: Invalid question ID or comment content.
 *       401:
 *         description: Authentication required.
 *       404:
 *         description: Question not found.
 */

router.post("/:questionId/comments", authenticate, createQuestionCommentController);

// Vote on question

/**
 * @swagger
 * /api/v1/questions/{questionId}/vote:
 *   post:
 *     summary: Vote on a question
 *     tags: [Votes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: questionId
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID of the question to vote on.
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
 *         description: Invalid question ID or vote type.
 *       401:
 *         description: Authentication required.
 *       404:
 *         description: Question not found.
 */

router.post("/:questionId/vote", authenticate, voteOnQuestionController);

/**
 * @swagger
 * /api/v1/questions/{questionId}/answers/{answerId}/accept:
 *   patch:
 *     summary: Accept an answer to your question
 *     tags: [Answers]
 *     description: Only the owner of the question can accept an answer.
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
 *         name: answerId
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID of the answer to accept.
 *     responses:
 *       200:
 *         description: Answer accepted successfully.
 *       400:
 *         description: Invalid question ID or answer ID.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Only the question owner can accept an answer.
 *       404:
 *         description: Question or answer not found.
 */

router.patch("/:questionId/answers/:answerId/accept", authenticate, acceptAnswerController)

export default router;
