"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { useCarouselLoop } from "@/components/home/useCarouselLoop";

const GAP_REM = 2.5;
const AUTOPLAY_MS = 5000;

type Props<T> = {
  items: T[];
  label: string; // the region's name for screen readers
  slideTitle: (item: T) => string; // "Show <title>" on the cards beside the active one
  renderSlide: (item: T, state: { isActive: boolean }) => ReactNode;
  trackClassName: string; // the track's height (the active card's)
  slideClassName: (isActive: boolean) => string; // each card's height; the active one is taller
  minSlides?: number;
};

// The homepage's centred carousel (Live Gatherings, the mentor profile's featured programs): the active card in the
// middle, its neighbours peeking out at either side, sliding with GSAP, autoplay every 5s (paused on hover, focus
// and touch, and with reduced motion), arrow keys and swipes. Items are repeated so the loop never shows a gap.
export function CenteredCarousel<T>({ items, label, slideTitle, renderSlide, trackClassName, slideClassName, minSlides = 5 }: Props<T>) {
  const slides = useCarouselLoop(items, minSlides);
  const [active, setActive] = useState(Math.floor(items.length / 2));
  const [paused, setPaused] = useState(false);
  const [layoutVersion, setLayoutVersion] = useState(0);
  const trackRef = useRef<HTMLUListElement>(null);
  const offsetsRef = useRef<number[] | null>(null);
  const layoutRef = useRef(-1);
  const touchStartX = useRef<number | null>(null);

  const go = (next: number) => setActive(((next % slides.length) + slides.length) % slides.length);

  useEffect(() => {
    const onResize = () => setLayoutVersion((value) => value + 1);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(() => setActive((value) => (value + 1) % slides.length), AUTOPLAY_MS);
    return () => window.clearTimeout(timer);
  }, [active, paused, slides.length]);

  useGSAP(
    () => {
      const track = trackRef.current;
      if (!track) return;
      const elements = gsap.utils.toArray<HTMLElement>("[data-slide]", track);
      const cardWidth = elements[0].offsetWidth;
      const gap = GAP_REM * parseFloat(getComputedStyle(document.documentElement).fontSize);
      const total = elements.length;
      const relayout = layoutRef.current !== layoutVersion;
      layoutRef.current = layoutVersion;
      const previous = relayout ? null : offsetsRef.current;

      const offsets = elements.map((_, index) => {
        let offset = (((index - active) % total) + total) % total;
        if (offset > total / 2) offset -= total;
        return offset;
      });

      elements.forEach((element, index) => {
        const x = track.clientWidth / 2 + offsets[index] * (cardWidth + gap) - cardWidth / 2;
        const wrapped = !previous || Math.abs(offsets[index] - previous[index]) > total / 2;
        if (wrapped) {
          gsap.set(element, { x });
        } else {
          gsap.to(element, { x, duration: 0.9, ease: "power3.inOut", overwrite: true });
        }
      });
      offsetsRef.current = offsets;
    },
    { scope: trackRef, dependencies: [active, layoutVersion] },
  );

  return (
    <div
      className="overflow-hidden"
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      tabIndex={0}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") go(active - 1);
        if (event.key === "ArrowRight") go(active + 1);
      }}
      onTouchStart={(event) => {
        touchStartX.current = event.touches[0].clientX;
        setPaused(true);
      }}
      onTouchEnd={(event) => {
        if (touchStartX.current !== null) {
          const delta = event.changedTouches[0].clientX - touchStartX.current;
          if (Math.abs(delta) > 40) go(active + (delta < 0 ? 1 : -1));
        }
        touchStartX.current = null;
        setPaused(false);
      }}
    >
      <ul ref={trackRef} className={`grid items-center ${trackClassName}`} style={{ "--card-w": "min(57.375rem, 82vw)" } as React.CSSProperties}>
        {slides.map(({ item, key, sourceIndex }, index) => {
          const isActive = index === active;
          return (
            <li
              key={key}
              data-slide
              aria-roledescription="slide"
              aria-label={`${sourceIndex + 1} of ${items.length}`}
              aria-current={isActive}
              className={`relative col-start-1 row-start-1 w-[var(--card-w)] justify-self-start overflow-hidden transition-[height] duration-[900ms] ease-in-out motion-reduce:transition-none ${slideClassName(isActive)}`}
            >
              {renderSlide(item, { isActive })}
              {!isActive && (
                <button
                  type="button"
                  className="absolute inset-0 bg-white/0 transition-colors hover:bg-white/10"
                  aria-label={`Show ${slideTitle(item)}`}
                  onClick={() => go(index)}
                />
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
