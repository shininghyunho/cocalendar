type Props = {
  title: string;
  color: string;
};

export function EventChip({ title, color }: Props) {
  return (
    <div
      className="text-xs px-1 py-0.5 rounded truncate text-white font-medium"
      style={{ backgroundColor: color }}
      title={title}
    >
      {title}
    </div>
  );
}
