"use client";

import Image from "next/image";
import { Suspense } from "react";
import { BookButton } from "@/components/booking/BookButton";
import { buttonClasses } from "@/components/ui/ButtonLink";
import { CenteredCarousel } from "@/components/ui/CenteredCarousel";
import { ProgressiveBlur } from "@/components/ui/ProgressiveBlur";
import { mentorDetailCopy as copy, formatPrice } from "@/data/mentor-details";
import type { MentorOffering } from "@/data/mentor-details";
import { canOptimizeImage } from "@/lib/images";

type Mentor = { userId: string; fullName: string; slug: string };

// A course on the mentor profile's "Featured programs": a dark card in the homepage Live Gatherings carousel's
// layout (tag top-left, title, description and actions bottom-left, the per-session price bottom-right), so courses
// stand out from the single sessions listed below. A course with a cover (set by the mentor on the platform) shows
// it behind the text, as the carousel shows event banners. No Figma (SPEC-VS-DESIGN, CO rows).
function ProgramCard({ mentor, course, isActive }: { mentor: Mentor; course: MentorOffering; isActive: boolean }) {
  const perSession = course.price > 0 ? Math.round(course.price / course.sessionCount) : 0;
  return (
    <div className="absolute inset-0 bg-ink text-white">
      {course.coverImageUrl && (
        <>
          <Image
            src={course.coverImageUrl}
            alt=""
            fill
            unoptimized={!canOptimizeImage(course.coverImageUrl)}
            sizes="(min-width: 1024px) 57rem, 82vw"
            className={`object-cover transition-transform duration-[1200ms] ease-out ${isActive ? "scale-100" : "scale-110"}`}
          />
          <ProgressiveBlur active={isActive} className="h-[75%] sm:h-[62%]" />
        </>
      )}
      <span
        aria-hidden={!isActive}
        className={`absolute top-6 left-6 bg-neutral-500/70 px-3 py-1.5 text-[0.9375rem] text-white backdrop-blur-md transition-opacity duration-500 md:top-8 md:left-8 ${
          isActive ? "opacity-100 delay-300" : "opacity-0"
        }`}
      >
        {copy.programTag(course.sessionCount)}
      </span>
      <div
        aria-hidden={!isActive}
        className={`absolute inset-x-0 bottom-0 px-6 pb-6 transition-[opacity,translate] duration-500 sm:flex sm:items-end sm:justify-between sm:gap-8 md:px-8 md:pb-8 ${
          isActive ? "translate-y-0 opacity-100 delay-300" : "translate-y-3 opacity-0"
        }`}
      >
        <div className="min-w-0">
          <h3 className="text-xl font-medium md:text-[1.75rem] md:leading-tight">{course.title}</h3>
          {course.description && <p className="mt-3 line-clamp-3 max-w-[34rem] text-sm leading-snug text-white/85 md:text-base">{course.description}</p>}
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="inline-flex h-[2.3125rem] items-center border border-white/30 bg-black/20 px-[1.125rem] text-sm">
              {copy.programLength(course.sessionCount, course.durationMinutes)}
            </span>
            <span className="inline-flex h-[2.3125rem] items-center border border-white/30 bg-black/20 px-[1.125rem] text-sm">
              {course.price > 0 ? copy.programTotal(formatPrice(course.price)) : formatPrice(0)}
            </span>
            {isActive && !course.hasOpenTimes && (
              <span className="inline-flex h-[2.3125rem] items-center border border-white/30 px-[1.125rem] text-sm text-white/80">{copy.programUnavailable}</span>
            )}
            {isActive && course.hasOpenTimes && (
              // BookButton reads ?book=&at= (useSearchParams).
              <Suspense fallback={<span className={buttonClasses("light")}>{copy.bookProgram}</span>}>
                <BookButton mentor={mentor} offering={course} label={copy.bookProgram} className={buttonClasses("light", "gap-2")} />
              </Suspense>
            )}
          </div>
        </div>
        {perSession > 0 && (
          <p className="mt-4 shrink-0 text-sm text-white/85 sm:mt-0 sm:text-right md:text-[0.9375rem]">
            <span className="block text-2xl font-medium text-white md:text-[1.75rem]">{formatPrice(perSession)}</span>
            {copy.programPerSession}
          </p>
        )}
      </div>
    </div>
  );
}

const height = "h-[26rem] sm:h-[22rem] lg:h-[24rem]";

export function FeaturedPrograms({ mentor, courses }: { mentor: Mentor; courses: MentorOffering[] }) {
  if (courses.length === 1) {
    // One course: a single full-width card (a carousel of one would repeat it).
    return (
      <div className="container-page">
        <div className={`relative overflow-hidden ${height}`}>
          <ProgramCard mentor={mentor} course={courses[0]} isActive />
        </div>
      </div>
    );
  }
  return (
    <CenteredCarousel
      items={courses}
      label={copy.programsEyebrow}
      slideTitle={(course) => course.title}
      trackClassName={height}
      slideClassName={(isActive) => (isActive ? height : "h-[23.5rem] sm:h-[19.75rem] lg:h-[21.5rem]")}
      renderSlide={(course, { isActive }) => <ProgramCard mentor={mentor} course={course} isActive={isActive} />}
    />
  );
}
