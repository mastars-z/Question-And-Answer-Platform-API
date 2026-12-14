import express from "express";
import helmet from "helmet";
import cors from "cors";
import  { rateLimit } from "express-rate-limit";
import errorHandler from "./middleware/errorHandler.js";
import notFound from "./middleware/notFound.js";
import questionRoutes from "./routes/questionRoutes.js";
import answerRoutes from "./routes/answerRoutes.js"
import commentRoutes from "./routes/commentRoutes.js"
import voteRoutes from "./routes/voteRoutes.js"


const app = express()
app.use(helmet())
app.use(cors({origin: "http://localhost:5173"}))
app.use(rateLimit({
    windowMs: 1000 * 60 * 15, 
    limit: 100,
    message: "Too many requests, try againg after 15 minute."
}))
app.use(express.json())
app.get('/api/health', (req, res)=>{
     return res.status(200).json({
        success: true,
        message: "Question and Answer API is running"
    })})
app.use("/api/questions", questionRoutes)
app.use("/api/answers", answerRoutes)

app.use(notFound)
app.use(errorHandler)


export default app;