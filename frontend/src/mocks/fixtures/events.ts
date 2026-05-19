export type CalendarEvent = {
  id: number;
  channelId: number;
  title: string;
  description: string | null;
  startTime: string;
  endTime: string;
};

export const mockEvents: CalendarEvent[] = [
  {
    id: 10,
    channelId: 1,
    title: "카카오 if 컨퍼런스 2026",
    description: "연례 개발자 컨퍼런스",
    startTime: "2026-06-10T09:00:00+09:00",
    endTime: "2026-06-10T18:00:00+09:00",
  },
  {
    id: 11,
    channelId: 2,
    title: "Google I/O 2026",
    description: "연례 개발자 컨퍼런스",
    startTime: "2026-05-20T09:00:00+09:00",
    endTime: "2026-05-20T18:00:00+09:00",
  },
];

export const events: CalendarEvent[] = [...mockEvents];
