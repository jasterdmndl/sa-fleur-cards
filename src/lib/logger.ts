export function logServerError(
  scope: string,
  error: unknown,
  context?: Record<string, string | number | boolean>
): void {
  const message = error instanceof Error ? error.message : String(error);
  console.error(
    JSON.stringify({
      level: "error",
      scope,
      message,
      ...(context ? { context } : {}),
      timestamp: new Date().toISOString(),
    })
  );
}
