import {PrismaClient} from "../generated/prisma/index.js"
import {PrismaPg} from "@prisma/adapter-pg"
import {config} from "./index.js" 

const adapter = new PrismaPg(config.databaseUrl)
export const prisma = new PrismaClient({adapter})