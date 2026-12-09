"use server";

import { AuthError } from "next-auth";
import { signIn } from "@/lib/auth";

/** Establish a session right after signup. Successful sign-in redirects. */
export async function signInAfterRegister(
  email: string,
  password: string,
  redirectTo = "/dashboard",
) {
  try {
    await signIn("credentials", {
      email: email.toLowerCase().trim(),
      password,
      redirectTo,
    });
    return { ok: true as const };
  } catch (error) {
    // NextAuth throws a redirect on success — rethrow so navigation happens.
    if (error instanceof AuthError) {
      console.error("[signInAfterRegister]", error.type, error.message);
      return {
        ok: false as const,
        error: "Account created, but automatic sign-in failed. Please log in.",
      };
    }
    throw error;
  }
}
