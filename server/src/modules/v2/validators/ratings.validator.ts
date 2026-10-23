import { z } from 'zod';

export const RatingSubmissionBodySchema = z.object({
  rating: z
    .number()
    .int('Rating must be an integer')
    .min(1, 'Rating must be at least 1')
    .max(5, 'Rating cannot exceed 5'),
  installationId: z
    .string()
    .trim()
    .min(8, 'Installation ID must be at least 8 characters')
    .max(128, 'Installation ID cannot exceed 128 characters')
    .optional(),
  nameBn: z.string().trim().optional(),
  sourceType: z.string().trim().optional(),
});

export type RatingSubmissionBody = z.infer<typeof RatingSubmissionBodySchema>;
