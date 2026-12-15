"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { stepEnterClass } from "@/components/auth/AuthStep";
import { FormAlert, Spinner, SubmitButton, TextAreaField } from "@/components/forms/fields";
import { SiteDialog } from "@/components/ui/SiteDialog";
import { StickyActions } from "@/components/ui/StickyActions";
import { bookingCopy as copy } from "@/data/booking";
import type { MentorOffering } from "@/data/mentor-details";
import { formatPrice } from "@/data/mentor-details";
import { useAuth } from "@/lib/auth/AuthProvider";
import { SlotTakenError, bookingService, type GroupDate } from "@/lib/booking/service";
import { googleCalendarUrl } from "@/lib/calendar";
import { formatClock, formatEventDay, istDayKey } from "@/lib/dates";
import { CheckoutError, startCheckout } from "@/lib/payments/checkout";
import { PolicyNote } from "@/components/payments/PolicyNote";
import { discounted, useMyPlan } from "@/lib/payments/membership";
import { prefetchFor } from "@/lib/routes";

// Booking overlay over a mentor profile, in the auth dialogs' style: pick a day and time (open slots from the
// server, IST), confirm with an optional note, then the meeting link and a calendar link. A course (sessionCount
// 2+) picks one time per session, books them all at once (free: book_course; paid: one checkout) and lists them. Signed-out visitors and
// unfinished profiles are sent through signup / onboarding and brought back to the chosen time (?book=&at=).

const NOTES_MAX = 1000;

type Mentor = { userId: string; fullName: string; slug: string };

export type BookingDialogProps = {
  mentor: Mentor;
  offering: MentorOffering;
  initialStartsAt?: string | null; // resume at this time after signing up (a course: its times, comma-separated)
  onClose: () => void;
};

const monthKey = (key: string) => key.slice(0, 7); // "2026-10"
const monthLabel = (month: string) =>
  new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${month}-01T00:00:00Z`));

// Monday-first grid for a "YYYY-MM" month: date keys, with nulls for the padding cells.
function monthGrid(month: string): (string | null)[] {
  const [y, m] = month.split("-").map(Number);
  const first = new Date(Date.UTC(y, m - 1, 1));
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const pad = (first.getUTCDay() + 6) % 7;
  const cells: (string | null)[] = Array(pad).fill(null);
  for (let d = 1; d <= days; d++) cells.push(`${month}-${String(d).padStart(2, "0")}`);
  while (cells.length % 7) cells.push(null);
  return cells;
}

const addMonths = (month: string, n: number) => {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + n, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
};

export function BookingDialog({ mentor, offering: shownOffering, initialStartsAt, onClose }: BookingDialogProps) {
  const titleId = useId();
  const router = useRouter();
  const { status, user, onboarded } = useAuth();
  const [step, setStepState] = useState<"pick" | "confirm" | "done">("pick");
  // Back to the time picker slides in from the left; everything else from the right (same as the auth steps).
  const [direction, setDirection] = useState<"forward" | "back">("forward");
  const setStep = (next: "pick" | "confirm" | "done") => {
    setDirection(next === "pick" ? "back" : "forward");
    setStepState(next);
  };
  const [slots, setSlots] = useState<string[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [day, setDay] = useState<string | null>(null);
  const [month, setMonth] = useState<string | null>(null);
  // The chosen time, or a course's chosen times (sorted).
  const [picked, setPicked] = useState<string[]>([]);
  const startsAt = picked[0] ?? null;
  const setStartsAt = (slot: string | null) => setPicked(slot ? [slot] : []);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [booked, setBooked] = useState<{ meetingUrl: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const resumed = useRef(false);
  // The offering as it is now. The profile behind is cached for a few minutes, so its price can be out of date;
  // checkout charges the database's price, and this keeps what the dialog shows (and the free / paid route it takes)
  // the same. Read together with the open times, so nothing can be booked before it's known.
  const [live, setLive] = useState<MentorOffering | null>(null);
  const [gone, setGone] = useState(false);
  const offering = live ?? shownOffering;
  const priceChanged = !!live && live.price !== shownOffering.price;
  // A group (the mentor set the dates): no picking; joining books every upcoming date.
  const isGroup = shownOffering.scheduleMode === "fixed";
  const [groupDates, setGroupDates] = useState<GroupDate[] | null>(null);
  const need = isGroup ? Math.max(1, picked.length) : Math.max(1, offering.sessionCount ?? 1);
  const isCourse = !isGroup && need > 1;
  const multi = isCourse || isGroup;
  const groupClash = isGroup && (groupDates ?? []).some((d) => picked.includes(d.startsAt) && d.myClash);
  const groupJoined = isGroup && (groupDates ?? []).some((d) => d.joined);

  const load = useCallback(async () => {
    setLoadError(false);
    try {
      setSlots(await bookingService.openSlots(offering.id));
    } catch {
      setLoadError(true);
      setSlots([]);
    }
  }, [offering.id]);

  useEffect(() => {
    let current = true;
    // A failed read keeps the profile's copy (checkout still charges the real price).
    const fresh = bookingService.offering(shownOffering.id).catch(() => undefined);
    if (isGroup) {
      Promise.all([fresh, bookingService.groupDates(shownOffering.id)])
        .then(([latest, dates]) => {
          if (!current) return;
          const upcoming = dates.filter((d) => d.status === "scheduled" && Date.parse(d.startsAt) > Date.now()).map((d) => d.startsAt);
          if (latest === null) setGone(true);
          else if (latest) {
            // The price covers the upcoming dates (the price a session × how many are left), as checkout charges.
            const perSession = Math.round((latest.price / Math.max(1, latest.sessionCount)) * 100) / 100;
            setLive({ ...shownOffering, ...latest, price: Math.round(perSession * upcoming.length * 100) / 100 });
          }
          setGroupDates(dates);
          setSlots([]);
          setPicked(upcoming);
          if (upcoming.length) setStep("confirm");
        })
        .catch(() => {
          if (!current) return;
          setLoadError(true);
          setGroupDates([]);
          setSlots([]);
        });
      return () => {
        current = false;
      };
    }
    Promise.all([fresh, bookingService.openSlots(shownOffering.id)])
      .then(([latest, list]) => {
        if (!current) return;
        if (latest === null) setGone(true);
        else if (latest) {
          setLive({ ...shownOffering, ...latest });
          // Out of date: refresh the profile behind the dialog too.
          if (latest.price !== shownOffering.price || latest.durationMinutes !== shownOffering.durationMinutes) router.refresh();
        }
        setSlots(list);
      })
      .catch(() => {
        if (!current) return;
        setLoadError(true);
        setSlots([]);
      });
    return () => {
      current = false;
    };
    // Once per opening: `shownOffering` is the profile's copy at that moment.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shownOffering.id]);

  const byDay = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const slot of slots ?? []) {
      const key = istDayKey(slot);
      map.set(key, [...(map.get(key) ?? []), slot]);
    }
    return map;
  }, [slots]);
  const firstMonth = monthKey(istDayKey(new Date()));
  const lastMonth = slots?.length ? monthKey(istDayKey(slots[slots.length - 1])) : firstMonth;
  const shownMonth = month ?? (slots?.length ? monthKey(istDayKey(slots[0])) : firstMonth);

  // Back from signup/onboarding: jump to the chosen time if it's still open.
  useEffect(() => {
    if (resumed.current || !slots || !initialStartsAt || isGroup) return;
    resumed.current = true;
    const wanted = initialStartsAt.split(",").filter(Boolean);
    const matches = wanted.map((time) => slots.find((slot) => Date.parse(slot) === Date.parse(time))).filter((slot): slot is string => !!slot);
    queueMicrotask(() => {
      if (!matches.length || matches.length !== wanted.length || matches.length !== need) return setError(isCourse ? copy.errors.courseTaken : copy.errors.taken);
      setDay(istDayKey(matches[0]));
      setMonth(monthKey(istDayKey(matches[0])));
      setPicked([...matches].sort());
      setStep("confirm");
    });
  }, [slots, initialStartsAt, need, isCourse, isGroup]);

  // Where signup / onboarding send people back to: this profile, reopening this dialog at this time.
  const here = isGroup ? "/invites" : picked.length ? `/mentors/${mentor.slug}?book=${offering.id}&at=${encodeURIComponent(picked.join(","))}` : `/mentors/${mentor.slug}`;
  const goTo = (path: string) => {
    onClose();
    router.push(`${path}?redirect=${encodeURIComponent(here)}`);
  };

  // Paid offerings: the member's discount, and a free session when their plan has one left for it.
  const plan = useMyPlan();
  const paid = offering.price > 0;
  const memberPercent = plan?.active ? plan.sessionDiscount : 0;
  const payable = discounted(offering.price, memberPercent);
  const freeLeft = paid && offering.plusEligible && plan?.active ? plan.freeLeft : 0;
  const [payWith, setPayWith] = useState<"free" | "pay" | null>(null);
  const useFree = freeLeft > 0 && payWith !== "pay";

  const pay = async () => {
    if (!startsAt) return;
    setSubmitting(true);
    setError("");
    try {
      await startCheckout(
        isGroup
          ? { kind: "group", offeringId: offering.id, notes }
          : isCourse
            ? { kind: "course", offeringId: offering.id, slots: picked, notes }
            : { kind: "session", offeringId: offering.id, startsAt, notes },
      );
      // Cashfree takes over the page; the status page confirms the booking.
    } catch (caught) {
      setSubmitting(false);
      if (caught instanceof CheckoutError && caught.code === "23P01" && isGroup) {
        setError(copy.errors.groupClash);
      } else if (caught instanceof CheckoutError && caught.code === "23P01") {
        setError(isCourse ? copy.errors.courseTaken : copy.errors.taken);
        setStartsAt(null);
        setStep("pick");
        void load();
      } else {
        setError(caught instanceof Error && caught.message ? caught.message : copy.errors.generic);
      }
    }
  };

  const confirm = async () => {
    if (!startsAt) return;
    if (paid && !useFree) return pay();
    setSubmitting(true);
    setError("");
    if (isGroup) {
      try {
        const result = await bookingService.joinGroup({ offeringId: offering.id, notes });
        void bookingService.sendCourseEmail(result.sessionIds[0]);
        setBooked({ meetingUrl: result.meetingUrl });
        setStep("done");
      } catch (caught) {
        setError(caught instanceof SlotTakenError ? copy.errors.groupClash : caught instanceof Error && caught.message ? caught.message : copy.errors.generic);
      } finally {
        setSubmitting(false);
      }
      return;
    }
    if (isCourse) {
      try {
        const result = await bookingService.bookCourse({ offeringId: offering.id, slots: picked, notes });
        void bookingService.sendCourseEmail(result.sessionIds[0]);
        setBooked({ meetingUrl: result.meetingUrl });
        setStep("done");
      } catch (caught) {
        if (caught instanceof SlotTakenError) {
          setError(copy.errors.courseTaken);
          setPicked([]);
          setStep("pick");
          void load();
        } else {
          setError(caught instanceof Error && caught.message ? caught.message : copy.errors.generic);
        }
      } finally {
        setSubmitting(false);
      }
      return;
    }
    try {
      const result = paid
        ? await bookingService.bookFree({ offeringId: offering.id, startsAt, notes })
        : await bookingService.book({ offeringId: offering.id, startsAt, notes });
      void bookingService.sendEmails(result.sessionId);
      setBooked({ meetingUrl: result.meetingUrl });
      setStep("done");
    } catch (caught) {
      if (caught instanceof SlotTakenError) {
        setError(copy.errors.taken);
        setStartsAt(null);
        setStep("pick");
        void load();
      } else {
        setError(caught instanceof Error && caught.message ? caught.message : copy.errors.generic);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const summary = startsAt && (
    <dl className="grid grid-cols-1 gap-4 border border-line bg-surface p-5 text-left sm:grid-cols-2">
      <div className="sm:col-span-2">
        <dt className="text-sm text-ink-soft">{offering.title}</dt>
        <dd className="mt-1 text-base text-ink">with {mentor.fullName}</dd>
      </div>
      {multi ? (
        <ol className="grid gap-2 sm:col-span-2">
          {picked.map((slot, index) => {
            const clash = isGroup && groupDates?.some((d) => d.startsAt === slot && d.myClash);
            return (
              <li key={slot} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 border-t border-line pt-2 first:border-t-0 first:pt-0">
                <span className="text-sm text-ink-soft">{copy.confirm.session(index + 1, need)}</span>
                <span className="text-base text-ink">
                  {formatEventDay(slot)} · {formatClock(slot)} IST
                </span>
                {clash && <span className="w-full text-right text-sm text-brand-dark">{copy.confirm.groupClashMark}</span>}
              </li>
            );
          })}
          <li className="text-sm text-ink-soft">
            {copy.pick.sessionsLength(need, offering.durationMinutes)}
            {paid ? "" : ` · ${formatPrice(offering.price)}`}
          </li>
        </ol>
      ) : (
        <>
          <div>
            <dt className="text-sm text-ink-soft">Date</dt>
            <dd className="mt-1 text-base text-ink">{formatEventDay(startsAt)}</dd>
          </div>
          <div>
            <dt className="text-sm text-ink-soft">Time</dt>
            <dd className="mt-1 text-base text-ink">
              {formatClock(startsAt)} IST · {offering.durationMinutes} min{paid ? "" : ` · ${formatPrice(offering.price)}`}
            </dd>
          </div>
        </>
      )}
      {paid && (
        <div className="border-t border-line pt-4 sm:col-span-2">
          {useFree ? (
            <p className="flex items-baseline justify-between gap-4 text-base text-ink">
              <span>{copy.confirm.freeNote(plan!.planName)}</span>
              <span className="text-ink-soft line-through">{formatPrice(offering.price)}</span>
            </p>
          ) : (
            <dl className="grid gap-1.5 text-sm">
              <div className="flex justify-between gap-4 text-ink-soft">
                <dt>{isGroup ? copy.confirm.groupPrice(need) : isCourse ? copy.confirm.coursePrice(need) : copy.confirm.price}</dt>
                <dd className={memberPercent ? "line-through" : ""}>{formatPrice(offering.price)}</dd>
              </div>
              {memberPercent > 0 && (
                <div className="flex justify-between gap-4 text-ink-soft">
                  <dt>{copy.confirm.memberPrice(plan!.planName, memberPercent)}</dt>
                  <dd>−{formatPrice(offering.price - payable)}</dd>
                </div>
              )}
              <div className="flex justify-between gap-4 text-base font-medium text-ink">
                <dt>{copy.confirm.total}</dt>
                <dd>{formatPrice(payable)}</dd>
              </div>
            </dl>
          )}
        </div>
      )}
    </dl>
  );

  const priceNote = priceChanged && step !== "done" && (
    <p role="status" className="border border-line bg-[#fff0ea] px-4 py-3 text-left text-sm text-brand-dark">
      {copy.live.priceChanged(formatPrice(offering.price))}
    </p>
  );

  const content = (() => {
    if (gone) {
      return (
        <div className="text-center">
          <h2 id={titleId} className="text-[1.75rem] leading-tight font-medium text-ink md:text-[2rem]">
            {copy.live.gone.title}
          </h2>
          <p className="mx-auto mt-3 max-w-[26rem] text-base leading-snug text-ink">{copy.live.gone.body}</p>
          <div className="mx-auto mt-8 max-w-[20.625rem]">
            <SubmitButton
              type="button"
              loading={false}
              loadingLabel=""
              onClick={() => {
                onClose();
                router.refresh();
              }}
            >
              {copy.live.gone.close}
            </SubmitButton>
          </div>
        </div>
      );
    }

    if (step === "done" && startsAt && booked) {
      return (
        <div className="text-center">
          <span className="mx-auto mb-6 flex size-14 items-center justify-center bg-brand text-white" aria-hidden>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-7">
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
          </span>
          <h2 id={titleId} className="text-[1.75rem] leading-tight font-medium text-ink md:text-[2rem]">
            {isGroup ? copy.done.groupTitle : isCourse ? copy.done.courseTitle : copy.done.title}
          </h2>
          <p className="mx-auto mt-3 max-w-[26rem] text-base leading-snug text-ink">
            {isGroup ? copy.done.groupSubtitle(mentor.fullName) : isCourse ? copy.done.courseSubtitle(mentor.fullName) : copy.done.subtitle(mentor.fullName)}
          </p>
          <div className="mt-8 space-y-4 text-left">
            {summary}
            <div className="border border-line p-5">
              <p className="text-sm text-ink-soft">{multi ? copy.done.courseJoin : copy.done.join}</p>
              <p className="mt-1 text-base break-all text-ink">
                <a href={booked.meetingUrl} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:underline">
                  {booked.meetingUrl}
                </a>
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => {
                    void navigator.clipboard?.writeText(booked.meetingUrl).then(() => setCopied(true));
                  }}
                  className="inline-flex h-[2.3125rem] items-center border border-ink px-4 text-sm text-ink transition-colors hover:bg-ink hover:text-white"
                >
                  {copied ? copy.done.copied : copy.done.copy}
                </button>
                {!multi && (
                <a
                  href={googleCalendarUrl(`${offering.title} with ${mentor.fullName}`, startsAt, offering.durationMinutes, booked.meetingUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-[2.3125rem] items-center border border-[#dadada] px-4 text-sm text-ink transition-colors hover:border-ink"
                >
                  {copy.done.calendar}{" "}
                  <span aria-hidden className="ml-1.5">
                    ↗
                  </span>
                </a>
                )}
              </div>
            </div>
          </div>
          <div className="mx-auto mt-8 max-w-[20.625rem]">
            <SubmitButton type="button" loading={false} loadingLabel="" onClick={onClose}>
              {copy.done.close}
            </SubmitButton>
            <Link href="/sessions" prefetch={prefetchFor("/sessions")} className="mt-4 block text-center text-sm text-ink underline-offset-4 hover:underline">
              {copy.done.sessions} <span aria-hidden>→</span>
            </Link>
          </div>
        </div>
      );
    }

    if (step === "confirm" && startsAt) {
      return (
        <div className="text-center">
          <h2 id={titleId} className="text-[1.75rem] leading-tight font-medium text-ink md:text-[2rem]">
            {isGroup ? copy.confirm.groupTitle : isCourse ? copy.confirm.courseTitle : copy.confirm.title}
          </h2>
          {isGroup && <p className="mx-auto mt-3 max-w-[26rem] text-base leading-snug text-ink">{copy.confirm.groupIntro(mentor.fullName, need)}</p>}
          <div className="mt-8 space-y-4 text-left">
            {priceNote}
            {groupClash && (
              <p role="status" className="border border-line bg-[#fff0ea] px-4 py-3 text-sm text-brand-dark">
                {copy.confirm.groupClash}
              </p>
            )}
            {summary}
            <ul className="space-y-1.5 text-sm text-ink-soft">
              {copy.rules.map((line) => (
                <li key={line} className="flex gap-2.5">
                  <span className="mt-2 size-1 shrink-0 bg-ink-soft" aria-hidden />
                  {line}
                </li>
              ))}
            </ul>
            {status === "signed-in" && onboarded && freeLeft > 0 && (
              <fieldset>
                <legend className="text-sm font-medium text-ink">{copy.confirm.howToPay}</legend>
                <div className="mt-2 grid gap-2 sm:grid-cols-2" role="radiogroup">
                  {(["free", "pay"] as const).map((option) => {
                    const selected = option === "free" ? useFree : !useFree;
                    return (
                      <button
                        key={option}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => setPayWith(option)}
                        className={`h-[2.3125rem] border px-3 text-sm transition-colors ${selected ? "border-ink bg-ink text-white" : "border-[#dadada] text-ink hover:border-ink"}`}
                      >
                        {option === "free" ? copy.confirm.useFree(freeLeft) : copy.confirm.payInstead(formatPrice(payable))}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            )}
            {status === "signed-in" && onboarded && user?.role === "mentee" && (
              <TextAreaField
                id={`${titleId}-notes`}
                label={copy.confirm.notesLabel}
                placeholder={copy.confirm.notesPlaceholder}
                maxLength={NOTES_MAX}
                rows={3}
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
              />
            )}
          </div>
          <div className="mx-auto mt-6 flex max-w-[20.625rem] flex-col gap-3">
            <FormAlert>{error}</FormAlert>
            {status === "signed-out" ? (
              <>
                <p className="text-sm text-ink-soft">{copy.confirm.signIn}</p>
                <SubmitButton type="button" loading={false} loadingLabel="" onClick={() => goTo("/signup")}>
                  {copy.confirm.signInCta}
                </SubmitButton>
              </>
            ) : status === "loading" ? (
              <p className="flex h-[2.3125rem] items-center justify-center bg-brand text-white opacity-70" aria-busy>
                <Spinner />
              </p>
            ) : user?.role !== "mentee" ? (
              <p className="text-sm text-ink-soft">{copy.confirm.mentorAccount}</p>
            ) : !onboarded ? (
              <>
                <p className="text-sm text-ink-soft">{copy.confirm.finishProfile}</p>
                <SubmitButton type="button" loading={false} loadingLabel="" onClick={() => goTo("/onboarding")}>
                  {copy.confirm.finishProfileCta}
                </SubmitButton>
              </>
            ) : (
              <>
                <SubmitButton
                  type="button"
                  loading={submitting}
                  loadingLabel={paid && !useFree ? copy.confirm.paying : copy.confirm.submitting}
                  disabled={groupClash}
                  onClick={() => void confirm()}
                >
                  {isGroup
                    ? paid
                      ? copy.confirm.groupPay(formatPrice(payable))
                      : copy.confirm.groupSubmit
                    : !paid
                      ? copy.confirm.submit
                      : useFree
                        ? copy.confirm.bookFree
                        : copy.confirm.pay(formatPrice(payable))}
                </SubmitButton>
                {paid && !useFree && (
                  <p className="text-xs leading-snug text-ink-soft">
                    {isGroup ? copy.confirm.groupPayNote : copy.confirm.payNote} <PolicyNote />
                  </p>
                )}
              </>
            )}
            {!isGroup && (
              <button
                type="button"
                onClick={() => {
                  setError("");
                  setStep("pick");
                }}
                className="text-sm text-ink underline-offset-4 hover:underline focus-visible:underline"
              >
                {isCourse ? copy.confirm.courseBack : copy.confirm.back}
              </button>
            )}
          </div>
        </div>
      );
    }

    if (isGroup) {
      // Still loading, couldn't load, already joined, or no dates left (otherwise it went straight to confirm).
      const message = !groupDates ? copy.confirm.groupLoading : loadError ? copy.errors.generic : groupJoined ? copy.confirm.groupJoined : copy.confirm.groupNone;
      return (
        <div className="text-center">
          <h2 id={titleId} className="text-[1.75rem] leading-tight font-medium text-ink md:text-[2rem]">
            {copy.confirm.groupTitle}
          </h2>
          <p className="mx-auto mt-3 flex max-w-[26rem] items-center justify-center gap-2 text-base leading-snug text-ink" role="status">
            {!groupDates && <Spinner />}
            {message}
          </p>
        </div>
      );
    }

    const times = day ? (byDay.get(day) ?? []) : [];
    return (
      <div>
        <div className="text-center">
          <h2 id={titleId} className="text-[1.75rem] leading-tight font-medium text-ink md:text-[2rem]">
            {isCourse ? copy.pick.courseTitle(need) : copy.pick.title}
          </h2>
          <p className="mx-auto mt-3 max-w-[28rem] text-base leading-snug text-ink">
            {isCourse ? copy.pick.courseSubtitle(mentor.fullName, need) : copy.pick.subtitle(mentor.fullName)}{" "}
            <span className="text-ink-soft">
              {offering.title} · {isCourse ? copy.pick.sessionsLength(need, offering.durationMinutes) : `${offering.durationMinutes} min`} · {formatPrice(offering.price)}
            </span>
          </p>
          {isCourse && <p className="mx-auto mt-2 max-w-[28rem] text-sm text-ink-soft">{copy.pick.courseHint}</p>}
        </div>
        <div className="mt-6 space-y-3">
          {priceNote}
          <FormAlert>{error}</FormAlert>
        </div>

        {slots === null ? (
          <p className="mt-10 flex items-center justify-center gap-2.5 text-sm text-ink-soft">
            <Spinner />
            {copy.pick.loading}
          </p>
        ) : loadError ? (
          <div className="mt-10 text-center">
            <p className="text-sm text-ink-soft">{copy.pick.error}</p>
            <button type="button" onClick={() => void load()} className="mt-3 text-sm text-ink underline underline-offset-4">
              {copy.pick.retry}
            </button>
          </div>
        ) : slots.length === 0 ? (
          <p className="mt-10 text-center text-sm text-ink-soft">{copy.pick.empty}</p>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-8 md:grid-cols-[minmax(0,1fr)_13rem] md:gap-10 [@media(max-height:1000px)]:mt-4 [@media(max-height:1000px)]:gap-6">
            <div>
              <div className="flex items-center justify-between">
                <p className="text-base font-medium text-ink">{monthLabel(shownMonth)}</p>
                <div className="flex gap-1">
                  {[
                    { label: copy.pick.previousMonth, delta: -1, disabled: shownMonth <= firstMonth, path: "M15 6l-6 6 6 6" },
                    { label: copy.pick.nextMonth, delta: 1, disabled: shownMonth >= lastMonth, path: "M9 6l6 6-6 6" },
                  ].map((arrow) => (
                    <button
                      key={arrow.label}
                      type="button"
                      aria-label={arrow.label}
                      disabled={arrow.disabled}
                      onClick={() => setMonth(addMonths(shownMonth, arrow.delta))}
                      className="flex size-9 items-center justify-center border border-[#dadada] text-ink transition-colors hover:border-ink disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-[#dadada]"
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-4" aria-hidden>
                        <path d={arrow.path} />
                      </svg>
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-4 grid grid-cols-7 gap-1 text-center" role="grid" aria-label={monthLabel(shownMonth)}>
                {copy.pick.weekdays.map((weekday) => (
                  <span key={weekday} className="py-1.5 text-xs text-ink-soft" aria-hidden>
                    {weekday}
                  </span>
                ))}
                {monthGrid(shownMonth).map((key, index) => {
                  if (!key) return <span key={`pad-${index}`} />;
                  const open = byDay.has(key);
                  const selected = key === day;
                  const hasPick = isCourse && picked.some((slot) => istDayKey(slot) === key);
                  return (
                    <button
                      key={key}
                      type="button"
                      disabled={!open}
                      aria-pressed={selected}
                      aria-label={`${formatEventDay(`${key}T12:00:00+05:30`)}${open ? "" : " (no open times)"}`}
                      onClick={() => {
                        setDay(key);
                        if (!isCourse) setStartsAt(null);
                        setError("");
                      }}
                      className={`relative flex h-10 items-center justify-center text-sm transition-colors ${
                        selected
                          ? "bg-ink font-medium text-white"
                          : open
                            ? "border border-ink/25 font-medium text-ink hover:border-ink"
                            : "cursor-default text-ink/30"
                      }`}
                    >
                      {Number(key.slice(8))}
                      {hasPick && <span className={`absolute bottom-1 size-1 ${selected ? "bg-white" : "bg-brand"}`} aria-hidden />}
                    </button>
                  );
                })}
              </div>
              <p className="mt-4 text-xs text-ink-soft">{copy.pick.timezone}</p>
            </div>

            {/* The times sit in their own scrolling box: as tall as the calendar beside it (md+), about four rows on
                phones, so a day with many open times never stretches the dialog. */}
            <div className="md:relative">
              {day ? (
                <div className="flex flex-col md:absolute md:inset-0">
                  <p className="shrink-0 text-sm text-ink-soft">{copy.pick.times(formatEventDay(`${day}T12:00:00+05:30`))}</p>
                  <div
                    data-lenis-prevent
                    className="mt-3 grid max-h-[12.75rem] min-h-0 grid-cols-2 content-start gap-2 overflow-y-auto overscroll-contain border border-line p-2 md:max-h-none md:flex-1 md:grid-cols-1"
                  >
                    {times.map((slot) => {
                      const chosen = picked.includes(slot);
                      // A course can't have two sessions that overlap, or more times than sessions.
                      const blocked =
                        isCourse &&
                        !chosen &&
                        (picked.length >= need || picked.some((other) => Math.abs(Date.parse(other) - Date.parse(slot)) < offering.durationMinutes * 60_000));
                      return (
                        <button
                          key={slot}
                          type="button"
                          aria-pressed={chosen}
                          disabled={blocked}
                          onClick={() => {
                            setError("");
                            if (!isCourse) return setStartsAt(slot);
                            setPicked((current) => (current.includes(slot) ? current.filter((s) => s !== slot) : [...current, slot].sort()));
                          }}
                          className={`h-[2.3125rem] border text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-35 ${chosen ? "border-ink bg-ink text-white" : "border-[#dadada] text-ink hover:border-ink disabled:hover:border-[#dadada]"}`}
                        >
                          {formatClock(slot)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <p className="text-sm text-ink-soft md:pt-12">{copy.pick.chooseDay}</p>
              )}
            </div>
          </div>
        )}

        {isCourse && slots && slots.length > 0 && (
          <div className="mt-6 border-t border-line pt-4">
            <p className="text-sm font-medium text-ink" aria-live="polite">
              {copy.pick.picked(picked.length, need)}
            </p>
            {picked.length ? (
              <ul className="mt-3 flex flex-wrap gap-2">
                {picked.map((slot, index) => {
                  const label = `${copy.confirm.session(index + 1, need)}: ${formatEventDay(slot)}, ${formatClock(slot)}`;
                  return (
                    <li key={slot} className="inline-flex h-[2.3125rem] items-center gap-2 border border-ink/25 pr-1 pl-3 text-sm text-ink">
                      <span>
                        {formatEventDay(slot)} · {formatClock(slot)}
                      </span>
                      <button
                        type="button"
                        aria-label={copy.pick.remove(label)}
                        onClick={() => setPicked((current) => current.filter((s) => s !== slot))}
                        className="flex size-7 items-center justify-center text-ink-soft transition-colors hover:text-ink"
                      >
                        <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-3" aria-hidden>
                          <path d="M3 3l6 6M9 3l-6 6" />
                        </svg>
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-1 text-sm text-ink-soft">{copy.pick.pickedNone}</p>
            )}
          </div>
        )}

        <StickyActions className="mt-6 [@media(max-height:1000px)]:mt-4">
          <div className="mx-auto max-w-[20.625rem]">
            <SubmitButton type="button" loading={false} loadingLabel="" disabled={picked.length !== need} onClick={() => setStep("confirm")}>
              {copy.pick.next}
            </SubmitButton>
          </div>
        </StickyActions>
      </div>
    );
  })();

  return (
    <SiteDialog
      titleId={titleId}
      closeLabel={copy.close}
      onClose={onClose}
      stepKey={step}
      widthClass={step === "pick" ? "max-w-[46rem]" : "max-w-[34.4375rem]"}
    >
      <div key={step} className={stepEnterClass(direction)}>
        {content}
      </div>
    </SiteDialog>
  );
}
