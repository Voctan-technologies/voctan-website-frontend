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
