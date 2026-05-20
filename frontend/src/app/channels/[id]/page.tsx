"use client";
import { use, useState, useCallback, useEffect, useReducer } from "react";
import { useFetch } from "@/hooks/useFetch";
import { useAuth } from "@/contexts/AuthContext";
import { Spinner } from "@/components/common/Spinner";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { EventList } from "@/components/channels/EventList";
import { EventFormModal } from "@/components/channels/EventFormModal";

type Channel = {
  id: number;
  name: string;
  description: string;
  color: string;
  ownerId: number;
  subscriberCount: number;
};
type Event = {
  id: number;
  title: string;
  startTime: string;
  endTime: string;
  description: string | null;
};

export default function ChannelDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { user } = useAuth();

  type EvState = { events: Event[] | null; isLoading: boolean; error: string | null };
  type EvAction =
    | { type: "loading" }
    | { type: "success"; events: Event[] }
    | { type: "error"; message: string }
    | { type: "delete"; id: number };

  const [evState, evDispatch] = useReducer(
    (state: EvState, action: EvAction): EvState => {
      switch (action.type) {
        case "loading":
          return { events: state.events, isLoading: true, error: null };
        case "success":
          return { events: action.events, isLoading: false, error: null };
        case "error":
          return { events: null, isLoading: false, error: action.message };
        case "delete":
          return { ...state, events: state.events?.filter((e) => e.id !== action.id) ?? null };
        default:
          return state;
      }
    },
    { events: null, isLoading: false, error: null }
  );

  const {
    data: channel,
    isLoading: chLoading,
    error: chError,
  } = useFetch<Channel>(`/channels/${id}`);

  const fetchEvents = useCallback(() => {
    evDispatch({ type: "loading" });
    fetch(`/channels/${id}/events`)
      .then((r) =>
        r.ok ? (r.json() as Promise<Event[]>) : Promise.reject(new Error(`HTTP ${r.status}`))
      )
      .then((events) => evDispatch({ type: "success", events }))
      .catch((e: Error) => evDispatch({ type: "error", message: e.message }));
  }, [id]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);

  const canEdit = !!user && (user.role === "ADMIN" || user.id === channel?.ownerId);

  const handleDelete = async (eventId: number) => {
    await fetch(`/channels/${id}/events/${eventId}`, { method: "DELETE" });
    evDispatch({ type: "delete", id: eventId });
  };

  if (chLoading) return <Spinner />;
  if (chError) return <ErrorMessage message={chError} />;
  if (!channel) return null;

  return (
    <div className="p-6 max-w-2xl mx-auto flex flex-col gap-6">
      <div className="flex items-start justify-between">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full" style={{ backgroundColor: channel.color }} />
            <h1 className="text-xl font-semibold">{channel.name}</h1>
          </div>
          <p className="text-sm text-gray-500">{channel.description}</p>
          <p className="text-xs text-gray-400">구독자 {channel.subscriberCount}명</p>
        </div>
        {canEdit && (
          <button
            onClick={() => {
              setEditingEvent(null);
              setIsModalOpen(true);
            }}
            className="text-sm px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-700"
          >
            일정 추가
          </button>
        )}
      </div>

      {evState.isLoading ? (
        <Spinner />
      ) : evState.error ? (
        <ErrorMessage message={evState.error} />
      ) : (
        <EventList
          events={evState.events ?? []}
          canEdit={canEdit}
          onEdit={(e) => {
            setEditingEvent(e);
            setIsModalOpen(true);
          }}
          onDelete={handleDelete}
        />
      )}

      {isModalOpen && (
        <EventFormModal
          channelId={Number(id)}
          editingEvent={editingEvent}
          onSuccess={() => {
            setIsModalOpen(false);
            fetchEvents();
          }}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </div>
  );
}
