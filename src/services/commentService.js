import {prisma} from "../config/database.js"

export async function createAnswerComment(answerId, authorId, content) {
    const answer = await prisma.answer.findUnique({where: {id: answerId}})
    if(!answer){
        return null
    }
    return prisma.comment.create({data: {
        answerId,
        authorId,
        content
    }})
}

export async function getAnswerComments(answerId) {
    const answer = await prisma.answer.findUnique({where: {id: answerId}})
    if(!answer){
        return null
    }
    return prisma.comment.findMany({where: {answerId}, orderBy: {createdAt: "asc"}})
}
export async function createQuestionComment(questionId, authorId, content) {
    const question = await prisma.question.findUnique({where: {id: questionId}})
    if(!question){
        return null
    }
    return prisma.comment.create({data: {
        questionId,
        authorId,
        content
    }})
}

export async function getQuestionComments(questionId) {
    const question = await prisma.question.findUnique({where: {id: questionId}})
    if(!question){
        return null
    }
    return prisma.comment.findMany({where: {questionId}, orderBy: {createdAt: "asc"}})
}