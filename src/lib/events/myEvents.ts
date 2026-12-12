"use client";

import { browserSupabase } from "@/lib/supabase/browser";

/*
 * The signed-in mentee's registered event days for My sessions: one entry per day of each event they're registered
 * for (event_days(), so a 3-day event gives three entries), with that day's join link from
 * get_event_meeting_links (it answers registered attendees only). Cancelled events are left out.
 */

export type MyEventDay = {
  key: string; // `${eventId}:${dayId}`
  eventId: string;
  slug: string;
  eventTitle: string;
  dayTitle: string | null;
  dayNumber: number;
  dayCount: number;
  startsAt: string;
  endsAt: string;
  link: string | null;
};

type EventRow = {
  id: string;
  slug: string | null;
  title: string;
  status: string | null;
  start_date: string;
  end_date: string | null;
  days?: { id: string; title: string | null; starts_at: string; ends_at: string }[] | null;
};
type LinkRow = { event_id: string; meeting_link: string | null; session_links: Record<string, string> | null };

export async function listMyEventDays(userId: string): Promise<MyEventDay[]> {
  const db = browserSupabase();
  const { data: registrations, error } = await db.from("event_participants").select("event_id").eq("user_id", userId);
  if (error) throw new Error(`event registrations failed: ${error.message}`);
  const ids = [...new Set((registrations ?? []).map((row) => row.event_id as string))];
  if (!ids.length) return [];

  const base = "id, slug, title, status, start_date, end_date";
  const read = (columns: string) => db.from("events_programs").select(columns).in("id", ids).returns<EventRow[]>();
  const [first, { data: links }] = await Promise.all([read(`${base}, days:event_days`), db.rpc("get_event_meeting_links", { _event_ids: ids })]);
  let { data: events, error: eventsError } = first;
  // A database without event_days() yet (platform migration 20261210120000 not applied): one day per event.
  if (eventsError && /event_days/.test(eventsError.message)) ({ data: events, error: eventsError } = await read(base));
  if (eventsError) throw new Error(`events failed: ${eventsError.message}`);
  const linksById = new Map(((links ?? []) as LinkRow[]).map((row) => [row.event_id, row]));

  return (events ?? [])
    .filter((event) => event.slug && event.status !== "cancelled")
    .flatMap((event) => {
      const listed = (event.days ?? []).filter((day) => day?.id && day.starts_at && day.ends_at);
      const days = listed.length ? listed : [{ id: "main", title: null, starts_at: event.start_date, ends_at: event.end_date ?? event.start_date }];
      const link = linksById.get(event.id);
      return days.map((day, index) => ({
        key: `${event.id}:${day.id}`,
        eventId: event.id,
        slug: event.slug!,
        eventTitle: event.title.trim(),
        dayTitle: day.title?.trim() || null,
        dayNumber: index + 1,
        dayCount: days.length,
        startsAt: day.starts_at,
        endsAt: day.ends_at,
        link: link ? link.session_links?.[day.id] || link.meeting_link || null : null,
      }));
    });
}
