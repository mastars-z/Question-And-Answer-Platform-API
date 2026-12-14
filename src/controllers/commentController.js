
import { createAnswerComment, getAnswerComments, createQuestionComment, getQuestionComments } from "../services/commentService.js";

export async function createAnswerCommentController(req, res) {
    const answerId = Number(req.params.answerId)
    const content = req.body.content
    const authorId = Number(req.user.userId)
    if(!Number.isInteger(answerId) || answerId <= 0 || typeof content !== "string" || content.trim().length === 0){
        return res.status(400).json({
            success: false,
            error: "Invalid answer ID or request body content."
        })
    }
    const answerComment = await createAnswerComment(answerId, authorId, content.trim())
    if(!answerComment){
        return res.status(404).json({
            success: false,
            error: "Answer not found."
        })
    }
    return res.status(201).json({
        success:  true,
        data: answerComment
    })
}

export async function getAnswerCommentsController(req, res) {
    const answerId = Number(req.params.answerId)
    if(!Number.isInteger(answerId) || answerId <= 0 ){
        return res.status(400).json({
            success: false,
            error: "Invalid answer ID."
        })
    }
    const comments = await getAnswerComments(answerId)
    if(!comments){
        return res.status(404).json({
            success: false,
            error: "Answer not found."
        })
    }
    return res.status(200).json({
        success: true,
        data: comments
    })
}

export async function createQuestionCommentController(req, res) {
    const questionId = Number(req.params.questionId)
    const content = req.body.content
    const authorId = Number(req.user.userId)
    if(!Number.isInteger(questionId) || questionId <= 0 || typeof content !== "string" || content.trim().length === 0){
        return res.status(400).json({
            success: false,
            error: "Invalid question ID or request body content."
        })
    }
    const questionComment = await createQuestionComment(questionId, authorId, content.trim())
    if(!questionComment){
        return res.status(404).json({
            success: false,
            error: "Question not found."
        })
    }
    return res.status(201).json({
        success:  true,
        data: questionComment
    })
}

export async function getQuestionCommentsController(req, res) {
    const questionId = Number(req.params.questionId)
    if(!Number.isInteger(questionId) || questionId <= 0 ){
        return res.status(400).json({
            success: false,
            error: "Invalid question ID."
        })
    }
    const comments = await getQuestionComments(questionId)
    if(!comments){
        return res.status(404).json({
            success: false,
            error: "Question not found."
        })
    }
    return res.status(200).json({
        success: true,
        data: comments
    })
}