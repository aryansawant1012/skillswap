import { z } from 'zod';
import { SKILL_CATEGORIES } from '../models/Skill.js';

export const createSkillSchema = z.object({
  title: z
    .string()
    .min(3, { message: 'Title must be at least 3 characters long' })
    .max(100, { message: 'Title cannot exceed 100 characters' }),
  category: z.enum(SKILL_CATEGORIES),
  level: z.enum(['beginner', 'intermediate', 'advanced', 'expert']).default('intermediate'),
  description: z
    .string()
    .min(10, { message: 'Description must be at least 10 characters long' })
    .max(2000),
  tags: z.array(z.string()).default([]),
  hourlyRateCredits: z
    .number()
    .min(5, { message: 'Rate must be at least 5 credits' })
    .max(100, { message: 'Rate cannot exceed 100 credits' })
    .default(10),
  durationMinutes: z.number().default(60),
});

export const updateSkillSchema = createSkillSchema.partial();

export type CreateSkillInput = z.infer<typeof createSkillSchema>;
export type UpdateSkillInput = z.infer<typeof updateSkillSchema>;
