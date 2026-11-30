import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export const reportSchema = z.object({
  videoSlug: z.string().optional(),
  reason: z.string().min(3).max(120),
  details: z.string().max(2000).optional(),
  reporterEmail: z.string().email().optional().or(z.literal("")),
});

export const searchSchema = z.object({
  q: z.string().max(120).optional(),
  category: z.string().max(80).optional(),
});
