import { EventItem } from "./EventItem";

type Event = {
  id: number;
  title: string;
  startTime: string;
  endTime: string;
  description: string | null;
};

type Props = {
  events: Event[];
  canEdit: boolean;
  onEdit: (event: Event) => void;
  onDelete: (id: number) => void;
};

export function EventList({ events, canEdit, onEdit, onDelete }: Props) {
  if (events.length === 0) {
    return <p className="text-sm text-gray-400 py-4">등록된 일정이 없습니다.</p>;
  }
  return (
    <div>
      {events.map((e) => (
        <EventItem key={e.id} event={e} canEdit={canEdit} onEdit={onEdit} onDelete={onDelete} />
      ))}
    </div>
  );
}
