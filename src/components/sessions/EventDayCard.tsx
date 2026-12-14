"use client";

import Link from "next/link";
import { buttonClasses } from "@/components/ui/ButtonLink";
import { sessionsCopy as copy } from "@/data/sessions";
import { googleCalendarUrl } from "@/lib/calendar";
import { formatDateParts, formatEventDateTime, formatEventTimeRange } from "@/lib/dates";
import type { MyEventDay } from "@/lib/events/myEvents";
import { prefetchFor } from "@/lib/routes";

const secondaryButton =
  "inline-flex h-[2.3125rem] items-center border border-[#dadada] bg-white px-4 text-sm text-ink transition-colors hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

// A day of an event the mentee registered for, in the session card's layout: the IST date block, an "Event ·
// Day 2 of 3" chip, the event title with that day's title and time, then Join (that day's own link), Add to
// Google Calendar and View event. Upcoming list only.
export function EventDayCard({ day, highlight, now }: { day: MyEventDay; highlight: boolean; now: number }) {
  const date = formatDateParts(day.startsAt);
  const href = `/events/${day.slug}`;
  const live = Date.parse(day.startsAt) - 15 * 60_000 <= now;
  const label = live ? copy.now : highlight ? copy.next : null;
  const minutes = Math.max(15, Math.round((Date.parse(day.endsAt) - Date.parse(day.startsAt)) / 60_000));
  const multi = day.dayCount > 1;
  const calendarTitle = multi ? `${day.eventTitle} (${copy.event.day(day.dayNumber, day.dayCount)})` : day.eventTitle;

  return (
    <article
      aria-label={`${day.eventTitle}${multi ? `, ${copy.event.day(day.dayNumber, day.dayCount)}` : ""}, ${formatEventDateTime(day.startsAt)}`}
      className={`grid gap-5 border bg-white p-5 md:grid-cols-[5.5rem_minmax(0,1fr)] md:gap-7 md:p-7 lg:grid-cols-[5.5rem_minmax(0,1fr)_auto] ${highlight ? "border-ink" : "border-[#cbcbcb]"}`}
    >
      <div className="flex items-baseline gap-2 text-ink md:flex-col md:items-start md:gap-0 md:border-r md:border-line md:pr-6">
        <span className="text-xs tracking-[0.06em] text-muted uppercase">{date.weekday}</span>
        <span className="text-[2rem] leading-none font-medium tabular-nums md:mt-1.5 md:text-[2.5rem]">{date.day}</span>
        <span className="text-sm md:mt-1">
          {date.month} {date.year}
        </span>
      </div>

      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2.5">
          {label && <span className="text-xs tracking-[0.06em] text-brand uppercase">{label}</span>}
          <span className="inline-flex h-7 items-center bg-[#fff0ea] px-3 text-xs text-brand">
            {copy.event.chip}
            {multi && ` · ${copy.event.day(day.dayNumber, day.dayCount)}`}
          </span>
        </div>
        <h3 className="mt-3 text-xl leading-snug font-medium text-ink lg:text-2xl">
          <Link href={href} prefetch={prefetchFor(href)} className="underline-offset-4 hover:underline">
            {day.eventTitle}
          </Link>
        </h3>
        <p className="mt-3 text-sm text-ink-soft">
          {day.dayTitle && <span className="text-ink">{day.dayTitle} · </span>}
          {formatEventTimeRange(day.startsAt, day.endsAt)}
        </p>
        {!day.link && <p className="mt-2 text-sm text-ink-soft">{copy.event.noLink}</p>}
      </div>

      <div className="flex flex-wrap gap-2.5 md:col-start-2 lg:col-start-3 lg:w-[13.5rem] lg:flex-col lg:self-center">
        {day.link && (
          <a href={day.link} target="_blank" rel="noopener noreferrer" className={buttonClasses("brand", "lg:w-full")}>
            {copy.join} <span aria-hidden className="ml-1.5">↗</span>
          </a>
        )}
        <a
          href={googleCalendarUrl(calendarTitle, day.startsAt, minutes, day.link ?? `${window.location.origin}${href}`)}
          target="_blank"
          rel="noopener noreferrer"
          className={`${secondaryButton} lg:w-full lg:justify-center`}
        >
          {copy.calendar}
        </a>
        <Link href={href} prefetch={prefetchFor(href)} className={`${secondaryButton} lg:w-full lg:justify-center`}>
          {copy.event.view}
        </Link>
      </div>
    </article>
  );
}
