import express from "express";
import { deleteAnswerController, getAnswerByIdController, updateAnswerController } from "../controllers/answerController.js";
import { createAnswerCommentController, getAnswerCommentsController } from "../controllers/commentController.js";
import { voteOnAnswerController } from "../controllers/voteController.js";

const router = express.Router()

router.get("/:answerId", getAnswerByIdController)
router.patch("/:answerId", updateAnswerController)
router.delete("/:answerId", deleteAnswerController)
router.get("/:answerId/comments", getAnswerCommentsController)
router.post("/:answerId/comments", createAnswerCommentController)
router.post("/:answerId/vote", voteOnAnswerController)

export default router;