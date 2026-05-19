import { http, HttpResponse } from "msw";
import { mockEvents, CalendarEvent } from "../fixtures/events";
import { mockChannels } from "../fixtures/channels";
import { getSessionUser } from "../session";

const events: CalendarEvent[] = [...mockEvents];

function canWrite(userId: number, channelId: number): boolean {
  const channel = mockChannels.find((c) => c.id === channelId);
  if (!channel) return false;
  return channel.ownerId === userId;
}

export const eventsHandlers = [
  http.get("/channels/:id/events", ({ params }) => {
    const channelId = Number(params.id);
    const channel = mockChannels.find((c) => c.id === channelId);
    if (!channel) return HttpResponse.json(null, { status: 404 });
    const result = events
      .filter((e) => e.channelId === channelId)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
    return HttpResponse.json(result);
  }),

  http.post("/channels/:id/events", async ({ request, params }) => {
    const user = getSessionUser(request.headers.get("cookie"));
    if (!user) return HttpResponse.json(null, { status: 401 });

    const channelId = Number(params.id);
    const channel = mockChannels.find((c) => c.id === channelId);
    if (!channel) return HttpResponse.json(null, { status: 404 });

    const isAllowed = user.role === "ADMIN" || canWrite(user.id, channelId);
    if (!isAllowed) return HttpResponse.json(null, { status: 403 });

    const body = (await request.json()) as {
      title: string;
      description: string;
      startTime: string;
      endTime: string;
    };
    const newEvent: CalendarEvent = {
      id: Math.max(...events.map((e) => e.id), 0) + 1,
      channelId,
      title: body.title,
      description: body.description ?? null,
      startTime: body.startTime,
      endTime: body.endTime,
    };
    events.push(newEvent);
    return HttpResponse.json(newEvent, { status: 201 });
  }),

  http.patch("/channels/:id/events/:eventId", async ({ request, params }) => {
    const user = getSessionUser(request.headers.get("cookie"));
    if (!user) return HttpResponse.json(null, { status: 401 });

    const channelId = Number(params.id);
    const eventId = Number(params.eventId);
    const channel = mockChannels.find((c) => c.id === channelId);
    if (!channel) return HttpResponse.json(null, { status: 404 });

    const isAllowed = user.role === "ADMIN" || canWrite(user.id, channelId);
    if (!isAllowed) return HttpResponse.json(null, { status: 403 });

    const idx = events.findIndex((e) => e.id === eventId);
    if (idx === -1) return HttpResponse.json(null, { status: 404 });

    const body = (await request.json()) as Partial<CalendarEvent>;
    events[idx] = { ...events[idx], ...body };
    return HttpResponse.json(events[idx]);
  }),

  http.delete("/channels/:id/events/:eventId", ({ request, params }) => {
    const user = getSessionUser(request.headers.get("cookie"));
    if (!user) return HttpResponse.json(null, { status: 401 });

    const channelId = Number(params.id);
    const eventId = Number(params.eventId);
    const channel = mockChannels.find((c) => c.id === channelId);
    if (!channel) return HttpResponse.json(null, { status: 404 });

    const isAllowed = user.role === "ADMIN" || canWrite(user.id, channelId);
    if (!isAllowed) return HttpResponse.json(null, { status: 403 });

    const idx = events.findIndex((e) => e.id === eventId);
    if (idx === -1) return HttpResponse.json(null, { status: 404 });

    events.splice(idx, 1);
    return new HttpResponse(null, { status: 204 });
  }),
];
