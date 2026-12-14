import express from "express";
import { deleteAnswerController, getAnswerByIdController, updateAnswerController } from "../controllers/answerController.js";
import { createAnswerCommentController, getAnswerCommentsController } from "../controllers/commentController.js";
import { voteOnAnswerController } from "../controllers/voteController.js";
import authenticate from "../middleware/authenticate.js";

const router = express.Router()

router.get("/:answerId", getAnswerByIdController)
router.patch("/:answerId", authenticate, updateAnswerController)
router.delete("/:answerId", authenticate, deleteAnswerController)
router.get("/:answerId/comments", getAnswerCommentsController)
router.post("/:answerId/comments",authenticate, createAnswerCommentController)
router.post("/:answerId/vote",authenticate, voteOnAnswerController)

export default router;