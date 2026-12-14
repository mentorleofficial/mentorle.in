"use client";

import { eventDetailCopy } from "@/data/event-details";
import type { EventDetail } from "@/data/event-details";
import { formatDateParts, formatEventTimeRange } from "@/lib/dates";
import { currentDayIndex, dayState, linkForDay, useEventLinks, useNow } from "@/lib/events/links";

const { schedule } = eventDetailCopy;
const heading = "text-[1.75rem] leading-tight font-medium text-ink md:text-[2rem]";
const chip = "inline-flex h-6 items-center px-2 text-xs";

// The day-by-day schedule of a multi-day event, first in the main column so it's clear that registering means
// joining every day. Rows follow the "What You'll Learn" panel (surface, #cbcbcb hairlines) with the session
// card's date block. Once the client knows the time, the current day is marked (Happening now / Today / Up next)
// and past days are dimmed; registered attendees get each day's Join link (nobody else can read them).
export function EventSchedule({ event }: { event: EventDetail }) {
  const now = useNow();
  const links = useEventLinks(event.id);
  const current = now !== null && event.status !== "cancelled" ? currentDayIndex(event.days, now) : null;

  return (
    <section id="schedule" aria-labelledby="schedule-title" data-animate="fade-up" className="scroll-mt-28">
      <h2 id="schedule-title" className={heading}>
        {schedule.title}
      </h2>
      <p className="mt-5 text-base leading-[1.8125] text-ink">{schedule.intro(event.days.length)}</p>
      <ol className="mt-6 bg-surface px-5 md:px-6">
        {event.days.map((day, index) => {
          const parts = formatDateParts(day.startsAt);
          const state = now === null ? null : dayState(day, now);
          const done = state === "done";
          const link = done ? null : linkForDay(links, day);
          const label = state === "live" ? schedule.live : index === current ? (state === "today" ? schedule.today : schedule.next) : done ? schedule.done : null;
          return (
            <li
              key={day.id}
              className={`grid grid-cols-[3.75rem_minmax(0,1fr)] items-center gap-x-4 border-[#cbcbcb] py-5 not-last:border-b sm:grid-cols-[4.25rem_minmax(0,1fr)_auto] md:gap-x-5 ${done ? "text-ink-soft" : "text-ink"}`}
            >
              <p className="flex flex-col items-center border-r border-[#cbcbcb] pr-4 text-center md:pr-5" aria-hidden>
                <span className="text-xs tracking-[0.04em] uppercase text-ink-soft">{parts.weekday}</span>
                <span className="mt-0.5 text-[1.75rem] leading-none font-medium">{parts.day}</span>
                <span className="mt-1 text-[0.8125rem] text-ink-soft">{parts.month}</span>
              </p>
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-2">
                  <span className="text-xs tracking-[0.04em] text-brand uppercase">{schedule.day(index + 1)}</span>
                  {label && <span className={`${chip} ${state === "live" || state === "today" ? "bg-[#fff0ea] text-brand" : "bg-white text-ink-soft"}`}>{label}</span>}
                </p>
                {day.title && <p className="mt-1.5 text-base leading-snug font-medium">{day.title}</p>}
                <p className="mt-1 text-sm text-ink-soft">
                  <span className="sr-only">{`${parts.weekday} ${parts.day} ${parts.month}, `}</span>
                  {formatEventTimeRange(day.startsAt, day.endsAt)}
                </p>
              </div>
              {link && (
                <a
                  href={link}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={schedule.joinLabel(index + 1)}
                  className={`col-start-2 mt-3 inline-flex h-[2.3125rem] w-fit items-center gap-1.5 border px-[1.125rem] text-sm transition-colors sm:col-start-3 sm:mt-0 ${
                    state === "live" ? "border-brand bg-brand text-white hover:bg-brand-dark" : "border-[#dadada] bg-white text-ink hover:border-ink"
                  }`}
                >
                  {schedule.join}
                  <span aria-hidden>↗</span>
                </a>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
