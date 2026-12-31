/** Every failed API call arrives as one of these (see lib/api.ts). */
export class ApiError extends Error {
  constructor(
    /** Branch on this, never on the message. NETWORK when the API could not be reached. */
    readonly code: string,
    /** Written for users: safe to show as it is. */
    message: string,
    readonly status: number,
    readonly details: Record<string, unknown> = {},
    readonly requestId: string | null = null,
  ) {
    super(message);
  }
}

/** "45 seconds", "8 minutes" or "2 hours": how long to wait, never less than it really is. */
function waitText(seconds: number) {
  const [amount, unit] =
    seconds <= 90
      ? [Math.ceil(seconds), "second"]
      : seconds <= 90 * 60
        ? [Math.ceil(seconds / 60), "minute"]
        : [Math.ceil(seconds / 3600), "hour"];
  return `${amount} ${unit}${amount === 1 ? "" : "s"}`;
}

/** What to show for a failed call: the API's own message, and after too many tries also how long to wait. */
export function errorMessage(error: unknown, fallback = "Something went wrong. Please try again.") {
  if (!(error instanceof ApiError)) return fallback;
  const wait = Number(error.details.retryAfterS);
  return error.code === "RATE_LIMITED" && wait > 0
    ? `${error.message} You can try again in ${waitText(wait)}.`
    : error.message;
}
