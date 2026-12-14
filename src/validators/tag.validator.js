
import { z } from "zod";

// Validation when creating a tag
const createTagSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Tag name must contain at least 2 characters")
    .max(30, "Tag name cannot exceed 30 characters")
    .toLowerCase(),
});

// Validation when assigning tags to a question
const assignTagsSchema = z.object({
  tagIds: z
    .array(
      z.number().int().positive("Tag ID must be a positive number")
    )
    .min(1, "Select at least one tag")
    .max(10, "You can assign a maximum of 10 tags"),
});

export {
  createTagSchema,
  assignTagsSchema,
};
