
import prisma from "../config/prisma.js";

// Create a new question
const createQuestion = async (req, res) => {
  try {
    const { title, description } = req.body;

    const question = await prisma.question.create({
      data: {
        title,
        description,
        authorId: req.user.userId,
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
    const questions = await prisma.question.findMany({
      orderBy: {
        createdAt: "desc",
      },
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

    return res.status(200).json({
      success: true,
      message: "Questions retrieved successfully",
      data: {
        count: questions.length,
        questions,
      },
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

    if (question.authorId !== req.user.userId) {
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

    if (question.authorId !== req.user.userId) {
      return res.status(403).json({
        success: false,
        message: "You can only delete your own questions",
      });
    }

    await prisma.question.delete({
      where: { id: questionId },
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
