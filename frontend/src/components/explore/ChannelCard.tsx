"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";

type Props = {
  id: number;
  name: string;
  description: string;
  color: string;
  subscriberCount: number;
  isSubscribed: boolean;
  onSubscribeToggle: (id: number, subscribed: boolean) => void;
};

export function ChannelCard({
  id,
  name,
  description,
  color,
  subscriberCount,
  isSubscribed,
  onSubscribeToggle,
}: Props) {
  const { isGuest } = useAuth();
  const router = useRouter();

  const handleToggle = () => {
    if (isGuest) {
      router.push("/login");
      return;
    }
    onSubscribeToggle(id, isSubscribed);
  };

  return (
    <div className="flex flex-col gap-3 p-4 border border-gray-200 rounded-xl hover:shadow-sm">
      <div className="flex items-center gap-2">
        <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: color }} />
        <Link href={`/channels/${id}`} className="font-medium text-sm hover:underline">
          {name}
        </Link>
      </div>
      <p className="text-xs text-gray-500 line-clamp-2">{description}</p>
      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-400">구독자 {subscriberCount}명</span>
        <button
          onClick={handleToggle}
          className={`text-xs px-3 py-1 rounded-full border ${
            isSubscribed
              ? "border-gray-300 text-gray-600 hover:bg-gray-50"
              : "border-gray-900 bg-gray-900 text-white hover:bg-gray-700"
          }`}
        >
          {isSubscribed ? "구독취소" : "구독"}
        </button>
      </div>
    </div>
  );
}
