import { z } from "zod";

export const quoteSchema = z.object({
  full_name: z.string().trim().min(1, "Please enter your name").max(120),
  company: z.string().trim().max(160).optional().or(z.literal("")),
  email: z.string().trim().email("Enter a valid email").max(255),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  country: z.string().trim().max(80).optional().or(z.literal("")),
  product_category: z.string().trim().min(1, "Choose a category").max(60),
  quantity: z.string().trim().min(1, "Give an estimate").max(60),
  services: z.array(z.string().max(60)).max(12),
  description: z.string().trim().max(3000).optional().or(z.literal("")),
  delivery_date: z.string().max(20).optional().or(z.literal("")),
});
export type QuoteInput = z.infer<typeof quoteSchema>;

export const contactSchema = z.object({
  name: z.string().trim().min(1, "Please enter your name").max(120),
  email: z.string().trim().email("Enter a valid email").max(255),
  subject: z.string().trim().max(160).optional().or(z.literal("")),
  message: z.string().trim().min(1, "Please write a message").max(3000),
});
