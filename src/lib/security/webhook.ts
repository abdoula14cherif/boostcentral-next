import { createHash, timingSafeEqual } from "crypto";

function digest(value: string) {
  return createHash("sha256").update(value).digest();
}

export function verifyWebhookToken(received: string | null, expected: string) {
  if (!received) return false;
  return timingSafeEqual(digest(received), digest(expected));
}
