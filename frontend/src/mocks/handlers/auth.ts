import { http, HttpResponse } from "msw";
import { getSessionUser } from "../session";

export const authHandlers = [
  http.get("/auth/google", () => {
    return HttpResponse.redirect("http://localhost:3000/auth/google/callback?code=mock");
  }),

  http.get("/auth/google/callback", () => {
    return new HttpResponse(null, {
      status: 302,
      headers: {
        Location: "/",
        "Set-Cookie": "mock-session=member; Path=/",
      },
    });
  }),

  http.get("/auth/kakao", () => {
    return HttpResponse.redirect("http://localhost:3000/auth/kakao/callback?code=mock");
  }),

  http.get("/auth/kakao/callback", () => {
    return new HttpResponse(null, {
      status: 302,
      headers: {
        Location: "/",
        "Set-Cookie": "mock-session=member; Path=/",
      },
    });
  }),

  http.post("/auth/logout", ({ request }) => {
    const user = getSessionUser(request.headers.get("cookie"));
    if (!user) return HttpResponse.json(null, { status: 401 });
    return new HttpResponse(null, {
      status: 204,
      headers: { "Set-Cookie": "mock-session=; Path=/; Max-Age=0" },
    });
  }),
];
