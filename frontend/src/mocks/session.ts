import { mockUser, mockAdminUser } from "./fixtures/users";

const MOCK_SESSION_COOKIE = "mock-session";

export function getSessionUser(cookieHeader: string | null) {
  if (!cookieHeader) return null;
  const cookies = Object.fromEntries(
    cookieHeader.split(";").map((c) => c.trim().split("=").map(decodeURIComponent))
  );
  if (cookies[MOCK_SESSION_COOKIE] === "member") return mockUser;
  if (cookies[MOCK_SESSION_COOKIE] === "admin") return mockAdminUser;
  return null;
}
