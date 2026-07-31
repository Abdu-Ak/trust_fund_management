import { z } from "zod";

export const addAdminSchema = z.object({
  name: z
    .string()
    .min(1, "Full name is required")
    .min(2, "Name must be at least 2 characters"),
  email: z
    .email("Please enter a valid email address")
    .min(1, "Email address is required"),
  phoneNumber: z
    .string()
    .optional()
    .refine(
      (val) => !val || /^\+?[0-9\s\-().]{7,20}$/.test(val),
      { message: "Enter a valid phone number" }
    ),
});

export type AddAdminFormData = z.infer<typeof addAdminSchema>;

export const editAdminSchema = z.object({
  name: z
    .string()
    .min(1, "Full name is required")
    .min(2, "Name must be at least 2 characters"),
  email: z
    .email("Please enter a valid email address")
    .min(1, "Email address is required"),
  phoneNumber: z
    .string()
    .optional()
    .refine(
      (val) => !val || /^\+?[0-9\s\-().]{7,20}$/.test(val),
      { message: "Enter a valid phone number" }
    ),
  status: z.enum(["active", "inactive"]),
});

export type EditAdminFormData = z.infer<typeof editAdminSchema>;
