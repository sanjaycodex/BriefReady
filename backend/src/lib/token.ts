import crypto from "node:crypto";

/**
 * Generates an unguessable URL-safe share token (32 base64url characters).
 */
export function generateShareToken(): string {
  return crypto.randomBytes(24).toString("base64url");
}
