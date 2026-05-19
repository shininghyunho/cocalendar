export type Channel = {
  id: number;
  name: string;
  description: string;
  color: string;
  ownerId: number;
  subscriberCount: number;
};

export const mockChannels: Channel[] = [
  {
    id: 1,
    name: "카카오 공식",
    description: "카카오 서비스 일정",
    color: "#FFCD00",
    ownerId: 2,
    subscriberCount: 42,
  },
  {
    id: 2,
    name: "구글 공식",
    description: "구글 서비스 일정",
    color: "#4285F4",
    ownerId: 2,
    subscriberCount: 18,
  },
];
