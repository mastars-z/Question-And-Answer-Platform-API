import { prisma } from "../config/database.js";

export async function awardReputation(userId, actorId, answerId, eventType, points){
    return await prisma.$transaction(async (tx)=> {
            const event = await tx.reputationEvent.create({data: {
            userId, 
            actorId,
            answerId,
            eventType,
            points
            }})
            await tx.user.update({where: {id: userId}, data: {reputation: {increment: points}}})
            return event
        })
    
}