"use client";

import Image from "next/image";
import type { GatheringEvent } from "@/data/home";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { CenteredCarousel } from "@/components/ui/CenteredCarousel";
import { MaskIcon } from "@/components/ui/MaskIcon";
import { ProgressiveBlur } from "@/components/ui/ProgressiveBlur";
import { canOptimizeImage } from "@/lib/images";

export function GatheringsCarousel({ events }: { events: GatheringEvent[] }) {
  // Cards with a date and buttons need more room on phones than the homepage's title-only cards.
  const tall = events.some((event) => event.cta);
  return (
    <CenteredCarousel
      items={events}
      label="Upcoming events"
      slideTitle={(event) => event.title}
      trackClassName={`sm:h-[26.25rem] lg:h-[33.25rem] ${tall ? "h-[26rem]" : "h-[18.75rem]"}`}
      slideClassName={(isActive) =>
        isActive
          ? `${tall ? "h-[26rem]" : "h-[18.75rem]"} sm:h-[26.25rem] lg:h-[33.25rem]`
          : `${tall ? "h-[23.5rem]" : "h-[16.25rem]"} sm:h-[23.75rem] lg:h-[30.375rem]`
      }
      renderSlide={(event, { isActive }) => (
        <>
          <Image
            src={event.src}
            alt={event.alt}
            fill
            // Banners on the platform's storage are resized; links to other hosts load as they are.
            unoptimized={!canOptimizeImage(event.src)}
            sizes="(min-width: 1024px) 57rem, 82vw"
            className={`object-cover transition-transform duration-[1200ms] ease-out ${isActive ? "scale-100" : "scale-110"}`}
          />
          <ProgressiveBlur active={isActive} className={event.cta ? "h-[75%] sm:h-[62%]" : "h-[48%]"} />
          {event.tag && (
          <span
            aria-hidden={!isActive}
            className={`absolute top-6 left-6 bg-neutral-500/70 px-3 py-1.5 text-[0.9375rem] text-white backdrop-blur-md transition-opacity duration-500 md:top-8 md:left-8 ${
              isActive ? "opacity-100 delay-300" : "opacity-0"
            }`}
          >
            {event.tag}
          </span>
          )}
          <div
            aria-hidden={!isActive}
            className={`absolute inset-x-0 bottom-0 px-6 pb-6 text-white transition-[opacity,translate] duration-500 sm:flex sm:items-end sm:justify-between sm:gap-8 md:px-8 md:pb-8 ${
              isActive ? "translate-y-0 opacity-100 delay-300" : "translate-y-3 opacity-0"
            }`}
          >
            <div className="min-w-0">
              <h3 className="text-xl font-medium md:text-2xl">{event.title}</h3>
              {event.date && <p className="mt-1.5 text-sm text-white/95 md:text-base">{event.date}</p>}
              <p
                className={`text-sm leading-snug text-white/90 md:text-base ${
                  event.date ? "mt-4 max-w-[29.5rem]" : "mt-2 max-w-[20.625rem]"
                }`}
              >
                {event.description}
              </p>
              {(event.audience || event.cta) && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {event.audience && (
                    <span className="inline-flex h-[2.3125rem] items-center border border-white/30 bg-black/20 px-[1.125rem] text-sm">
                      {event.audience}
                    </span>
                  )}
                  {event.cta && isActive && (
                    <ButtonLink href={event.cta.href} external={event.cta.external} variant="light">
                      {event.cta.label}
                      <span className="sr-only">: {event.title}</span>
                    </ButtonLink>
                  )}
                </div>
              )}
            </div>
            {/* Time and date, bottom-right. Hidden on phones, where the fixed-height card has no room. */}
            {event.when && (
              <ul className="hidden shrink-0 space-y-1.5 text-sm text-white sm:block md:text-[0.9375rem]">
                <li className="flex items-center justify-end gap-2.5">
                  <MaskIcon src="/event-detail/deadline.svg" className="size-4" />
                  {event.when.time}
                </li>
                <li className="flex items-center justify-end gap-2.5">
                  <MaskIcon src="/event-detail/date-and-time.svg" className="size-4" />
                  {event.when.day}
                </li>
              </ul>
            )}
          </div>
        </>
      )}
    />
  );
}
