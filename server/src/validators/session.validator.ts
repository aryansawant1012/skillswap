import { z } from 'zod';

export const createSessionSchema = z.object({
  skillId: z.string().min(1, 'Skill ID is required'),
  scheduledDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be formatted as YYYY-MM-DD'),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, 'Start time must be HH:mm'),
  endTime: z.string().regex(/^\d{2}:\d{2}$/, 'End time must be HH:mm'),
  notes: z.string().max(1000).optional(),
});

export const updateSessionStatusSchema = z.object({
  status: z.enum(['accepted', 'rejected', 'scheduled', 'ongoing', 'completed', 'cancelled']),
  cancelReason: z.string().max(500).optional(),
  meetingLink: z.string().url().optional(),
  isDemo: z.boolean().optional(),
});

export const confirmSessionSchema = z.object({
  learnerFeedback: z.string().max(1000).optional(),
  rating: z.number().min(1).max(5).optional(),
});

export type CreateSessionInput = z.infer<typeof createSessionSchema>;
export type UpdateSessionStatusInput = z.infer<typeof updateSessionStatusSchema>;
export type ConfirmSessionInput = z.infer<typeof confirmSessionSchema>;
