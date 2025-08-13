import { z } from 'zod';

// Username validation schema
export const usernameSchema = z
  .string()
  .min(1, 'Username is required')
  .transform(val => val.replace('@', '')) // Strip @ symbol if present first
  .refine(val => val.length >= 2, 'Username must be at least 2 characters')
  .refine(val => val.length <= 30, 'Username must be at most 30 characters')
  .refine(val => /^[A-Za-z0-9_.]{2,30}$/.test(val), 'Username can only contain letters, numbers, dots, and underscores');

// Run status enum
export const runStatusSchema = z.enum(['queued', 'running', 'success', 'error']);

// Run document validation schema
export const runDocumentSchema = z.object({
  ownerUid: z.string().min(1, 'Owner UID is required'),
  username: usernameSchema,
  status: runStatusSchema,
  progress: z.number().min(0).max(100),
  message: z.string(),
  createdAt: z.any(), // Firestore Timestamp
  updatedAt: z.any(), // Firestore Timestamp
  payload: z.object({
    account: z.object({
      username: z.string(),
    }),
    reels: z.array(z.object({
      media_id: z.string(),
      reel_url: z.string().url(),
      video_url: z.string().url().optional(),
      likes: z.number().min(0),
      comments: z.number().min(0),
      caption: z.string().optional(),
    })),
    suggestions: z.object({
      idea: z.string(),
      improvements: z.array(z.string()),
      fact_checks: z.array(z.string()),
    }).optional(),
    script: z.object({
      hooks: z.array(z.string()),
      script: z.string(),
      shots: z.array(z.string()),
      on_screen_text: z.array(z.string()),
      cta: z.string(),
    }).optional(),
  }).optional(),
});

// User document validation schema
export const userDocumentSchema = z.object({
  email: z.string().email('Invalid email address'),
  displayName: z.string().nullable(),
  createdAt: z.any(), // Firestore Timestamp
  lastLoginAt: z.any(), // Firestore Timestamp
  apiBaseUrl: z.string().url('Invalid API base URL').optional(),
});

// API request/response schemas
export const startRunRequestSchema = z.object({
  username: usernameSchema,
});

export const startRunResponseSchema = z.object({
  runId: z.string().min(1, 'Run ID is required'),
});

export const statusResponseSchema = z.object({
  status: runStatusSchema,
  progress: z.number().min(0).max(100),
  message: z.string().optional(),
});

export const resultResponseSchema = z.object({
  account: z.object({
    username: z.string(),
  }),
  reels: z.array(z.object({
    media_id: z.string(),
    reel_url: z.string().url(),
    video_url: z.string().url().optional(),
    likes: z.number().min(0),
    comments: z.number().min(0),
    caption: z.string().optional(),
  })),
  suggestions: z.object({
    idea: z.string(),
    improvements: z.array(z.string()),
    fact_checks: z.array(z.string()),
  }).optional(),
  script: z.object({
    hooks: z.array(z.string()),
    script: z.string(),
    shots: z.array(z.string()),
    on_screen_text: z.array(z.string()),
    cta: z.string(),
  }).optional(),
});

// Type inference from schemas
export type UsernameInput = z.input<typeof usernameSchema>;
export type UsernameOutput = z.output<typeof usernameSchema>;
export type RunStatus = z.infer<typeof runStatusSchema>;
export type StartRunRequest = z.infer<typeof startRunRequestSchema>;
export type StartRunResponse = z.infer<typeof startRunResponseSchema>;
export type StatusResponse = z.infer<typeof statusResponseSchema>;
export type ResultResponse = z.infer<typeof resultResponseSchema>;