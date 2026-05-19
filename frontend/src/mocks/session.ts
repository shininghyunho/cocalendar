import { mockUser, mockAdminUser } from "./fixtures/users";

const MOCK_SESSION_COOKIE = "mock-session";

export function getSessionUser(cookiesOrHeader: string | null | Record<string, string>) {
  if (!cookiesOrHeader) return null;
  const value =
    typeof cookiesOrHeader === "string"
      ? Object.fromEntries(
          cookiesOrHeader.split(";").map((c) => c.trim().split("=").map(decodeURIComponent))
        )[MOCK_SESSION_COOKIE]
      : cookiesOrHeader[MOCK_SESSION_COOKIE];
  if (value === "member") return mockUser;
  if (value === "admin") return mockAdminUser;
  return null;
}
