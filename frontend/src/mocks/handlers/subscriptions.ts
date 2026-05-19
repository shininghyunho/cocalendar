import { http, HttpResponse } from "msw";
import { mockChannels } from "../fixtures/channels";
import { getSessionUser } from "../session";

const subscriptions: { id: number; userId: number; channelId: number; createdAt: string }[] = [];

export const subscriptionsHandlers = [
  http.post("/subscriptions", async ({ request }) => {
    const user = getSessionUser(request.headers.get("cookie"));
    if (!user) return HttpResponse.json(null, { status: 401 });

    const body = (await request.json()) as { channelId: number };
    const channel = mockChannels.find((c) => c.id === body.channelId);
    if (!channel) return HttpResponse.json(null, { status: 404 });

    const already = subscriptions.find(
      (s) => s.userId === user.id && s.channelId === body.channelId
    );
    if (already) return HttpResponse.json(null, { status: 409 });

    const newSub = {
      id: subscriptions.length + 1,
      userId: user.id,
      channelId: body.channelId,
      createdAt: new Date().toISOString(),
    };
    subscriptions.push(newSub);
    return HttpResponse.json(
      { id: newSub.id, channelId: newSub.channelId, createdAt: newSub.createdAt },
      { status: 201 }
    );
  }),

  http.delete("/subscriptions/:channelId", ({ request, params }) => {
    const user = getSessionUser(request.headers.get("cookie"));
    if (!user) return HttpResponse.json(null, { status: 401 });

    const channelId = Number(params.channelId);
    const idx = subscriptions.findIndex((s) => s.userId === user.id && s.channelId === channelId);
    if (idx === -1) return HttpResponse.json(null, { status: 404 });

    subscriptions.splice(idx, 1);
    return new HttpResponse(null, { status: 204 });
  }),
];
