"use client";

import { useEffect, useSyncExternalStore } from "react";
import type { EventDay } from "@/data/event-details";
import { useAuth } from "@/lib/auth/AuthProvider";
import { eventsService, type EventLinks } from "@/lib/events/service";

/*
 * Join links for a registered attendee, shared by everything on the event page (the registration box and the
 * schedule), so registering or cancelling updates both at once. One request per event while the page is open.
 * `null` = not registered / signed out (get_event_meeting_links answers nobody else); `undefined` = not known yet.
 */

type Entry = { links: EventLinks | null | undefined; loading: boolean };
const entries = new Map<string, Entry>();
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

function load(eventId: string) {
  const entry = entries.get(eventId);
  if (entry?.loading) return;
  entries.set(eventId, { links: entry?.links, loading: true });
  eventsService
    .getMeetingLinks(eventId)
    .catch(() => null)
    .then((links) => {
      entries.set(eventId, { links, loading: false });
      notify();
    });
}

// After registering or cancelling: read the links again.
export function refreshEventLinks(eventId: string) {
  entries.delete(eventId);
  load(eventId);
}

export function useEventLinks(eventId: string): EventLinks | null | undefined {
  const { status } = useAuth();
  const signedIn = status === "signed-in";
  useEffect(() => {
    if (signedIn && !entries.has(eventId)) load(eventId);
    if (!signedIn && entries.has(eventId)) {
      entries.delete(eventId);
      notify();
    }
  }, [eventId, signedIn]);
  const links = useSyncExternalStore(
    subscribe,
    () => entries.get(eventId)?.links,
    () => undefined,
  );
  return signedIn ? links : status === "signed-out" ? null : undefined;
}

export const linkForDay = (links: EventLinks | null | undefined, day: EventDay) => (links ? links.dayLinks[day.id] || links.meetingLink : null);

// Where a day stands at `now`: joinable from 15 minutes before it starts until it ends.
export type DayState = "done" | "live" | "today" | "upcoming";
const istDay = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" });
export function dayState(day: EventDay, now: number): DayState {
  const start = Date.parse(day.startsAt);
  const end = Date.parse(day.endsAt);
  if (now > end) return "done";
  if (now >= start - 15 * 60_000) return "live";
  return istDay.format(new Date(start)) === istDay.format(new Date(now)) ? "today" : "upcoming";
}

// The day to point people at: the one happening now, else the next one; null once every day is over.
export function currentDayIndex(days: EventDay[], now: number) {
  const index = days.findIndex((day) => dayState(day, now) !== "done");
  return index === -1 ? null : index;
}

// The current time on the client, refreshed every minute; null during the server render and hydration, so
// time-dependent labels never cause a mismatch.
const clockListeners = new Set<() => void>();
let clockNow: number | null = null;
let clockTimer: ReturnType<typeof setInterval> | null = null;
function subscribeClock(listener: () => void) {
  clockListeners.add(listener);
  if (!clockTimer) {
    clockNow = Date.now();
    clockTimer = setInterval(() => {
      clockNow = Date.now();
      clockListeners.forEach((l) => l());
    }, 60_000);
    queueMicrotask(() => clockListeners.forEach((l) => l()));
  }
  return () => {
    clockListeners.delete(listener);
    if (!clockListeners.size && clockTimer) {
      clearInterval(clockTimer);
      clockTimer = null;
      clockNow = null;
    }
  };
}
export const useNow = () =>
  useSyncExternalStore(
    subscribeClock,
    () => clockNow,
    () => null,
  );
