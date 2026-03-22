import { z } from "zod";

const productFields = {
  name: z.string().trim().min(1),
  description: z.string().trim().min(1),
  price: z.number().positive(),
  category: z.string().trim().min(1),
  inStock: z.boolean(),
};

export const productSchema = z.object({ id: z.uuid(), ...productFields });

export const createProductSchema = z.object(productFields);
export const replaceProductSchema = z.object(productFields);

export const productParamsSchema = z.object({ id: z.uuid() });

export const productResponseSchema = productSchema;
export const productsResponseSchema = productSchema.array();
export const errorResponseSchema = z.object({ message: z.string() });
export const noContentResponseSchema = z.void();
