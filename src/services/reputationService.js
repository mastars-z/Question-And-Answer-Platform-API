import { prisma } from "../config/database.js";

export async function awardReputation(userId, actorId, answerId, eventType, points){
    return prisma.reputationEvent.create({data: {
        userId, 
        actorId,
        answerId,
        eventType,
        points
    }})
}