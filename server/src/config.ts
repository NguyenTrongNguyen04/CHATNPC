import { config as loadEnv } from 'dotenv';
import path from 'path';
import { z } from 'zod';

loadEnv();

const envSchema = z.object({
  NODE_ENV: z.string().default('development'),
  PORT: z
    .string()
    .default('4000')
    .transform(Number),
  GEMINI_API_KEY: z.string().min(32, 'Missing Gemini API key'),
  GEMINI_TEXT_MODEL: z.string().default('gemini-2.5-flash'),
  GEMINI_EMBED_MODEL: z.string().default('text-embedding-004'),
  DOC_CHUNKS_PATH: z
    .string()
    .default(path.resolve(process.cwd(), 'data', 'output', 'chunks.json')),
  DOC_SOURCE_FALLBACK: z
    .string()
    .optional()
});

export const env = envSchema.parse(process.env);

