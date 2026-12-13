import { NextResponse } from "next/server";

// Liveness check: proves the app is up. Public, no auth, no DB.
// A readiness check (DB reachable) is added once a live database is provisioned.
export function GET() {
  return NextResponse.json({ status: "ok", time: new Date().toISOString() });
}
