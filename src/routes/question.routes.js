
import express from "express";

import {
  createQuestion,
  getQuestions,
  getQuestionById,
  updateQuestion,
  deleteQuestion,
} from "../controllers/question.controller.js";

import authenticate from "../middleware/authenticate.js";
import validate from "../middleware/validate.js";

import {
  createQuestionSchema,
  updateQuestionSchema,
} from "../validators/question.validator.js";

const router = express.Router();

// Get all questions
router.get("/", getQuestions);

// Get one question
router.get("/:id", getQuestionById);

// Create a question (authenticated users)
router.post(
  "/",
  authenticate,
  validate(createQuestionSchema),
  createQuestion
);

// Update your own question
router.patch(
  "/:id",
  authenticate,
  validate(updateQuestionSchema),
  updateQuestion
);

// Delete your own question
router.delete("/:id", authenticate, deleteQuestion);

export default router;
