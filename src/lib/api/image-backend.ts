export type ImageBackend = "auto" | "cloudinary" | "supabase" | "google" | "mock";
export type RequestedImageBackend = ImageBackend | "invalid";

const allowedBackends: ImageBackend[] = [
  "auto",
  "cloudinary",
  "supabase",
  "google",
  "mock",
];

export function getImageBackend(): RequestedImageBackend {
  const defaultBackend =
    process.env.NODE_ENV === "production" ? "cloudinary" : "auto";
  const value = (process.env.IMAGE_BACKEND || defaultBackend).toLowerCase();

  if (allowedBackends.includes(value as ImageBackend)) {
    return value as ImageBackend;
  }

  return "invalid";
}

export function getInvalidImageBackendMessage() {
  return `Invalid IMAGE_BACKEND value. Use one of: ${allowedBackends.join(", ")}.`;
}
