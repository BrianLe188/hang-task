import z from "zod";
import { userBaseSchema } from "./user";

export const activityBaseSchema = z.object({
  id: z.number(),
  type: z.string(),
  creatorId: z.number(),
  creator: userBaseSchema,
  taskId: z.number(),
  extra: z.object({
    field: z.string(),
    value: z.string().or(z.number()),
  }),
  createdAt: z.date(),
});

export const activityFormSchema = activityBaseSchema.omit({
  id: true,
  creatorId: true,
  creator: true,
  createdAt: true,
});

export type ActivityBaseSchemaInfer = z.infer<typeof activityBaseSchema>;

export type ActivityFormSchemaInfer = z.infer<typeof activityFormSchema>;
