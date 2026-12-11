export function getNeonDatabaseUrl() {
  return (
    process.env.DATABASE_URL?.trim() ||
    process.env.POSTGRES_URL?.trim() ||
    ""
  );
}

export function isNeonConfigured() {
  return Boolean(getNeonDatabaseUrl());
}
