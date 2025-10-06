import { z } from "zod";
import { userBaseSchema } from "./user";

export const taskBaseSchema = z.object({
  id: z.number(),
  title: z.string(),
  content: z.string(),
  type: z.string(),
  status: z.string(),
  reviewerId: z.number(),
  assigneeId: z.number().nullable(),
  dueDate: z.date().nullable(),
  clientPointerKey: z.string(),
  priority: z.string().nullable(),
  createdAt: z.date(),
});

export const taskSchema = taskBaseSchema.extend({
  reviewer: userBaseSchema,
  assignee: userBaseSchema.optional(),
});

export const taskFormSchema = taskBaseSchema.omit({
  id: true,
  createdAt: true,
});

export type TaskBaseSchemaInfer = z.infer<typeof taskBaseSchema>;

export type TaskSchemaInfer = z.infer<typeof taskSchema>;

export type TaskFormSchemaInfer = z.infer<typeof taskFormSchema>;
