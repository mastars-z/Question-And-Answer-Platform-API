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
router.get("/", getQuestions);

// Get one question
router.get("/:id", getQuestionById);

// Create a question (authenticated users)
router.post("/", authenticate, validate(createQuestionSchema),createQuestion);

// Update your own question
router.patch("/:id", authenticate, validate(updateQuestionSchema), updateQuestion);

// Delete your own question
router.delete("/:id", authenticate, deleteQuestion);

// Create new answer
router.post("/:questionId/answers", authenticate, createAnswerController);
// Get All answers
router.get("/:questionId/answers", getAllAnswersController);

// Get comment on question and all questions
router.get("/:questionId/comments", getQuestionCommentsController);
router.post("/:questionId/comments", authenticate, createQuestionCommentController);

// Vote on question
router.post("/:questionId/vote", authenticate, voteOnQuestionController);
router.patch("/:questionId/answers/:answerId/accept", authenticate, acceptAnswerController)

export default router;
