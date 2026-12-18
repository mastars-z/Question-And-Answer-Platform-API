import "dotenv/config";

const jwtSecret= process.env.JWT_SECRET
if(!jwtSecret || jwtSecret.trim().length < 32){
    throw new Error("FATAL: JWT_SECRET must be defined in .env and be at least 32 characters long.")
}
const databaseUrl = process.env.DATABASE_URL
if(!databaseUrl){
    throw new Error("FATAL: DATABASE_URL must be defined in .env")
}
export const config = {
    port: Number(process.env.PORT) || 5000,
    jwtSecret,
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || "1h",
    bcryptRounds: 10,
    apiUrl: process.env.API_URL,
    databaseUrl
}