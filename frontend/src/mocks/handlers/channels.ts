import { http, HttpResponse } from "msw";
import { mockChannels } from "../fixtures/channels";
import { getSessionUser } from "../session";

export const channelsHandlers = [
  http.get("/channels", ({ request }) => {
    const url = new URL(request.url);
    const q = url.searchParams.get("q");
    const result = q ? mockChannels.filter((c) => c.name.includes(q)) : mockChannels;
    return HttpResponse.json(result);
  }),

  http.post("/channels", async ({ request }) => {
    const user = getSessionUser(request.headers.get("cookie"));
    if (!user) return HttpResponse.json(null, { status: 401 });

    const body = (await request.json()) as {
      name: string;
      description: string;
      color: string;
    };
    const newChannel = {
      id: mockChannels.length + 1,
      name: body.name,
      description: body.description,
      color: body.color,
      ownerId: user.id,
    };
    return HttpResponse.json(newChannel, { status: 201 });
  }),

  http.get("/channels/:id", ({ params }) => {
    const channel = mockChannels.find((c) => c.id === Number(params.id));
    if (!channel) return HttpResponse.json(null, { status: 404 });
    return HttpResponse.json(channel);
  }),
];
