"use client";
import { useCallback, useState } from "react";
import Link from "next/link";
import { useFetch } from "@/hooks/useFetch";
import { useAuth } from "@/contexts/AuthContext";
import { Spinner } from "@/components/common/Spinner";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { SearchBar } from "@/components/explore/SearchBar";
import { ChannelGrid } from "@/components/explore/ChannelGrid";

type Channel = {
  id: number;
  name: string;
  description: string;
  color: string;
  subscriberCount: number;
};

export default function ExplorePage() {
  const { user, isGuest } = useAuth();
  const [query, setQuery] = useState("");
  const [subscribedIds, setSubscribedIds] = useState<number[]>([]);
  const [subInitialized, setSubInitialized] = useState(false);

  if (!subInitialized && user) {
    setSubscribedIds(user.subscribedChannelIds);
    setSubInitialized(true);
  }

  const url = query ? `/channels?q=${encodeURIComponent(query)}` : "/channels";
  const { data: channels, isLoading, error } = useFetch<Channel[]>(url);

  const handleSubscribeToggle = useCallback(async (id: number, subscribed: boolean) => {
    if (subscribed) {
      await fetch(`/subscriptions/${id}`, { method: "DELETE" });
      setSubscribedIds((prev) => prev.filter((i) => i !== id));
    } else {
      await fetch("/subscriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channelId: id }),
      });
      setSubscribedIds((prev) => [...prev, id]);
    }
  }, []);

  return (
    <div className="p-6 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <SearchBar onSearch={setQuery} />
        {!isGuest && (
          <Link
            href="/channels/new"
            className="ml-4 text-sm px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-700 whitespace-nowrap"
          >
            채널 만들기
          </Link>
        )}
      </div>
      {isLoading ? (
        <Spinner />
      ) : error ? (
        <ErrorMessage message={error} />
      ) : (
        <ChannelGrid
          channels={channels ?? []}
          subscribedIds={subscribedIds}
          onSubscribeToggle={handleSubscribeToggle}
        />
      )}
    </div>
  );
}
