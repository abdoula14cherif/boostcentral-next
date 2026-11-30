import { NextResponse } from "next/server";
import { isCronAuthorized } from "@/lib/security/cron";
import { processQueue } from "@/services/email-queue";

export const maxDuration = 60;

export async function GET(req: Request) {
  if (!isCronAuthorized(req)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  return NextResponse.json(await processQueue(40));
}
