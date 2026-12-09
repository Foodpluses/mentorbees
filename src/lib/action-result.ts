import { isRedirectError } from "next/dist/client/components/redirect-error";

/** Re-throw Next.js redirects so client try/catch does not treat them as failures. */
export function rethrowRedirect(err: unknown): void {
  if (isRedirectError(err)) throw err;
}
