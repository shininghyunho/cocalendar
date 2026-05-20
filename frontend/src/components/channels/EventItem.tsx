type Event = {
  id: number;
  title: string;
  startTime: string;
  endTime: string;
  description: string | null;
};

type Props = {
  event: Event;
  canEdit: boolean;
  onEdit: (event: Event) => void;
  onDelete: (id: number) => void;
};

export function EventItem({ event, canEdit, onEdit, onDelete }: Props) {
  const start = new Date(event.startTime);
  const dateStr = `${start.getFullYear()}.${String(start.getMonth() + 1).padStart(2, "0")}.${String(start.getDate()).padStart(2, "0")}`;

  return (
    <div className="flex items-start justify-between py-3 border-b border-gray-100">
      <div className="flex flex-col gap-0.5">
        <p className="text-sm font-medium">{event.title}</p>
        <p className="text-xs text-gray-500">{dateStr}</p>
        {event.description && <p className="text-xs text-gray-400">{event.description}</p>}
      </div>
      {canEdit && (
        <div className="flex gap-2 ml-4 flex-shrink-0">
          <button
            onClick={() => onEdit(event)}
            className="text-xs text-gray-500 hover:text-gray-900"
          >
            수정
          </button>
          <button
            onClick={() => onDelete(event.id)}
            className="text-xs text-red-400 hover:text-red-600"
          >
            삭제
          </button>
        </div>
      )}
    </div>
  );
}
