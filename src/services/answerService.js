import {prisma} from "../config/database.js"
import { sendNotification } from "./notificationService.js";

export async function createAnswer(questionId, authorId, content){
    const question = await prisma.question.findUnique({where: {id: questionId}, include: {
        author:{
            select:{
                email: true,
                fullName: true
            }
        }
    }})
   
    if(!question){
        return null
    }
   const result = await prisma.$transaction(async (tx)=> {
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
    await tx.user.update({where: {id:authorId}, data:{reputation: {increment: 10}}})
    return answer 
    })
    if(result.authorId !== question.authorId){
        try{
            await sendNotification(question.author.email, `New answer to your question`, `Dear ${question.author.fullName}: Your question - ${question.title} has recieved a new answer. Please check it out.`)
        } catch (error){
            console.error(error)
        }
    }
    return result
    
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
    return prisma.$transaction(async (tx)=>{
        const answer = await prisma.answer.findUnique({where: {id: answerId}})
        if(!answer){
            return null
        }
        if(answer.authorId === userId || userRole === "ADMIN"){
            const reputationEvents = await tx.reputationEvent.findMany({where: {answerId}})
            const totalPoints = reputationEvents.reduce((total, event) => total + event.points, 0)
            if (totalPoints !== 0) {
                await tx.user.update({where: { id: answer.authorId },
                    data: {
                        reputation: { decrement: totalPoints }
                }
            })}
            await tx.question.updateMany({where: { acceptedAnswerId: answerId },
            data: { acceptedAnswerId: null }
            });
            await tx.comment.deleteMany({where:{answerId}})
            await tx.vote.deleteMany({where: {answerId}})
            await tx.reputationEvent.deleteMany({where: {answerId}})
            return tx.answer.delete({where: {id: answerId}})
        }
        else{
            return {forbidden: true}
        }
    })
    
}

export async function acceptAnswer(questionId, answerId, userId){
   const result = await prisma.$transaction(async(tx)=>{
        const question = await tx.question.findUnique({where: {id: questionId}})
        if(!question){
            return {doesExist: false}
        }
        if(question.authorId === userId){
            const answer = await tx.answer.findUnique({where:{id: answerId}, include: {
                author: {
                    select: {
                        email: true,
                        fullName: true
                    }
                }
            }})
            if (!answer){
                return {doesExist: false}
            }
            if(answer.questionId === questionId ){
                if(question.acceptedAnswerId === answerId){
                    return {question: question, answer, isNew: false, title: question.title, doesExist: true}
                }
                // when replacing answer
                if(question.acceptedAnswerId){
                    const previousAnswer = await tx.answer.findUnique({where: {id: question.acceptedAnswerId}})
                    if (!previousAnswer) {
                        throw new Error("Previously accepted answer was not found.")
                    }
                    const answerAuthor = await tx.user.findUnique({where: {id: previousAnswer.authorId}})
                    // decrement the reputation point from the previous answer author
                    await tx.user.update({where: {id:answerAuthor.id}, data:{reputation: {decrement: 15}}})
                    await tx.reputationEvent.create({data:{
                        userId: answerAuthor.id, 
                        actorId: userId,
                        answerId: previousAnswer.id,
                        eventType: "ANSWER_ACCEPTED",
                        points: -15
                    }})
                    await tx.user.update({where: {id: answer.author.id}, data: {reputation: {increment: 15}}})
                    await tx.reputationEvent.create({
                        userId: answer.authorId, 
                        actorId: userId,
                        answerId: answerId,
                        eventType: "ANSWER_ACCEPTED",
                        points: 15
                    })
                    const updatedQuestion = await tx.question.update({where: {id: questionId}, data: {acceptedAnswerId: answerId}})
                    return {question: updatedQuestion, answer, isNew: true, title: question.title, doesExist: true}
                }
                // accepting the first answer
                if (!question.acceptedAnswerId){
                    const updatedQuestion = await tx.question.update({where: {id: questionId}, data: {acceptedAnswerId: answerId}})
                    const answerAuthor = await tx.user.findUnique({where: {id: answer.authorId}})
                    await tx.user.update({where: {id:answerAuthor.id}, data:{reputation: {increment: 15}}})
                    await tx.reputationEvent.create({data:{
                        userId: answerAuthor.id, 
                        actorId: userId,
                        answerId,
                        eventType: "ANSWER_ACCEPTED",
                        points:15
                    }})
                    return {question: updatedQuestion, answer, isNew: true, title: question.title, doesExist: true}
                }
                }
                return {forbidden: true}
            }
            else{
                return {forbidden: true}
            }
    })
    if(result.isNew === true && result.answer.authorId !== userId){
        try{
            await sendNotification(result.answer.author.email, "Your answer was accepted!", `Dear ${result.answer.author.fullName}: your answer for - ${result.title} has been accepted.`)
        } catch(error){
            console.error(error)
        }
    }
    return result
}