import knex, { Knex } from "knex";
import { env, SupportedDbClient } from "./env";
import { logger } from "../utils/logger";

const SUPPORTED_CLIENTS: SupportedDbClient[] = ["sqlite", "pg", "mysql2", "mssql", "oracledb", "mongo", "memory"];

export const resolveClient = (): SupportedDbClient => {
  if (!SUPPORTED_CLIENTS.includes(env.dbClient as SupportedDbClient)) {
    logger.warn(`Unsupported DB_CLIENT ${env.dbClient}, falling back to memory adapter.`);
    return "memory";
  }
  return env.dbClient as SupportedDbClient;
};

export const createKnexInstance = (): Knex | null => {
  const client = resolveClient();
  if (client === "memory" || client === "mongo") {
    return null;
  }

  if (client === "sqlite") {
    return knex({
      client: "sqlite3",
      connection: { filename: env.dbConnectionString || ":memory:" },
      useNullAsDefault: true
    });
  }

  if (!env.dbConnectionString) {
    throw new Error(`DB_CONNECTION_STRING is required for client ${client}`);
  }

  return knex({
    client,
    connection: env.dbConnectionString,
    pool: { min: 0, max: 10 }
  });
};
