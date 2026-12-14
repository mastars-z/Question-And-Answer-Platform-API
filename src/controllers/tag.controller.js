
import prisma from "../config/prisma.js";

// Create a new tag (Admin only)
const createTag = async (req, res) => {
  try {
    const { name } = req.body;

    const tag = await prisma.tag.create({
      data: {
        name,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Tag created successfully",
      data: { tag },
    });
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "A tag with this name already exists",
      });
    }

    console.error("Create tag error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Get all tags
const getTags = async (req, res) => {
  try {
    const tags = await prisma.tag.findMany({
      orderBy: {
        name: "asc",
      },
      include: {
        _count: {
          select: {
            questions: true,
          },
        },
      },
    });

    return res.status(200).json({
      success: true,
      message: "Tags retrieved successfully",
      data: {
        count: tags.length,
        tags,
      },
    });
  } catch (error) {
    console.error("Get tags error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Assign tags to your own question
const assignTagsToQuestion = async (req, res) => {
  try {
    const questionId = Number(req.params.questionId);
    const { tagIds } = req.body;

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
        message: "You can only assign tags to your own questions",
      });
    }

    const existingTags = await prisma.tag.count({
      where: {
        id: { in: tagIds },
      },
    });

    if (existingTags !== new Set(tagIds).size) {
      return res.status(400).json({
        success: false,
        message: "One or more tag IDs are invalid",
      });
    }

    await prisma.questionTag.createMany({
      data: tagIds.map((tagId) => ({
        questionId,
        tagId,
      })),
      skipDuplicates: true,
    });

    const updatedQuestion = await prisma.question.findUnique({
      where: { id: questionId },
      include: {
        tags: {
          include: {
            tag: true,
          },
        },
      },
    });

    return res.status(200).json({
      success: true,
      message: "Tags assigned successfully",
      data: {
        question: updatedQuestion,
      },
    });
  } catch (error) {
    console.error("Assign tags error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Remove a tag from your own question
const removeTagFromQuestion = async (req, res) => {
  try {
    const questionId = Number(req.params.questionId);
    const tagId = Number(req.params.tagId);

    if (
      !Number.isInteger(questionId) ||
      questionId <= 0 ||
      !Number.isInteger(tagId) ||
      tagId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid question ID or tag ID",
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
        message: "You can only remove tags from your own questions",
      });
    }

    const result = await prisma.questionTag.deleteMany({
      where: {
        questionId,
        tagId,
      },
    });

    if (result.count === 0) {
      return res.status(404).json({
        success: false,
        message: "This tag is not assigned to the question",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Tag removed from question successfully",
    });
  } catch (error) {
    console.error("Remove tag error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export {
  createTag,
  getTags,
  assignTagsToQuestion,
  removeTagFromQuestion,
};
