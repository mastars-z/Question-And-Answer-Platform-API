import { createAnswer, deleteAnswer, getAllAnswers, getAnswerById, updateAnswer, acceptAnswer } from "../services/answerService.js";

export async function createAnswerController(req, res){
    const questionId = Number(req.params.questionId)
    const content = req.body.content
    const authorId = Number(req.user.userId)
    if(!Number.isInteger(questionId) || questionId <= 0 || typeof content !== 'string' || content.trim().length === 0){
        return res.status(400).json({
            success: false,
            error: "Invalid question id or request body content."
        })
    }
    const answer = await createAnswer(questionId, authorId, content.trim())
    if(!answer){
        return res.status(404).json({
            success: false,
            error: "Question not found."
        })
    }
    return res.status(201).json({
        success: true,
        data: answer
    })
}

export async function getAllAnswersController(req, res) {
    const questionId = Number(req.params.questionId)
    if(!Number.isInteger(questionId) || questionId <= 0){
        return res.status(400).json({
            success: false,
            error: "Invalid question id."
        })
    }
    const answers = await getAllAnswers(questionId)
    if(!answers){
        return res.status(404).json({
            success: false,
            error: "Question not found."
        })
    }
    return res.status(200).json({
        success: true,
        data: answers
    })
}

export async function getAnswerByIdController(req, res) {
    const answerId = Number(req.params.answerId)
    if(!Number.isInteger(answerId) || answerId <= 0){
        return res.status(400).json({
            success: false,
            error: "Invalid answer ID."
        })
    }
    const answer = await getAnswerById(answerId)
    if(!answer){
        return res.status(404).json({
            success: false,
            error: "Answer not found."
        })
    }
    return res.status(200).json({
        success: true,
        data: answer
    })
}

export async function updateAnswerController(req, res) {
    const answerId = Number(req.params.answerId)
    const content = req.body.content
    const userId = Number(req.user.userId)
    const userRole = req.user.role
    if(!Number.isInteger(answerId) || answerId <= 0 || typeof content !== "string" || content.trim().length === 0){
        return res.status(400).json({
            success: false,
            error: "Invalid answer id or request body content."
        })
    }
    const updatedAnswer = await updateAnswer(answerId, content.trim(), userId, userRole)
    if(!updatedAnswer){
        return res.status(404).json({
            success: false,
            error: "Answer not found."
        })
    }
    if(updatedAnswer.forbidden === true){
        return res.status(403).json({
            success: false,
            error: "You are not allowed to update this answer"
        })
    }
    return res.status(200).json({
        success: true,
        data: updatedAnswer
    })
}

export async function deleteAnswerController(req, res){
    const answerId = Number(req.params.answerId)
    const userId = Number(req.user.userId)
    const userRole = req.user.role
    if(!Number.isInteger(answerId) || answerId <= 0){
        return res.status(400).json({
            success: false,
            error: "Invalid answer id."
        })
    }
    const deletedAnswer = await deleteAnswer(answerId, userId, userRole)
    if(!deletedAnswer){
        return res.status(404).json({
            success: false,
            error: "Answer not found."
        })
    }
    if(deletedAnswer.forbidden === true){
        return res.status(403).json({
            success: false,
            error: "You are not allowed to delete this answer"
        })
    }
    return res.status(200).json({
        success: true,
        data : deletedAnswer
    })
}

export async function acceptAnswerController(req, res) {
    const questionId = Number(req.params.questionId)
    const answerId = Number(req.params.answerId)
    const userId = Number(req.user.userId )
    if(!Number.isInteger(questionId) || questionId <= 0 || !Number.isInteger(answerId) || answerId <= 0){
        return res.status(400).json({
            success: false,
            error: "Invalid answer or question id."
        })
    }
    const data = await acceptAnswer(questionId, answerId, userId)
    if(data.doesExist === false){
        return res.status(404).json({
            success: false,
            error: "Answer or Question not found."
        })
    }
    if(data.forbidden === true){
        return res.status(403).json({
            success: false,
            error: "You are not allowed to accept this answer"
        })
    }
    return res.status(200).json({
        success: true,
        data
    })
}