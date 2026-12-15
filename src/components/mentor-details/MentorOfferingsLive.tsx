"use client";

import { useCallback, useEffect, useState } from "react";
import { InviteCard } from "@/components/invites/MyInvites";
import { MentorPrograms, MentorSessions, SectionHead } from "@/components/mentor-details/MentorProfileSections";
import { mentorDetailCopy as copy, mentorView } from "@/data/mentor-details";
import type { MentorOffering, MentorProfile } from "@/data/mentor-details";
import { useAuth } from "@/lib/auth/AuthProvider";
import { listMyInvites } from "@/lib/invites/service";
import type { MyInvite } from "@/lib/invites/service";
import { browserSupabase } from "@/lib/supabase/browser";

// The profile's courses and sessions, kept fresh in the browser. The page is cached and the platform clears that
// cache when an offering changes, but only on the main site (a preview deployment never hears about it), so after
// the page loads the offerings are read again and any change shows straight away. Open times are only checked
// for offerings the cached page didn't have. A signed-in mentee also sees what this mentor invited them to
// (invite-only sessions, courses and groups never appear on the public profile).

type Row = {
  id: string;
  title: string;
  description: string | null;
  duration_minutes: number;
  price: number | string;
  mentor_id: string;
  plus_eligible: boolean | null;
  session_count?: number | null;
  cover_image_url?: string | null;
};

const BOOKING_WINDOW_DAYS = 90;

async function freshOfferings(mentorId: string, cached: MentorOffering[]): Promise<MentorOffering[]> {
  const supabase = browserSupabase();
  const { data, error } = await supabase.rpc("list_public_offerings");
  if (error) throw error;
  const rows = ((data ?? []) as Row[]).filter((row) => row.mentor_id === mentorId);
  return Promise.all(
    rows.map(async (row) => {
      const known = cached.find((offering) => offering.id === row.id && offering.durationMinutes === row.duration_minutes);
      let hasOpenTimes = known?.hasOpenTimes;
      if (hasOpenTimes === undefined) {
        const { data: slots, error: slotsError } = await supabase.rpc("mentor_open_slots", { _offering_id: row.id, _days: BOOKING_WINDOW_DAYS });
        hasOpenTimes = slotsError ? true : (slots ?? []).length > 0; // on an error the booking dialog explains
      }
      return {
        id: row.id,
        title: row.title,
        description: row.description?.trim() ?? "",
        durationMinutes: row.duration_minutes,
        price: Number(row.price) || 0,
        hasOpenTimes,
        plusEligible: Boolean(row.plus_eligible),
        sessionCount: Math.max(1, Number(row.session_count) || 1),
        coverImageUrl: row.cover_image_url?.trim() || null,
      };
    }),
  );
}

export function MentorOfferingsLive({ mentor }: { mentor: MentorProfile }) {
  const [offerings, setOfferings] = useState(mentor.offerings);
  const { status } = useAuth();
  const [invites, setInvites] = useState<MyInvite[]>([]);

  useEffect(() => {
    let live = true;
    freshOfferings(mentor.userId, mentor.offerings)
      .then((next) => live && setOfferings(next))
      .catch(() => {}); // keep the cached list
    return () => {
      live = false;
    };
  }, [mentor.userId, mentor.offerings]);

  const loadInvites = useCallback(async () => {
    try {
      const mine = await listMyInvites();
      setInvites(mine.filter((invite) => invite.mentor.userId === mentor.userId));
    } catch {
      setInvites([]);
    }
  }, [mentor.userId]);

  useEffect(() => {
    if (status !== "signed-in") {
      queueMicrotask(() => setInvites([]));
      return;
    }
    queueMicrotask(() => void loadInvites());
  }, [status, loadInvites]);

  const view = { ...mentor, offerings };
  return (
    <>
      {invites.length > 0 && <MentorInvited mentor={mentor} invites={invites} onBooked={() => void loadInvites()} />}
      <MentorPrograms mentor={view} />
      <MentorSessions mentor={view} />
    </>
  );
}

function MentorInvited({ mentor, invites, onBooked }: { mentor: MentorProfile; invites: MyInvite[]; onBooked: () => void }) {
  const { firstName } = mentorView(mentor);
  return (
    <section id="invited" aria-labelledby="invited-title" className="scroll-mt-4 border-t border-line bg-white py-16 md:py-[4.75rem]">
      <div className="container-page">
        <SectionHead id="invited-title" eyebrowText={copy.invitedEyebrow} titleText={copy.invitedTitle(firstName)} />
        <p className="mt-5 max-w-[40rem] text-lg leading-[1.875rem] text-muted">{copy.invitedIntro}</p>
        <ul className="mt-10 grid grid-cols-1 gap-5">
          {invites.map((invite) => (
            <InviteCard key={invite.id} invite={invite} onBooked={onBooked} showMentor={false} />
          ))}
        </ul>
      </div>
    </section>
  );
}
