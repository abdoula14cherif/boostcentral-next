import "server-only";
import { createHmac, timingSafeEqual } from "crypto";
import { env } from "@/lib/env";

const USER_ID = /^[0-9a-f-]{36}$/i;

function sign(userId: string) {
  return createHmac("sha256", env.CRON_SECRET).update(`unsubscribe:${userId}`).digest("base64url");
}

export function createUnsubscribeToken(userId: string) {
  return `${userId}.${sign(userId)}`;
}

export function verifyUnsubscribeToken(token: string): string | null {
  const [userId, signature, ...rest] = token.split(".");
  if (!userId || !signature || rest.length > 0 || !USER_ID.test(userId)) return null;

  const expected = Buffer.from(sign(userId));
  const received = Buffer.from(signature);
  return expected.length === received.length && timingSafeEqual(expected, received) ? userId : null;
}

const base = () => env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");

export const unsubscribeUrl = (userId: string) => `${base()}/desabonnement?t=${createUnsubscribeToken(userId)}`;
export const oneClickUrl = (userId: string) => `${base()}/desabonnement/one-click?t=${createUnsubscribeToken(userId)}`;
