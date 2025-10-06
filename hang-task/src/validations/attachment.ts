import { z } from "zod";

export const attachmentBaseSchema = z.object({
  id: z.number(),
  name: z.string(),
  path: z.string(),
  size: z.number(),
  pointerKey: z.string(),
  createdAt: z.date(),
});

export type AttachmentBaseSchemaInfer = z.infer<typeof attachmentBaseSchema>;
