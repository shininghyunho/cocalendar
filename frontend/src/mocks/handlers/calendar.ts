import { http, HttpResponse } from "msw";
import { mockEvents } from "../fixtures/events";
import { mockChannels } from "../fixtures/channels";

export const calendarHandlers = [
  http.get("/events", ({ request }) => {
    const url = new URL(request.url);
    const channelIdsParam = url.searchParams.get("channelIds");
    const from = url.searchParams.get("from");
    const to = url.searchParams.get("to");

    if (!channelIdsParam || !from || !to) {
      return HttpResponse.json({ message: "channelIds, from, to는 필수입니다." }, { status: 400 });
    }

    const channelIds = channelIdsParam.split(",").map(Number);
    const result = mockEvents
      .filter(
        (e) =>
          channelIds.includes(e.channelId) &&
          e.startTime >= from &&
          e.endTime <= to + "T23:59:59+09:00"
      )
      .map((e) => {
        const channel = mockChannels.find((c) => c.id === e.channelId)!;
        return {
          id: e.id,
          channelId: e.channelId,
          channelName: channel.name,
          channelColor: channel.color,
          title: e.title,
          startTime: e.startTime,
          endTime: e.endTime,
        };
      });

    return HttpResponse.json(result);
  }),
];
