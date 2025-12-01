/* eslint-disable no-console */
export type LogLevel = "debug" | "info" | "warn" | "error";

const format = (level: LogLevel, message: string, payload?: unknown) => {
  const base = `[${new Date().toISOString()}] [${level.toUpperCase()}] ${message}`;
  return payload ? `${base} :: ${JSON.stringify(payload)}` : base;
};

export const logger = {
  debug: (message: string, payload?: unknown) => console.debug(format("debug", message, payload)),
  info: (message: string, payload?: unknown) => console.info(format("info", message, payload)),
  warn: (message: string, payload?: unknown) => console.warn(format("warn", message, payload)),
  error: (message: string, payload?: unknown) => console.error(format("error", message, payload))
};
