import "server-only";
import { createHash, randomBytes } from "crypto";

const KEY_PATTERN = /^bc_[a-f0-9]{40}$/;

export function hashApiKey(key: string) {
  return createHash("sha256").update(key).digest("hex");
}

export function isWellFormedKey(key: string) {
  return KEY_PATTERN.test(key);
}

export function generateApiKey() {
  const key = `bc_${randomBytes(20).toString("hex")}`;
  return { key, hash: hashApiKey(key), prefix: key.slice(0, 11) };
}
