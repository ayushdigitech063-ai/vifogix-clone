import { z } from "zod";

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const addToCartSchema = z.object({
  websiteId: z
    .string({ required_error: "Website ID is required" })
    .regex(objectIdRegex, "Invalid Website ID format"),
  listingId: z
    .string()
    .regex(objectIdRegex, "Invalid Listing ID format")
    .nullable()
    .optional()
    .default(null),
  quantity: z.coerce.number().int().min(1).max(10).optional().default(1),
});

export const updateCartItemSchema = z.object({
  itemId: z.string().regex(objectIdRegex, "Invalid Cart Item ID format"),
  quantity: z.coerce
    .number({ required_error: "Quantity is required" })
    .int("Quantity must be a whole number")
    .min(1, "Quantity must be at least 1")
    .max(10, "Maximum 10 allowed"),
});

export const cartItemParamSchema = z.object({
  itemId: z.string().regex(objectIdRegex, "Invalid Cart Item ID format"),
});
