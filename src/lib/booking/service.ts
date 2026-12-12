"use client";

import { browserSupabase } from "@/lib/supabase/browser";
import { track } from "@/lib/analytics";

/*
 * Booking on the platform's database, through the functions it shares with the platform's own booking dialog:
 *   offering    → mentorship_offerings        the offering as it is now (price, length…), read when the dialog opens
 *   openSlots   → rpc("mentor_open_slots")   open start times for an offering (public: no sign-in needed)
 *   book        → rpc("book_session")        validates everything on the server and creates the session
 *   sendEmails  → functions "send-booking-email" (confirmation to mentee and mentor, once per session)
 *   bookFree    → rpc("book_plus_session")   a paid offering booked with the member's plan's free session
 *   bookCourse  → rpc("book_course")         a free course: every session at once (sendCourseEmail: one email for all)
 * Paid offerings are otherwise refused by book_session; they go through checkout (src/lib/payments/checkout.ts).
 */

const db = () => browserSupabase();

export class SlotTakenError extends Error {}

export type LiveOffering = {
  title: string;
  description: string;
  durationMinutes: number;
  price: number;
  plusEligible: boolean;
  sessionCount: number;
  scheduleMode: "mentee_picks" | "fixed";
};

// A group's date (platform migration 20261212120000_group_series), as the invited mentee sees it.
export type GroupDate = { startsAt: string; status: "scheduled" | "cancelled"; joined: boolean; myClash: boolean };

type OfferingRow = {
  title: string;
  description: string | null;
  duration_minutes: number;
  price: number | string | null;
  plus_eligible: boolean | null;
  session_count?: number | null;
  schedule_mode?: string | null;
};

export const bookingService = {
  // The offering straight from the database (public read of active offerings). The mentor page is cached for a
  // little while, so the price it shows may be a few minutes old; checkout always charges this one. null: no longer
  // offered (paused or deleted).
  async offering(offeringId: string): Promise<LiveOffering | null> {
    const base = "id, title, description, duration_minutes, price, plus_eligible";
    const read = (columns: string) =>
      db().from("mentorship_offerings").select(columns).eq("id", offeringId).eq("status", "active").maybeSingle<OfferingRow>();
    let { data, error } = await read(`${base}, session_count, schedule_mode`);
    // A database without the course and group columns yet (platform migrations 20261211120000 / 20261212120000 not
    // applied): every offering is a single session, as before.
    if (error && /session_count|schedule_mode/.test(error.message)) ({ data, error } = await read(base));
    if (error) throw error;
    if (!data) return null;
    return {
      title: data.title,
      description: data.description?.trim() ?? "",
      durationMinutes: Number(data.duration_minutes),
      price: Number(data.price) || 0,
      plusEligible: Boolean(data.plus_eligible),
      sessionCount: Math.max(1, Number(data.session_count) || 1),
      scheduleMode: data.schedule_mode === "fixed" ? "fixed" : "mentee_picks",
    };
  },

  async openSlots(offeringId: string): Promise<string[]> {
    const { data, error } = await db().rpc("mentor_open_slots", { _offering_id: offeringId, _days: 90 });
    if (error) throw error;
    return ((data ?? []) as { starts_at: string }[]).map((row) => row.starts_at);
  },

  async book(input: { offeringId: string; startsAt: string; notes: string }): Promise<{ sessionId: string; meetingUrl: string }> {
    const { data, error } = await db().rpc("book_session", { _offering_id: input.offeringId, _scheduled_at: input.startsAt, _notes: input.notes });
    if (error) {
      if (error.code === "23P01" || /no longer available|overlap/i.test(error.message)) throw new SlotTakenError(error.message);
      throw error;
    }
    const row = (data as { session_id: string; meeting_url: string }[] | null)?.[0];
    if (!row) throw new Error("Booking failed");
    track({ name: "book_session", params: { price: 0 } });
    return { sessionId: row.session_id, meetingUrl: row.meeting_url };
  },

  async bookFree(input: { offeringId: string; startsAt: string; notes: string }): Promise<{ sessionId: string; meetingUrl: string }> {
    const { data, error } = await db().rpc("book_plus_session", { _offering_id: input.offeringId, _scheduled_at: input.startsAt, _notes: input.notes });
    if (error) {
      if (error.code === "23P01" || /no longer available|overlap/i.test(error.message)) throw new SlotTakenError(error.message);
      if (/QUOTA_EXHAUSTED/.test(error.message)) throw new Error("Your free sessions are used up. You can still book and pay.");
      throw error;
    }
    const row = (data as { session_id: string; meeting_url: string }[] | null)?.[0];
    if (!row) throw new Error("Booking failed");
    track({ name: "book_session", params: { price: 0, with_plan: true } });
    return { sessionId: row.session_id, meetingUrl: row.meeting_url };
  },

  async bookCourse(input: { offeringId: string; slots: string[]; notes: string }): Promise<{ sessionIds: string[]; meetingUrl: string }> {
    const { data, error } = await db().rpc("book_course", { _offering_id: input.offeringId, _slots: input.slots, _notes: input.notes });
    if (error) {
      if (error.code === "23P01" || /no longer available|overlap/i.test(error.message)) throw new SlotTakenError(error.message);
      throw error;
    }
    const rows = (data ?? []) as { session_id: string }[];
    if (!rows.length) throw new Error("Booking failed");
    const { data: first } = await db().from("sessions").select("meeting_url").eq("id", rows[0].session_id).maybeSingle();
    track({ name: "book_session", params: { price: 0, sessions: rows.length } });
    return { sessionIds: rows.map((row) => row.session_id), meetingUrl: (first?.meeting_url as string | undefined) ?? "" };
  },

  // A group's dates for the invited mentee (with whether they have another session at that time).
  async groupDates(offeringId: string): Promise<GroupDate[]> {
    const { data, error } = await db().rpc("group_schedule", { _offering_id: offeringId });
    if (error) throw error;
    return ((data ?? []) as { starts_at: string; status: "scheduled" | "cancelled"; joined: boolean; my_clash: boolean }[]).map((row) => ({
      startsAt: row.starts_at,
      status: row.status,
      joined: row.joined,
      myClash: row.my_clash,
    }));
  },

  // A free group: the mentee joins every upcoming date.
  async joinGroup(input: { offeringId: string; notes: string }): Promise<{ sessionIds: string[]; meetingUrl: string }> {
    const { data, error } = await db().rpc("join_group", { _offering_id: input.offeringId, _notes: input.notes });
    if (error) {
      if (error.code === "23P01" || /overlap/i.test(error.message)) throw new SlotTakenError(error.message);
      throw error;
    }
    const rows = (data ?? []) as { session_id: string }[];
    if (!rows.length) throw new Error("Joining failed");
    const { data: first } = await db().from("sessions").select("meeting_url").eq("id", rows[0].session_id).maybeSingle();
    track({ name: "book_session", params: { price: 0, sessions: rows.length } });
    return { sessionIds: rows.map((row) => row.session_id), meetingUrl: (first?.meeting_url as string | undefined) ?? "" };
  },

  async sendCourseEmail(sessionId: string) {
    await db().functions.invoke("send-course-email", { body: { sessionId } }).catch(() => undefined);
  },

  // Best effort: the booking stands even if the email fails.
  async sendEmails(sessionId: string) {
    await db().functions.invoke("send-booking-email", { body: { sessionId } }).catch(() => undefined);
  },
};
