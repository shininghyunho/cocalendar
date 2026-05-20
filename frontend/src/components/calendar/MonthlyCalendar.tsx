"use client";
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  format,
  isSameMonth,
} from "date-fns";
import { ko } from "date-fns/locale";
import { EventChip } from "./EventChip";

export type CalendarEvent = {
  id: number;
  channelId: number;
  channelColor: string;
  title: string;
  startTime: string;
};

type Props = {
  currentMonth: Date;
  events: CalendarEvent[];
  onPrevMonth: () => void;
  onNextMonth: () => void;
};

const DAY_LABELS = ["일", "월", "화", "수", "목", "금", "토"];

export function MonthlyCalendar({ currentMonth, events, onPrevMonth, onNextMonth }: Props) {
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calStart = startOfWeek(monthStart);
  const calEnd = endOfWeek(monthEnd);
  const days = eachDayOfInterval({ start: calStart, end: calEnd });

  const eventsForDay = (date: Date) =>
    events.filter(
      (e) => format(new Date(e.startTime), "yyyy-MM-dd") === format(date, "yyyy-MM-dd")
    );

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <button onClick={onPrevMonth} className="px-3 py-1 rounded hover:bg-gray-100">
          ‹
        </button>
        <h2 className="text-base font-semibold">
          {format(currentMonth, "yyyy년 M월", { locale: ko })}
        </h2>
        <button onClick={onNextMonth} className="px-3 py-1 rounded hover:bg-gray-100">
          ›
        </button>
      </div>

      <div className="grid grid-cols-7 text-center text-xs text-gray-500 font-medium">
        {DAY_LABELS.map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 border-l border-t">
        {days.map((day) => {
          const dayEvents = eventsForDay(day);
          const isCurrentMonth = isSameMonth(day, currentMonth);
          return (
            <div
              key={day.toISOString()}
              className="min-h-20 border-r border-b p-1 flex flex-col gap-0.5"
            >
              <span className={`text-xs ${isCurrentMonth ? "text-gray-900" : "text-gray-300"}`}>
                {format(day, "d")}
              </span>
              {dayEvents.map((e) => (
                <EventChip key={e.id} title={e.title} color={e.channelColor} />
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
