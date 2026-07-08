export function getGoogleAppsScriptConfig() {
  return {
    webAppUrl: process.env.GOOGLE_APPS_SCRIPT_URL?.trim() || "",
    secret: process.env.GOOGLE_APPS_SCRIPT_SECRET?.trim() || "",
  };
}

export function isGoogleAppsScriptConfigured() {
  const { webAppUrl, secret } = getGoogleAppsScriptConfig();

  return Boolean(webAppUrl && secret);
}

