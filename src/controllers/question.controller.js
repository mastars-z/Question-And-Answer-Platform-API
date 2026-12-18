import prisma from "../config/prisma.js";
// Create a new question
const createQuestion = async (req, res) => {
  const userId = Number(req.user.userId)
  if(!Number.isInteger(userId) || userId <= 0 ){
    return res.status(400).json({
      success: false,
      error: "Invalid or missing user id."
    })
  }
  try {
    const { title, description } = req.body;
    const question = await prisma.$transaction(async (tx)=>{
      const question = await tx.question.create({
      data: {
        title,
        description,
        authorId: userId,
      },
      include: {
        author: {
          select: {
            id: true,
            fullName: true,
            profileImage: true,
          },
        },
      },
    });
    await tx.reputationEvent.create({
      data: {
        userId,
        actorId: userId,
        eventType: "QUESTION_CREATED",
        points: 5
      }
    })
    await tx.user.update({where: {id: userId}, data: {reputation: {increment: 5}}})
    return question
    })
    

    return res.status(201).json({
      success: true,
      message: "Question created successfully",
      data: { question },
    });
  } catch (error) {
    console.error("Create question error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Get all questions
const getQuestions = async (req, res) => {
  try {
    const search = (req.query.search || "").trim()
    const page = Number(req.query.page || 1) 
    const limit = Number(req.query.limit || 10) 
    const sort = (req.query.sort || "newest").trim().toLowerCase()
   
    
    if(!Number.isInteger(page) || page <= 0 || !Number.isInteger(limit) || limit <= 0 || limit > 100 ){
      return res.status(400).json({
        success: false,
        error: "page and limit queries must be a positive number with maximum limit query value of 100."
      })
    }
    if(!sort || !["newest", "popular", "unanswered"].includes(sort)){
      return res.status(400).json({
        success: false,
        error: "sort query value must be one of ['newest', 'popular', 'unanswered']."
      })
    }
    const where = {}
    if(search){
          where.OR = [
          {title: {contains: search, mode: "insensitive"}},
          {description: {contains: search, mode: "insensitive"}}
      ]
    }
    if(sort === "unanswered"){
      where.answers = {none: {}}
    }
    let orderBy = {}
    if(sort === "newest"){
      orderBy = {createdAt: "desc"}
    }
    else if(sort === "popular"){
      orderBy = {votes: {_count: "desc"}}
    }
    else if(sort === "unanswered"){
      orderBy = {createdAt: "desc"}
    }
    const skip = (page - 1) * limit
    const [questions, count] = await Promise.all([
      prisma.question.findMany({
      where,
      orderBy: orderBy,
      skip,
      take: limit,
      include: {
        author: {
          select: {
            id: true,
            fullName: true,
            profileImage: true,
          },
        },
        tags: {
          include: {
            tag: true,
          },
        },
      },
    }),
    prisma.question.count({where})
    ]
    ) 
    
    const  totalPages = Math.ceil(count / limit)
    const hasNextPage = page < totalPages
    const hasPreviousPage = page > 1

    return res.status(200).json({
      success: true,
      message: "Questions retrieved successfully",
      data: {
        questions,
        hasNextPage,
        hasPreviousPage
      },
      pagination: {
        page,
        limit,
        total: count,
        totalPages,
      }
    });
  } catch (error) {
    console.error("Get questions error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Get one question by ID
const getQuestionById = async (req, res) => {
  try {
    const questionId = Number(req.params.id);

    if (!Number.isInteger(questionId) || questionId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid question ID",
      });
    }

    const question = await prisma.question.findUnique({
      where: { id: questionId },
      include: {
        author: {
          select: {
            id: true,
            fullName: true,
            profileImage: true,
          },
        },
        tags: {
          include: {
            tag: true,
          },
        },
      },
    });

    if (!question) {
      return res.status(404).json({
        success: false,
        message: "Question not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Question retrieved successfully",
      data: { question },
    });
  } catch (error) {
    console.error("Get question error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Update your own question
const updateQuestion = async (req, res) => {
  try {
    const userId = Number(req.user.userId)
    const questionId = Number(req.params.id);

    if (!Number.isInteger(questionId) || questionId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid question ID",
      });
    }

    const question = await prisma.question.findUnique({
      where: { id: questionId },
    });

    if (!question) {
      return res.status(404).json({
        success: false,
        message: "Question not found",
      });
    }

    if (question.authorId !== userId) {
      return res.status(403).json({
        success: false,
        message: "You can only update your own questions",
      });
    }

    const updatedQuestion = await prisma.question.update({
      where: { id: questionId },
      data: req.body,
    });

    return res.status(200).json({
      success: true,
      message: "Question updated successfully",
      data: { question: updatedQuestion },
    });
  } catch (error) {
    console.error("Update question error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Delete your own question
const deleteQuestion = async (req, res) => {
  try {
    const userId = Number(req.user.userId)
    const questionId = Number(req.params.id);

    if (!Number.isInteger(questionId) || questionId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid question ID",
      });
    }

    const question = await prisma.question.findUnique({
      where: { id: questionId },
    });

    if (!question) {
      return res.status(404).json({
        success: false,
        message: "Question not found",
      });
    }

    if (question.authorId !== userId) {
      return res.status(403).json({
        success: false,
        message: "You can only delete your own questions",
      });
    }
    await prisma.$transaction(async (tx) => {
      const answers = await tx.answer.findMany({where : {questionId}, select: {id: true}})
      const answerIds = answers.map((answer)=> answer.id)
      if (answerIds.length > 0) {
        const events = await tx.reputationEvent.findMany({where: { answerId: { in: answerIds } }, select: {userId: true, points: true}});
        const reputationChanges = new Map();
        for (const event of events) {
          const currentPoints = reputationChanges.get(event.userId) || 0;
          reputationChanges.set(event.userId, currentPoints + event.points);
        }
        for (const [recipientId, totalPoints] of reputationChanges) {
          if (totalPoints !== 0) {
            await tx.user.update({
              where: { id: recipientId },
              data: {
                reputation: { decrement: totalPoints },
              },
            });
          }
        }
      }

            await tx.question.delete({
        where: { id: questionId },
      });
    });

    return res.status(200).json({
      success: true,
      message: "Question deleted successfully",
    });
  } catch (error) {
    console.error("Delete question error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export {
  createQuestion,
  getQuestions,
  getQuestionById,
  updateQuestion,
  deleteQuestion,
};
