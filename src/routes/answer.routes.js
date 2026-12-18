import express from "express";
import { deleteAnswerController, getAnswerByIdController, updateAnswerController } from "../controllers/answer.controller.js";
import { createAnswerCommentController, getAnswerCommentsController } from "../controllers/comment.controller.js";
import { voteOnAnswerController } from "../controllers/vote.controller.js";
import authenticate from "../middleware/authenticate.js";

const router = express.Router()

router.get("/:answerId", authenticate, getAnswerByIdController)
router.get("/:answerId/comments", authenticate, getAnswerCommentsController)
router.patch("/:answerId", authenticate, updateAnswerController)
router.delete("/:answerId", authenticate, deleteAnswerController)
router.post("/:answerId/comments",authenticate, createAnswerCommentController)
router.post("/:answerId/vote",authenticate, voteOnAnswerController)

export default router;