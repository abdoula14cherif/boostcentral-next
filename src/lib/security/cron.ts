import "server-only";
import { timingSafeEqual } from "crypto";
import { env } from "@/lib/env";

export function isCronAuthorized(req: Request) {
  const got = Buffer.from(req.headers.get("authorization") ?? "");
  const want = Buffer.from(`Bearer ${env.CRON_SECRET}`);
  return got.length === want.length && timingSafeEqual(got, want);
}
