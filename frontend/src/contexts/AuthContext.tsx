"use client";
import { createContext, useCallback, useContext, useEffect, useReducer } from "react";
import type { User } from "@/mocks/fixtures/users";

type State = { user: User | null; isLoading: boolean };
type Action = { type: "loading" } | { type: "done"; user: User | null };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "loading":
      return { ...state, isLoading: true };
    case "done":
      return { user: action.user, isLoading: false };
    default:
      return state;
  }
}

type AuthCtx = {
  user: User | null;
  isGuest: boolean;
  isLoading: boolean;
  refresh: () => void;
};

const AuthContext = createContext<AuthCtx>({
  user: null,
  isGuest: true,
  isLoading: true,
  refresh: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [{ user, isLoading }, dispatch] = useReducer(reducer, {
    user: null,
    isLoading: true,
  });

  const fetchUser = useCallback(() => {
    dispatch({ type: "loading" });
    fetch("/users/me")
      .then((res) => (res.ok ? (res.json() as Promise<User>) : null))
      .then((u) => dispatch({ type: "done", user: u ?? null }))
      .catch(() => dispatch({ type: "done", user: null }));
  }, []);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  return (
    <AuthContext.Provider value={{ user, isGuest: !user, isLoading, refresh: fetchUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
