import { z } from "zod";

export const canteenTransactionSchema = z.object({
  type: z.enum(["income", "expense"]),
  category: z.string().min(1, "Category is required"),
  promised_amount: z.number().min(0, "Promised amount must be 0 or greater"),
  given_amount: z.number().min(0, "Given amount must be 0 or greater"),
  date: z.string().min(1, "Date is required"),
  fiscal_year: z.number().min(2000, "Invalid fiscal year"),
  description: z.string().optional(),
});

export type CanteenTransactionFormData = z.infer<typeof canteenTransactionSchema>;
