
import { voteOnAnswer, voteOnQuestion } from "../services/voteService.js";

export async function voteOnAnswerController(req, res) {
    const answerId = Number(req.params.answerId);
    const voteType = req.body.voteType;
    const authorId = Number(req.user.userId);

    if (
        !Number.isInteger(answerId) ||
        answerId <= 0 ||
        !["UP", "DOWN"].includes(voteType)
    ) {
        return res.status(400).json({
            success: false,
            error: "Invalid answer id or vote type."
        });
    }

    const vote = await voteOnAnswer(answerId, authorId, voteType);

    if (!vote) {
        return res.status(404).json({
            success: false,
            error: "Answer not found."
        });
    }

    if (vote.forbidden) {
        return res.status(403).json({
            success: false,
            error: "You cannot vote on your own answer."
        });
    }

    return res.status(200).json({
        success: true,
        data: vote
    });
}

export async function voteOnQuestionController(req, res) {
    const questionId = Number(req.params.questionId);
    const voteType = req.body.voteType;
    const authorId = Number(req.user.userId);

    if (
        !Number.isInteger(questionId) ||
        questionId <= 0 ||
        !["UP", "DOWN"].includes(voteType)
    ) {
        return res.status(400).json({
            success: false,
            error: "Invalid question id or vote type."
        });
    }

    const vote = await voteOnQuestion(questionId, authorId, voteType);

    if (!vote) {
        return res.status(404).json({
            success: false,
            error: "Question not found."
        });
    }

    if (vote.forbidden) {
        return res.status(403).json({
            success: false,
            error: "You cannot vote on your own question."
        });
    }

    return res.status(200).json({
        success: true,
        data: vote
    });
}
