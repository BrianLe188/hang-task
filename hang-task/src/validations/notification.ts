import { z } from "zod";
import { userBaseSchema } from "./user";

export const notificationBaseSchema = z.object({
  id: z.number(),
  template: z.string(),
  extra: z.object(),
  receiverId: z.number(),
  receiver: userBaseSchema,
  createdAt: z.date(),
});

export type NotificationBaseSchemaInfer = z.infer<
  typeof notificationBaseSchema
>;
