import { z } from "zod";

const envSchema = z.object({
  PORT: z.string().default("3002").transform(Number),
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  LOG_LEVEL: z
    .enum(["fatal", "error", "warn", "info", "debug", "trace"])
    .default("info"),
  MOCK_API_URL: z.string().url().default("http://localhost:8081"),
  JSON_SERVER_URL: z.string().url().default("http://localhost:3001"),
  API_TIMEOUT: z.string().default("10000").transform(Number),
});

type EnvConfig = z.infer<typeof envSchema>;

let config: EnvConfig;

export function loadConfig(): EnvConfig {
  if (config) {
    return config;
  }

  try {
    config = envSchema.parse(process.env);
    return config;
  } catch (error) {
    if (error instanceof z.ZodError) {
      const missingVars = error.errors
        .map((e) => `${e.path.join(".")}: ${e.message}`)
        .join("\n");
      throw new Error(`Invalid environment configuration:\n${missingVars}`);
    }
    throw error;
  }
}

export function getConfig(): EnvConfig {
  if (!config) {
    return loadConfig();
  }
  return config;
}
