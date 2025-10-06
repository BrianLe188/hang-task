import { z } from "zod";

export const userBaseSchema = z.object({
  id: z.number(),
  name: z.string(),
  email: z.string(),
  picture: z.string().optional(),
  phone: z.string().optional(),
  createdAt: z.date(),
});

export const userFormSchema = userBaseSchema
  .omit({
    id: true,
    createdAt: true,
  })
  .extend({
    password: z.string().optional(),
  });

export type UserBaseSchemaInfer = z.infer<typeof userBaseSchema>;

export type UserFormSchemaInfer = z.infer<typeof userFormSchema>;
