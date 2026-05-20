type Channel = {
  id: number;
  name: string;
  color: string;
};

type Props = {
  channels: Channel[];
  selectedIds: number[];
  onChange: (ids: number[]) => void;
};

export function ChannelFilterSidebar({ channels, selectedIds, onChange }: Props) {
  const toggle = (id: number) => {
    onChange(selectedIds.includes(id) ? selectedIds.filter((i) => i !== id) : [...selectedIds, id]);
  };

  return (
    <aside className="w-56 flex flex-col gap-2">
      <h3 className="text-sm font-semibold text-gray-700">채널 필터</h3>
      {channels.map((ch) => (
        <label key={ch.id} className="flex items-center gap-2 cursor-pointer text-sm">
          <input
            type="checkbox"
            aria-label={ch.name}
            checked={selectedIds.includes(ch.id)}
            onChange={() => toggle(ch.id)}
            className="rounded"
          />
          <span
            className="w-2.5 h-2.5 rounded-full flex-shrink-0"
            style={{ backgroundColor: ch.color }}
          />
          {ch.name}
        </label>
      ))}
    </aside>
  );
}
