"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useAuth } from "@/lib/auth/AuthProvider";
import { countMyInvites } from "@/lib/invites/service";

// Whether the signed-in mentee has any invitation (invited or booked), for the account menu's "Invitations" link.
// Invite-only sessions are rare, so the link only shows for mentees who have one. One shared value, re-read at
// most once a minute (the menu mounts on every open).

const MAX_AGE_MS = 60_000;
let state: { userId: string | null; hasInvites: boolean; at: number; loading: boolean } = { userId: null, hasInvites: false, at: 0, loading: false };
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((listener) => listener());

function refresh(userId: string) {
  if (state.loading && state.userId === userId) return;
  if (state.userId === userId && Date.now() - state.at < MAX_AGE_MS) return;
  state = { ...state, userId, loading: true, hasInvites: state.userId === userId ? state.hasInvites : false };
  countMyInvites()
    .then((count) => {
      if (state.userId === userId) state = { userId, hasInvites: count > 0, at: Date.now(), loading: false };
    })
    .catch(() => {
      if (state.userId === userId) state = { ...state, loading: false, at: Date.now() };
    })
    .finally(emit);
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export function useHasInvites() {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  useEffect(() => {
    if (userId) refresh(userId);
  }, [userId]);
  const snapshot = useSyncExternalStore(
    subscribe,
    () => state,
    () => state,
  );
  return Boolean(userId && snapshot.userId === userId && snapshot.hasInvites);
}
