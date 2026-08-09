import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/auth";

export async function getCurrentSession() {
  return auth.api.getSession({ headers: await headers() });
}

/**
 * Server-side authorization boundary for protected pages/layouts.
 * Redirects to /login when no valid session exists.
 */
export async function requireSession() {
  const session = await getCurrentSession();

  if (!session) {
    redirect("/login");
  }

  return session;
}
