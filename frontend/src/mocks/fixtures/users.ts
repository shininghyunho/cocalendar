export type User = {
  id: number;
  nickname: string;
  profileImageUrl: string | null;
  role: "MEMBER" | "ADMIN";
  subscribedChannelIds: number[];
};

export const mockUser: User = {
  id: 1,
  nickname: "앨리스",
  profileImageUrl: "https://example.com/alice.png",
  role: "MEMBER",
  subscribedChannelIds: [1, 2],
};

export const mockAdminUser: User = {
  id: 2,
  nickname: "관리자",
  profileImageUrl: "https://example.com/admin.png",
  role: "ADMIN",
  subscribedChannelIds: [1, 2, 3],
};
