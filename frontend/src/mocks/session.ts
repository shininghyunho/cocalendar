import { mockUser, mockAdminUser } from "./fixtures/users";

const MOCK_SESSION_COOKIE = "mock-session";

export function getSessionUser(cookiesOrHeader: string | null | Record<string, string>) {
  if (!cookiesOrHeader) return null;
  const value =
    typeof cookiesOrHeader === "string"
      ? Object.fromEntries(
          cookiesOrHeader.split(";").map((c) => {
            const eqIdx = c.trim().indexOf("=");
            return [
              decodeURIComponent(c.trim().slice(0, eqIdx)),
              decodeURIComponent(c.trim().slice(eqIdx + 1)),
            ];
          })
        )[MOCK_SESSION_COOKIE]
      : cookiesOrHeader[MOCK_SESSION_COOKIE];
  if (value === "member") return mockUser;
  if (value === "admin") return mockAdminUser;
  return null;
}
