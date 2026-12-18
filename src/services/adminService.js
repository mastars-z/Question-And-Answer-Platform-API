import {prisma} from "../config/database.js"

export async function getAllUsers(){
    return prisma.user.findMany({where: {role: {not: "DELETED"}} ,select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        reputation: true,
        isBlocked: true,
        createdAt: true
    }})
}

export async function blockUser(id, adminId) {
    const user = await prisma.user.findUnique({where: {id}})
    if(!user){
        return null
    }
    if(adminId === id || user.role === "ADMIN" || user.role === "DELETED"){
        return {forbidden: true}
    }
    return prisma.user.update({where: {id}, data: {isBlocked: true}, select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        isBlocked: true
    }})
}

export async function unblockUser(id) {
    const user = await prisma.user.findUnique({where: {id}})
    if(!user){
        return null
    }
    return prisma.user.update({where:{id}, data: {isBlocked: false}, select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        isBlocked: true
    }})
}

export async function deleteUser(id) {
    const user = await prisma.user.findUnique({where: {id}})
    if(!user){
        return null
    }
    if(user.role !== "USER"){
        return {forbidden: true}
    }
    const deletedUser = await prisma.user.findUnique({where: {email: "deleted@internal.local" }})
    if(!deletedUser){
        throw new Error("Deleted User account is missing")
    }
    return prisma.$transaction(async(tx)=>{
        await tx.question.updateMany({where: {authorId: id} , data:{authorId: deletedUser.id} })
        await tx.answer.updateMany({where: {authorId : id}, data: {authorId: deletedUser.id}})
        await tx.comment.updateMany({where: {authorId : id}, data: {authorId: deletedUser.id}})
        await tx.vote.deleteMany({where: {authorId: id}})
        const events = await tx.reputationEvent.findMany({where: {actorId: id}, select: {
            userId : true,
            points: true
        }
        })
        const reputationChanges = new Map()
        for (let event of events){
            if(reputationChanges.has(event.userId)){
                reputationChanges.set(event.userId, reputationChanges.get(event.userId) + event.points)
            } else{
                reputationChanges.set(event.userId, event.points)
            }
        }
        for(const [userId, totalPoints] of reputationChanges){
            await tx.user.update({where: {id: userId}, data: {reputation: {decrement: totalPoints}}})
        }
        await tx.reputationEvent.deleteMany({where: {
            OR: [
                {userId: id},
                {actorId: id}
            ]
        }})
        await tx.refreshToken.deleteMany({where: {userId: id}})
        return await tx.user.delete({where:{id}, select: {
            id: true,
            fullName: true,
            email: true,
            role: true,
            isBlocked: true
        }})
    })
}