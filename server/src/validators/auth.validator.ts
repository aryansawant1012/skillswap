import { z } from 'zod';

export const registerSchema = z.object({
  name: z
    .string()
    .min(2, { message: 'Name must be at least 2 characters' })
    .max(70, { message: 'Name cannot exceed 70 characters' }),
  email: z
    .string()
    .email({ message: 'Please enter a valid email address' })
    .toLowerCase()
    .trim(),
  password: z
    .string()
    .min(6, { message: 'Password must be at least 6 characters long' }),
  role: z.enum(['learner', 'mentor']).default('learner'),
  headline: z.string().max(120).optional(),
  bio: z.string().max(1000).optional(),
  skillsOffered: z.array(z.string()).optional(),
  skillsWanted: z.array(z.string()).optional(),
});

export const loginSchema = z.object({
  email: z.string().email({ message: 'Invalid email address' }).toLowerCase().trim(),
  password: z.string().min(1, { message: 'Password is required' }),
});

const safeHttpUrl = z
  .string()
  .max(500)
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === 'https:' || parsed.protocol === 'http:';
      } catch {
        return false;
      }
    },
    { message: 'URL must use http:// or https://' }
  )
  .optional();

export const updateProfileSchema = z.object({
  name: z.string().min(2).max(70).optional(),
  headline: z.string().max(120).optional(),
  bio: z.string().max(1000).optional(),
  avatar: safeHttpUrl,
  location: z.string().max(120).optional(),
  languages: z.array(z.string().max(50)).max(20).optional(),
  skillsOffered: z.array(z.string().max(80)).max(50).optional(),
  skillsWanted: z.array(z.string().max(80)).max(50).optional(),
  portfolioUrl: safeHttpUrl,
  githubUrl: safeHttpUrl,
  linkedinUrl: safeHttpUrl,
  education: z
    .array(
      z.object({
        institution: z.string(),
        degree: z.string(),
        fieldOfStudy: z.string().optional(),
        startYear: z.number().optional(),
        endYear: z.number().optional(),
      })
    )
    .optional(),
  experience: z
    .array(
      z.object({
        company: z.string(),
        position: z.string(),
        startDate: z.string().optional(),
        endDate: z.string().optional(),
        current: z.boolean().optional(),
        description: z.string().optional(),
      })
    )
    .optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
