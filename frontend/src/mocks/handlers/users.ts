import { http, HttpResponse } from "msw";
import { getSessionUser } from "../session";

export const usersHandlers = [
  http.get("/users/me", ({ cookies }) => {
    const user = getSessionUser(cookies);
    if (!user) return HttpResponse.json(null, { status: 401 });
    return HttpResponse.json(user);
  }),
];
