export type User = {
  id: number;
  nickname: string;
  profileImageUrl: string;
  role: "MEMBER" | "ADMIN";
};

export const mockUser: User = {
  id: 1,
  nickname: "앨리스",
  profileImageUrl: "https://example.com/alice.png",
  role: "MEMBER",
};

export const mockAdminUser: User = {
  id: 2,
  nickname: "관리자",
  profileImageUrl: "https://example.com/admin.png",
  role: "ADMIN",
};
