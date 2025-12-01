import { config } from "dotenv";
import path from "path";

config({ path: path.resolve(process.cwd(), ".env") });

const number = (value: string | undefined, fallback: number) => {
  if (!value) return fallback;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

export const env = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: number(process.env.PORT, 4000),
  corsOrigins: (process.env.CORS_ORIGINS ?? "http://localhost:5173").split(","),
  dbClient: (process.env.DB_CLIENT ?? "memory").toLowerCase(),
  dbConnectionString: process.env.DB_CONNECTION_STRING ?? "",
  mongoUri: process.env.MONGO_URI ?? "",
  enableSeed: (process.env.ENABLE_SEED ?? "true").toLowerCase() === "true"
};

export type SupportedDbClient = "memory" | "sqlite" | "pg" | "mysql2" | "mssql" | "oracledb" | "mongo";
