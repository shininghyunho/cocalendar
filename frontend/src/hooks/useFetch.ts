"use client";
import { useEffect, useReducer } from "react";

type State<T> = { data: T | null; isLoading: boolean; error: string | null };
type Action<T> =
  | { type: "loading" }
  | { type: "success"; payload: T }
  | { type: "error"; message: string };

function createReducer<T>() {
  return (state: State<T>, action: Action<T>): State<T> => {
    switch (action.type) {
      case "loading":
        return { data: null, isLoading: true, error: null };
      case "success":
        return { data: action.payload, isLoading: false, error: null };
      case "error":
        return { data: null, isLoading: false, error: action.message };
      default:
        return state;
    }
  };
}

export function useFetch<T>(url: string | null): State<T> {
  const [state, dispatch] = useReducer(createReducer<T>(), {
    data: null,
    isLoading: false,
    error: null,
  });

  useEffect(() => {
    if (!url) return;
    const controller = new AbortController();
    dispatch({ type: "loading" });
    fetch(url, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<T>;
      })
      .then((payload) => dispatch({ type: "success", payload }))
      .catch((err: Error) => {
        if (err.name !== "AbortError") dispatch({ type: "error", message: err.message });
      });
    return () => controller.abort();
  }, [url]);

  return state;
}
