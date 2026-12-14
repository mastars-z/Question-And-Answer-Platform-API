import express from "express";
import { createAnswerController, getAllAnswersController } from "../controllers/answerController.js";
import { createQuestionCommentController, getQuestionCommentsController } from "../controllers/commentController.js";
import { voteOnQuestionController } from "../controllers/voteController.js";

const router = express.Router()

router.post("/:questionId/answers", createAnswerController)
router.get("/:questionId/answers", getAllAnswersController)
router.get("/:questionId/comments", getQuestionCommentsController)
router.post("/:questionId/comments", createQuestionCommentController)
router.post("/:questionId/vote", voteOnQuestionController)

export default router