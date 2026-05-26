import { config } from "dotenv";
import { z } from "zod";

config();

function parseOrigins(value: string | undefined) {
  return (value ?? "http://localhost:3000,http://localhost:3001")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
}

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  FRONTEND_URL: z.string().optional(),
  FRONTEND_URLS: z.string().optional(),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  JWT_SECRET: z.string().min(16, "JWT_SECRET must be at least 16 characters"),
  JWT_EXPIRES_IN: z.string().default("1d"),
  OPENAI_API_KEY: z.string().min(1, "OPENAI_API_KEY is required"),
  OPENAI_MODEL: z.string().default("gpt-4.1"),
  CLOUDINARY_CLOUD_NAME: z.string().min(1, "CLOUDINARY_CLOUD_NAME is required"),
  CLOUDINARY_API_KEY: z.string().min(1, "CLOUDINARY_API_KEY is required"),
  CLOUDINARY_API_SECRET: z.string().min(1, "CLOUDINARY_API_SECRET is required"),
  CLOUDINARY_FOLDER: z.string().default("slip-checker"),
  TEST_USER_EMAIL: z.email().default("admin@insureai.demo"),
  TEST_USER_PASSWORD: z.string().min(8).default("demo-pass-2024!"),
});

const parsedEnv = envSchema.parse(process.env);

export const env = {
  ...parsedEnv,
  frontendOrigins: parseOrigins(parsedEnv.FRONTEND_URLS ?? parsedEnv.FRONTEND_URL),
};
