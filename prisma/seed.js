import bcrypt from "bcrypt"
import crypto from "crypto"
import { config } from "../src/config/index.js"
import {prisma} from "../src/config/database.js"

export async function seed() {
    const randomPassword = crypto.randomBytes(8).toString("hex")
    const password = await bcrypt.hash(randomPassword, config.bcryptRounds)
    const user = await prisma.user.upsert({
        where: {
            email: "deleted@internal.local"
        },
        update: {
            fullName: "Deleted User",
            role: "DELETED",
            isBlocked: true,
            isEmailVerified: true
        },
        create: {
            fullName: "Deleted User",
            email: "deleted@internal.local",
            role: "DELETED",
            isBlocked: true,
            isEmailVerified: true,
            reputation: 0,
            password
        }
    })
    console.log(`Deleted User account ready. ID: ${user.id}`);
}
try{
    await seed()
} catch(error){
    console.error("seeding failed:", error)
} finally{
    await prisma.$disconnect()
}
