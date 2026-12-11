import { isNeonConfigured } from "../neon/config";

export type DataBackend = "auto" | "neon" | "supabase" | "google" | "mock";
export type RequestedDataBackend = DataBackend | "invalid";

const allowedBackends: DataBackend[] = [
  "auto",
  "neon",
  "supabase",
  "google",
  "mock",
];

export function getDataBackend(): RequestedDataBackend {
  const defaultBackend =
    process.env.NODE_ENV === "production"
      ? isNeonConfigured()
        ? "neon"
        : "supabase"
      : "auto";
  const value = (process.env.DATA_BACKEND || defaultBackend).toLowerCase();

  if (allowedBackends.includes(value as DataBackend)) {
    return value as DataBackend;
  }

  return "invalid";
}

export function getInvalidBackendMessage() {
  return `Invalid DATA_BACKEND value. Use one of: ${allowedBackends.join(", ")}.`;
}
