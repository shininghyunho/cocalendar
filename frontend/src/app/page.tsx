"use client";
import { useState } from "react";
import { addMonths, subMonths, startOfMonth, endOfMonth, format } from "date-fns";
import { useFetch } from "@/hooks/useFetch";
import { useAuth } from "@/contexts/AuthContext";
import { Spinner } from "@/components/common/Spinner";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { MonthlyCalendar, type CalendarEvent } from "@/components/calendar/MonthlyCalendar";
import { ChannelFilterSidebar } from "@/components/calendar/ChannelFilterSidebar";

type Channel = { id: number; name: string; color: string; subscriberCount: number };

export default function CalendarPage() {
  const { user, isGuest } = useAuth();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [initialized, setInitialized] = useState(false);

  const { data: channels, isLoading: chLoading, error: chError } = useFetch<Channel[]>("/channels");

  if (channels && !initialized) {
    const ids =
      !isGuest && user
        ? user.subscribedChannelIds
        : [...channels]
            .sort((a, b) => b.subscriberCount - a.subscriberCount)
            .slice(0, 3)
            .map((c) => c.id);
    setSelectedIds(ids);
    setInitialized(true);
  }

  const from = format(startOfMonth(currentMonth), "yyyy-MM-dd");
  const to = format(endOfMonth(currentMonth), "yyyy-MM-dd");
  const eventsUrl =
    selectedIds.length > 0
      ? `/events?channelIds=${selectedIds.join(",")}&from=${from}&to=${to}`
      : null;

  const {
    data: events,
    isLoading: evLoading,
    error: evError,
  } = useFetch<CalendarEvent[]>(eventsUrl);

  if (chLoading) return <Spinner />;
  if (chError) return <ErrorMessage message={chError} />;

  return (
    <div className="flex gap-6 p-6">
      <section className="flex-1">
        {evLoading ? (
          <Spinner />
        ) : evError ? (
          <ErrorMessage message={evError} />
        ) : (
          <MonthlyCalendar
            currentMonth={currentMonth}
            events={events ?? []}
            onPrevMonth={() => setCurrentMonth((m) => subMonths(m, 1))}
            onNextMonth={() => setCurrentMonth((m) => addMonths(m, 1))}
          />
        )}
      </section>
      <ChannelFilterSidebar
        channels={channels ?? []}
        selectedIds={selectedIds}
        onChange={setSelectedIds}
      />
    </div>
  );
}
