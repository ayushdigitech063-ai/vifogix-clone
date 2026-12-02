import { z } from "zod";

export const categorySchema = z
  .object({
    name: z.string().trim().min(1, "Category name is required"),
    perLinkPrice: z.coerce
      .number({ invalid_type_error: "Per link price must be a number" })
      .min(0, "Per link price must be 0 or greater"),
    minQuantity: z.coerce
      .number({ invalid_type_error: "Minimum quantity must be a number" })
      .int("Minimum quantity must be a whole number")
      .min(1, "Minimum quantity must be at least 1"),
    maxQuantity: z.coerce
      .number({ invalid_type_error: "Maximum quantity must be a number" })
      .int("Maximum quantity must be a whole number")
      .min(1, "Maximum quantity must be at least 1"),
    status: z.enum(["Active", "Inactive"]),
  })
  .refine((data) => data.maxQuantity >= data.minQuantity, {
    message: "Maximum quantity must be greater than or equal to minimum quantity",
    path: ["maxQuantity"],
  });
