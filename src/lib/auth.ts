import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const cookieName = "autumn_admin";
const sessionLifetime = 60 * 60 * 8;

function getSessionSecret() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || Buffer.byteLength(secret) < 32) {
    throw new Error("SESSION_SECRET must contain at least 32 bytes.");
  }
  return secret;
}

function sign(value: string) {
  return createHmac("sha256", getSessionSecret()).update(value).digest("base64url");
}

export function createAdminSession(email: string) {
  const payload = Buffer.from(
    JSON.stringify({ email, expiresAt: Date.now() + sessionLifetime * 1000 }),
  ).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export async function isAdminAuthenticated() {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token) return false;

  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra) return false;

  let expected: string;
  try {
    expected = sign(payload);
  } catch {
    return false;
  }

  const actualBytes = Buffer.from(signature);
  const expectedBytes = Buffer.from(expected);
  if (
    actualBytes.length !== expectedBytes.length ||
    !timingSafeEqual(actualBytes, expectedBytes)
  ) {
    return false;
  }

  try {
    const data: unknown = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (
      typeof data === "object" &&
      data !== null &&
      "email" in data &&
      "expiresAt" in data &&
      data.email === process.env.ADMIN_EMAIL?.trim().toLowerCase() &&
      typeof data.expiresAt === "number" &&
      data.expiresAt > Date.now()
    ) {
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

export const adminCookieName = cookieName;
