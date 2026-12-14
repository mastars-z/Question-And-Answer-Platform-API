import {prisma} from "../config/database.js"

export async function createAnswer(questionId, authorId, content){
    const questionExist = await prisma.question.findUnique({where: {id: questionId}})
    if(!questionExist){
        return null
    }
   return prisma.$transaction(async (tx)=> {
        const answer = await tx.answer.create({data: {
        content,
        authorId,
        questionId
    }})
        await tx.reputationEvent.create({data: {
        userId: authorId, 
        actorId: authorId,
        answerId:answer.id,
        eventType: "ANSWER_CREATED",
        points:10
    }}) 
    return answer 
    })
    
}

export async function getAllAnswers(questionId){
    const questionExist = await prisma.question.findUnique({where: {id: questionId}})
    if(!questionExist){
        return null
    }
    const results = await prisma.answer.findMany({where: {questionId}})
    return Promise.all(results.map(async(result)=>{
        const upVotes = await prisma.vote.count({where: {voteType: "UP", answerId: result.id}})
        const downVotes = await prisma.vote.count({where: {voteType: "DOWN", answerId: result.id}})
        return {...result, upVotes, downVotes}
    }))
}

export async function getAnswerById(answerId) {
    const answer = await prisma.answer.findUnique({where: {id: answerId}})
    if(!answer){
        return null
    }
    const upVotes = await prisma.vote.count({where: {voteType: "UP", answerId}})
    const downVotes = await prisma.vote.count({where: {voteType: "DOWN", answerId}})
    return {...answer, upVotes, downVotes}
}

export async function updateAnswer(answerId, content, userId, userRole) {
    const answer = await prisma.answer.findUnique({where: {id: answerId}})
    if(!answer){
        return null
    }
    if(answer.authorId === userId || userRole === "ADMIN"){
        return prisma.answer.update({where: {id: answerId}, data: {content}})
    }
    else{
        return {forbidden: true}
    }
}

export async function deleteAnswer(answerId, userId, userRole) {
    const answer = await prisma.answer.findUnique({where: {id: answerId}})
    if(!answer){
        return null
    }
    if(answer.authorId === userId || userRole === "ADMIN"){
        return prisma.answer.delete({where: {id: answerId}})
    }
    else{
        return {forbidden: true}
    }
}