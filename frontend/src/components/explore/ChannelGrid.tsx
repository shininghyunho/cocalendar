import { ChannelCard } from "./ChannelCard";

type Channel = {
  id: number;
  name: string;
  description: string;
  color: string;
  subscriberCount: number;
};

type Props = {
  channels: Channel[];
  subscribedIds: number[];
  onSubscribeToggle: (id: number, subscribed: boolean) => void;
};

export function ChannelGrid({ channels, subscribedIds, onSubscribeToggle }: Props) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
      {channels.map((ch) => (
        <ChannelCard
          key={ch.id}
          {...ch}
          isSubscribed={subscribedIds.includes(ch.id)}
          onSubscribeToggle={onSubscribeToggle}
        />
      ))}
    </div>
  );
}
