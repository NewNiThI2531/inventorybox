const DEFAULT_COOKIE_NAME = "inventorybox_auth";

export function getAppPassword() {
  return process.env.APP_PASSWORD?.trim() || "";
}

export function getAuthCookieName() {
  return process.env.AUTH_COOKIE_NAME?.trim() || DEFAULT_COOKIE_NAME;
}

export async function createSessionToken(password: string, scope = "app") {
  const data = new TextEncoder().encode(
    `inventorybox:${scope}:${password.trim()}`
  );
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);

  return Array.from(new Uint8Array(hashBuffer))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export async function isValidSessionToken(cookieValue?: string) {
  const appPassword = getAppPassword();

  if (!appPassword || !cookieValue) {
    return false;
  }

  const expectedValue = await createSessionToken(appPassword);

  return cookieValue === expectedValue;
}
