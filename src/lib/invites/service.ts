"use client";

import type { MentorOffering } from "@/data/mentor-details";
import { browserSupabase } from "@/lib/supabase/browser";

// Invite-only offerings (platform migration 20261210130000_offering_invites). A mentor invites mentees from the
// platform; the invited mentee gets a notification (type offering_invite) and an email linking to /invites.
// Invite-only offerings never appear on public mentor profiles; only the invited mentee can read and book them
// (the database checks the invite on booking, free or paid).

export type MyInvite = {
  id: string;
  status: "invited" | "booked";
  invitedAt: string;
  offering: MentorOffering;
  // A group (fixed dates): when its next session is (null: none left).
  nextDate: string | null;
  mentor: { userId: string; fullName: string; avatarUrl: string | null; slug: string; role: string | null };
};

type Row = {
  invite_id: string;
  status: "invited" | "booked";
  invited_at: string;
  offering_id: string;
  title: string | null;
  description: string | null;
  duration_minutes: number;
  price: number | string | null;
  is_free: boolean;
  plus_eligible: boolean;
  mentor_id: string;
  mentor_name: string | null;
  mentor_avatar_url: string | null;
  mentor_slug: string;
  mentor_role: string | null;
  session_count?: number | null;
  schedule_mode?: string | null;
  upcoming_dates?: number | null;
  next_date?: string | null;
};

const BOOKING_WINDOW_DAYS = 90;

async function hasOpenTimes(offeringId: string) {
  const { data, error } = await browserSupabase().rpc("mentor_open_slots", { _offering_id: offeringId, _days: BOOKING_WINDOW_DAYS });
  if (error) return true; // let the booking dialog explain instead of hiding the button
  return (data ?? []).length > 0;
}

export async function listMyInvites(): Promise<MyInvite[]> {
  const { data, error } = await browserSupabase().rpc("my_offering_invites");
  if (error) throw error;
  const rows = (data ?? []) as Row[];
  return Promise.all(
    rows.map(async (row) => {
      const isGroup = row.schedule_mode === "fixed";
      const count = Math.max(1, Number(row.session_count) || 1);
      const upcoming = Math.max(0, Number(row.upcoming_dates) || 0);
      const price = row.is_free ? 0 : Number(row.price) || 0;
      // A group's price covers its upcoming dates (the price a session × how many are left), as checkout charges.
      const perSession = Math.round((price / count) * 100) / 100;
      return {
      id: row.invite_id,
      status: row.status,
      invitedAt: row.invited_at,
      nextDate: isGroup ? (row.next_date ?? null) : null,
      offering: {
        id: row.offering_id,
        title: row.title?.trim() || "Mentorship session",
        description: row.description?.trim() ?? "",
        durationMinutes: row.duration_minutes,
        price: isGroup ? Math.round(perSession * upcoming * 100) / 100 : price,
        hasOpenTimes: isGroup ? upcoming > 0 : await hasOpenTimes(row.offering_id),
        plusEligible: Boolean(row.plus_eligible),
        sessionCount: isGroup ? Math.max(1, upcoming) : count,
        scheduleMode: isGroup ? ("fixed" as const) : ("mentee_picks" as const),
      },
      mentor: {
        userId: row.mentor_id,
        fullName: row.mentor_name?.trim() || "Your mentor",
        avatarUrl: row.mentor_avatar_url,
        slug: row.mentor_slug,
        role: row.mentor_role?.trim() || null,
      },
      };
    }),
  );
}

// How many invitations the mentee has, booked or not (the account menu's link shows only when there are any).
export async function countMyInvites(): Promise<number> {
  const { data, error } = await browserSupabase().rpc("my_offering_invites");
  if (error) throw error;
  return (data ?? []).length;
}

// How many invitations are still waiting to be booked (the My sessions banner).
export async function countOpenInvites(): Promise<number> {
  const { data, error } = await browserSupabase().rpc("my_offering_invites");
  if (error) return 0;
  return ((data ?? []) as Row[]).filter((row) => row.status === "invited").length;
}
