import { z } from "zod";

export const birthInputSchema = z.object({
  year: z.number().int().min(1900).max(2100),
  month: z.number().int().min(1).max(12),
  day: z.number().int().min(1).max(31),
  hour: z.number().int().min(0).max(23).default(12),
  minute: z.number().int().min(0).max(59).default(0),
  timeUnknown: z.boolean().optional(),
  timezoneOffsetMinutes: z.number().int().optional(),
  gender: z.enum(["male", "female"]).optional(),
});

export type BirthInputBody = z.infer<typeof birthInputSchema>;
