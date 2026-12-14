
import { z } from "zod";

// Validation when creating a question
const createQuestionSchema = z.object({
  title: z
    .string()
    .trim()
    .min(10, "Question title must contain at least 10 characters")
    .max(200, "Question title cannot exceed 200 characters"),

  description: z
    .string()
    .trim()
    .min(20, "Question description must contain at least 20 characters"),
});

// Validation when updating a question
const updateQuestionSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(10, "Question title must contain at least 10 characters")
      .max(200, "Question title cannot exceed 200 characters")
      .optional(),

    description: z
      .string()
      .trim()
      .min(20, "Question description must contain at least 20 characters")
      .optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update",
  });

export {
  createQuestionSchema,
  updateQuestionSchema,
};
