import { z } from 'zod';
import { insertSettingsSchema } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  prompts: {
    improve: {
      method: 'POST' as const,
      path: '/api/prompts/improve',
      input: z.object({
        prompt: z.string().min(1, "Prompt cannot be empty"),
        userId: z.number().default(1), // Mock user ID for now
      }),
      responses: {
        200: z.object({
          original: z.string(),
          improved: z.string(),
        }),
        500: errorSchemas.internal,
      },
    },
    list: {
      method: 'GET' as const,
      path: '/api/prompts',
      input: z.object({
        userId: z.string().optional(), // In query
      }).optional(),
      responses: {
        200: z.array(z.object({
          id: z.number(),
          originalText: z.string(),
          improvedText: z.string(),
          createdAt: z.string().nullable(), // timestamp returns string/date
        })),
      },
    },
  },
  settings: {
    get: {
      method: 'GET' as const,
      path: '/api/settings',
      responses: {
        200: insertSettingsSchema.extend({ id: z.number() }),
        404: errorSchemas.notFound,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/settings',
      input: insertSettingsSchema.partial(),
      responses: {
        200: insertSettingsSchema.extend({ id: z.number() }),
        400: errorSchemas.validation,
      },
    },
  },
  usage: {
    get: {
      method: 'GET' as const,
      path: '/api/usage',
      responses: {
        200: z.object({
          totalTokens: z.number(),
          totalCost: z.number(),
          history: z.array(z.any()), // Simplified
        }),
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
