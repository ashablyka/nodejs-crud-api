import { z } from "zod";

import {
  createProductSchema,
  productSchema,
  replaceProductSchema,
} from "./products.schema.js";

export type Product = z.infer<typeof productSchema>;

export type CreateProductDto = z.infer<typeof createProductSchema>;
export type ReplaceProductDto = z.infer<typeof replaceProductSchema>;
