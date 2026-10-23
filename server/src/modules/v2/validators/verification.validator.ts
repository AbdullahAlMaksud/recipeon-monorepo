import { z } from 'zod';

export const VerificationBodySchema = z.object({
  isVerified: z.boolean(),
});

export type VerificationBody = z.infer<typeof VerificationBodySchema>;
