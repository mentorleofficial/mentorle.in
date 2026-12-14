"use client";

import Link from "next/link";
import { Suspense, useCallback, useEffect, useState } from "react";
import { AccountGate, AccountLoading, AccountNotice } from "@/components/account/AccountGate";
import { BookButton } from "@/components/booking/BookButton";
import { Avatar } from "@/components/layout/AccountMenu";
import { buttonClasses } from "@/components/ui/ButtonLink";
import { invitesCopy as copy } from "@/data/invites";
import { mentorDetailCopy, formatPrice } from "@/data/mentor-details";
import { useAuth } from "@/lib/auth/AuthProvider";
import { listMyInvites } from "@/lib/invites/service";
import type { MyInvite } from "@/lib/invites/service";
import { formatEventDateTime } from "@/lib/dates";
import { prefetchFor } from "@/lib/routes";

const bookButton =
  "inline-flex h-11 items-center justify-center gap-2 bg-brand px-5 text-sm text-white transition-colors duration-300 hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";
const secondaryButton =
  "inline-flex h-11 items-center border border-[#dadada] bg-white px-5 text-sm text-ink transition-colors hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

const invitedDate = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });

export function MyInvites() {
  return (
    <AccountGate path="/invites" loading={copy.loading} signedOut={copy.gate.signedOut} profileGate={copy.gate.finishProfile}>
      <InviteList />
    </AccountGate>
  );
}

function InviteList() {
  const { user } = useAuth();
  const [invites, setInvites] = useState<MyInvite[] | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    try {
      setInvites(await listMyInvites());
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [user]);

  useEffect(() => {
    queueMicrotask(() => void load());
    // Picks up invites sent or revoked while the tab was in the background, and bookings made in the dialog.
    const onVisible = () => document.visibilityState === "visible" && void load();
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [load]);

  if (failed && !invites)
    return (
      <AccountNotice title={copy.error}>
        <button type="button" onClick={() => void load()} className={buttonClasses("dark")}>
          {copy.retry}
        </button>
      </AccountNotice>
    );
  if (!invites) return <AccountLoading label={copy.loading} />;

  if (invites.length === 0)
    return (
      <div className="animate-[auth-step-in_300ms_ease-out] border border-[#cbcbcb] bg-white px-6 py-12 text-center motion-reduce:animate-none md:py-16">
        <h2 className="text-xl font-medium text-ink lg:text-2xl">{copy.empty.title}</h2>
        <p className="mx-auto mt-2 max-w-[28rem] text-base leading-snug text-ink-soft">{copy.empty.body}</p>
        <Link href="/mentors" prefetch={prefetchFor("/mentors")} className={buttonClasses("brand", "mt-6")}>
          {copy.empty.cta}
        </Link>
      </div>
    );

  return (
    <ul className="grid animate-[auth-step-in_300ms_ease-out] gap-5 motion-reduce:animate-none">
      {invites.map((invite) => (
        <InviteCard key={invite.id} invite={invite} onBooked={() => void load()} />
      ))}
    </ul>
  );
}

// One invitation: the offering (title, description, length, price) with the mentor, and Book. Booked ones stay
// listed (marked Booked) so the mentee can book the offering again.
export function InviteCard({ invite, onBooked, showMentor = true }: { invite: MyInvite; onBooked: () => void; showMentor?: boolean }) {
  const { offering, mentor } = invite;
  const booked = invite.status === "booked";
  const isGroup = offering.scheduleMode === "fixed";
  return (
    <li className={`border bg-white p-5 md:p-7 ${booked ? "border-[#cbcbcb]" : "border-ink"}`}>
      <div className="flex flex-wrap items-center gap-2.5">
        <span className={`inline-flex h-7 items-center px-3 text-xs ${booked ? "bg-surface text-ink" : "bg-[#fff0ea] text-brand"}`}>{isGroup && booked ? copy.group.joined : copy.chip[invite.status]}</span>
        <span className="text-xs tracking-[0.06em] text-muted uppercase">{copy.invitedOn(invitedDate(invite.invitedAt))}</span>
      </div>
      <h2 className="mt-3 text-xl leading-snug font-medium text-ink lg:text-2xl">{offering.title}</h2>
      {showMentor && <p className="mt-3 flex items-center gap-2 text-sm text-ink-soft">
        <Avatar name={mentor.fullName} url={mentor.avatarUrl} className="size-7 text-[0.625rem]" />
        <span>
          {copy.by}{" "}
          <Link href={`/mentors/${mentor.slug}`} className="text-ink underline-offset-4 hover:underline">
            {mentor.fullName}
          </Link>
          {mentor.role && <span>, {mentor.role}</span>}
        </span>
      </p>}
      {offering.description && <p className="mt-4 max-w-[48rem] text-base leading-[1.625rem] whitespace-pre-line text-muted">{offering.description}</p>}
      <dl className="mt-5 flex flex-wrap gap-x-12 gap-y-4">
        <div>
          <dt className="text-[0.8125rem] tracking-[0.06em] text-muted">{mentorDetailCopy.durationLabel}</dt>
          <dd className="mt-2 text-base text-ink">
            {isGroup
              ? copy.group.length(offering.sessionCount, offering.durationMinutes)
              : offering.sessionCount > 1
                ? mentorDetailCopy.programLength(offering.sessionCount, offering.durationMinutes)
                : mentorDetailCopy.minutes(offering.durationMinutes)}
          </dd>
        </div>
        {isGroup && invite.nextDate && (
          <div>
            <dt className="text-[0.8125rem] tracking-[0.06em] text-muted">{copy.group.nextLabel}</dt>
            <dd className="mt-2 text-base text-ink">{formatEventDateTime(invite.nextDate)}</dd>
          </div>
        )}
        <div>
          <dt className="text-[0.8125rem] tracking-[0.06em] text-muted">{mentorDetailCopy.priceLabel}</dt>
          <dd className="mt-2 text-base text-ink">{isGroup && offering.price > 0 ? copy.group.total(formatPrice(offering.price)) : offering.sessionCount > 1 && offering.price > 0 ? mentorDetailCopy.programTotal(formatPrice(offering.price)) : formatPrice(offering.price)}</dd>
        </div>
      </dl>
      {booked && <p className="mt-5 text-sm text-ink-soft">{isGroup ? copy.group.joinedNote : copy.bookedNote}</p>}
      {isGroup && !booked && !invite.nextDate && <p className="mt-5 text-sm text-ink-soft">{copy.group.none}</p>}
      <div className="mt-6 flex flex-wrap gap-3">
        {/* BookButton reads ?book=&at= (useSearchParams). A joined group (or one with no dates left) has no button. */}
        {!(isGroup && (booked || !invite.nextDate)) && (
          <Suspense fallback={<span className={bookButton} aria-hidden>{booked ? copy.bookAgain : mentorDetailCopy.bookSession} →</span>}>
            <BookButton
              mentor={{ userId: mentor.userId, fullName: mentor.fullName, slug: mentor.slug }}
              offering={offering}
              label={isGroup ? copy.group.join : booked ? copy.bookAgain : offering.sessionCount > 1 ? mentorDetailCopy.bookProgram : mentorDetailCopy.bookSession}
              className={bookButton}
              onClosed={onBooked}
            />
          </Suspense>
        )}
        {booked ? (
          <Link href="/sessions" prefetch={prefetchFor("/sessions")} className={secondaryButton}>
            {copy.viewSessions}
          </Link>
        ) : (
          showMentor && (
            <Link href={`/mentors/${mentor.slug}`} className={secondaryButton}>
              {copy.viewMentor}
            </Link>
          )
        )}
      </div>
    </li>
  );
}
