import "server-only";
import { createHash, timingSafeEqual } from "crypto";

export const SESSION_COOKIE_NAME = "calendarito_session";

function getAppPassword(): string {
  const password = process.env.APP_PASSWORD;
  if (!password) {
    throw new Error("Missing APP_PASSWORD environment variable. See README.md for setup.");
  }
  return password;
}

// The session cookie is just a hash of the correct password. It proves the
// browser saw the real password once, without storing the password itself in
// the cookie.
function hash(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

function sessionTokenForCorrectPassword(): string {
  return hash(`session:${getAppPassword()}`);
}

export function isPasswordCorrect(password: string): boolean {
  const expected = Buffer.from(hash(password));
  const actual = Buffer.from(hash(getAppPassword()));
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export function sessionTokenForLogin(): string {
  return sessionTokenForCorrectPassword();
}

export function isSessionTokenValid(token: string | undefined): boolean {
  if (!token) return false;
  const expected = Buffer.from(sessionTokenForCorrectPassword());
  const actual = Buffer.from(token);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}
