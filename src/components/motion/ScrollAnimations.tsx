"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { isModalRoute } from "@/lib/routes";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const BRAND = "#e8501b";
// Play once and never reverse. Deliberately not `once: true`: a `once` trigger kills itself, and if that happens
// while ScrollTrigger is refreshing (e.g. the page is already scrolled when animations are set up), the trigger
// list shrinks mid-loop and GSAP throws "Cannot read properties of undefined (reading 'end')".
export const PLAY_ONCE = "play none none none";
const ANIMATED = "[data-hero], [data-animate], [data-parallax]";
const HYDRATION_TIMEOUT_MS = 2000;
// Matches the CSS failsafe in globals.css that reveals hidden content if motion hasn't started by then.
const FAILSAFE_MS = 2500;

const isHydrated = (element: Element) => Object.keys(element).some((key) => key.startsWith("__reactFiber$"));

// GSAP writes inline styles; doing that before React hydrates an element causes a hydration mismatch,
// so wait until React has attached to every animated element (or stop waiting after a timeout).
function whenHydrated(callback: () => void) {
  const startedAt = performance.now();
  let frame = 0;
  const check = () => {
    const pending = [...document.querySelectorAll(ANIMATED)].some((element) => !isHydrated(element));
    if (!pending || performance.now() - startedAt > HYDRATION_TIMEOUT_MS) callback();
    else frame = requestAnimationFrame(check);
  };
  check();
  return () => cancelAnimationFrame(frame);
}

export function ScrollAnimations() {
  const pathname = usePathname();
  // The page the animations belong to. Opening a modal route (a book, log in…) changes the URL but not the page
  // behind it, so it keeps the current page; otherwise every animation behind the modal would revert and replay,
  // which looks like the page reloading. Closing the modal returns to the same page, so nothing replays either.
  const [page, setPage] = useState(pathname);
  if (page !== pathname && !isModalRoute(pathname)) setPage(pathname);

  useGSAP(
    () => {
      let mm: gsap.MatchMedia | undefined;

      const cancelWait = whenHydrated(() => {
        const stillHidden = document.documentElement.classList.contains("js-motion");
        mm = gsap.matchMedia();

        mm.add("(prefers-reduced-motion: no-preference)", () => {
          const heroItems = gsap.utils.toArray<HTMLElement>("[data-hero]");
          heroItems.sort((a, b) => Number(a.dataset.hero) - Number(b.dataset.hero));
          // If the CSS failsafe already revealed the hero on first load, replaying its intro would make it flash.
          const revealedByFailsafe = stillHidden && performance.now() >= FAILSAFE_MS;
          if (heroItems.length && !revealedByFailsafe) {
            gsap.fromTo(
              heroItems,
              { y: 40, autoAlpha: 0 },
              { y: 0, autoAlpha: 1, duration: 1.1, ease: "power3.out", stagger: 0.14, delay: 0.15 },
            );
          }

          gsap.utils.toArray<HTMLElement>('[data-animate="fade-up"]').forEach((element) => {
            gsap.fromTo(
              element,
              { y: 48, autoAlpha: 0 },
              {
                y: 0,
                autoAlpha: 1,
                duration: 1,
                ease: "power3.out",
                scrollTrigger: { trigger: element, start: "top 88%", toggleActions: PLAY_ONCE },
              },
            );
          });

          // Transform-only reveal for blocks containing backdrop-filter, which an opacity fade would switch off mid-animation.
          gsap.utils.toArray<HTMLElement>('[data-animate="rise"]').forEach((element) => {
            gsap.fromTo(
              element,
              { y: 120, visibility: "hidden" },
              {
                y: 0,
                duration: 1.2,
                ease: "power3.out",
                scrollTrigger: { trigger: element, start: "top 92%", toggleActions: PLAY_ONCE },
                onStart: () => {
                  element.style.visibility = "visible";
                },
              },
            );
          });

          gsap.utils.toArray<HTMLElement>('[data-animate="stagger"]').forEach((element) => {
            // Lists can be empty when data is (e.g. a mentor with no sessions); GSAP warns on empty targets.
            if (!element.children.length) return;
            gsap.fromTo(
              element.children,
              { y: 56, autoAlpha: 0 },
              {
                y: 0,
                autoAlpha: 1,
                duration: 1,
                ease: "power3.out",
                stagger: 0.12,
                scrollTrigger: { trigger: element, start: "top 85%", toggleActions: PLAY_ONCE },
              },
            );
          });

          // Long grids (e.g. 100 offers): each child fades up when it reaches the screen, in small groups, instead of
          // one stagger across the whole list (which would leave cards far down invisible for seconds).
          gsap.utils.toArray<HTMLElement>('[data-animate="batch"]').forEach((element) => {
            const items = [...element.children] as HTMLElement[];
            if (!items.length) return;
            gsap.set(items, { y: 40, autoAlpha: 0 });
            ScrollTrigger.batch(items, {
              start: "top 90%",
              once: true,
              onEnter: (batch) => gsap.to(batch, { y: 0, autoAlpha: 1, duration: 0.8, ease: "power3.out", stagger: 0.08, overwrite: true }),
            });
          });

          gsap.utils.toArray<HTMLElement>('[data-animate="image"]').forEach((element) => {
            const media = element.querySelector("img, video");
            const timeline = gsap.timeline({
              scrollTrigger: { trigger: element, start: "top 85%", toggleActions: PLAY_ONCE },
            });
            timeline.fromTo(
              element,
              { autoAlpha: 0, clipPath: "inset(14% 14% 14% 14%)" },
              { autoAlpha: 1, clipPath: "inset(0% 0% 0% 0%)", duration: 1.2, ease: "power3.inOut" },
            );
            if (media) timeline.fromTo(media, { scale: 1.25 }, { scale: 1, duration: 1.6, ease: "power3.out" }, 0);
          });

          gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((element) => {
            const amount = Number(element.dataset.parallax) || 12;
            gsap.fromTo(
              element,
              { yPercent: -amount },
              {
                yPercent: amount,
                ease: "none",
                scrollTrigger: { trigger: element.parentElement, start: "top bottom", end: "bottom top", scrub: true },
              },
            );
          });

          gsap.utils.toArray<HTMLElement>('[data-animate="words"]').forEach((element) => {
            gsap.to(element.querySelectorAll("[data-word]"), {
              color: BRAND,
              ease: "none",
              stagger: 0.1,
              scrollTrigger: { trigger: element, start: "top 85%", end: "bottom 40%", scrub: 0.4 },
            });
          });
        });

        // Lists read one point at a time (About → What We Do, beside a sticky title). Side by side (lg+), every point
        // waits faded and comes into full focus as it scrolls into the reading area (scrubbed, so scrolling back
        // reverses it). Stacked, each point simply fades up as it arrives. Nothing moves for reduced motion.
        mm.add("(prefers-reduced-motion: no-preference) and (min-width: 64rem)", () => {
          gsap.utils.toArray<HTMLElement>('[data-animate="steps"]').forEach((list) => {
            for (const item of [...list.children] as HTMLElement[]) {
              gsap.fromTo(
                item,
                { autoAlpha: 0.2, y: 24 },
                { autoAlpha: 1, y: 0, ease: "none", scrollTrigger: { trigger: item, start: "top 80%", end: "top 50%", scrub: 0.4 } },
              );
            }
          });
        });
        mm.add("(prefers-reduced-motion: no-preference) and (max-width: 63.99rem)", () => {
          gsap.utils.toArray<HTMLElement>('[data-animate="steps"]').forEach((list) => {
            for (const item of [...list.children] as HTMLElement[]) {
              gsap.fromTo(
                item,
                { autoAlpha: 0, y: 32 },
                { autoAlpha: 1, y: 0, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: item, start: "top 88%", toggleActions: PLAY_ONCE } },
              );
            }
          });
        });

        // GSAP now holds the hidden state inline; dropping the class means anything it doesn't manage can never stay invisible.
        document.documentElement.classList.remove("js-motion");
        ScrollTrigger.refresh();
      });

      return () => {
        cancelWait();
        mm?.revert();
      };
    },
    { dependencies: [page], revertOnUpdate: true },
  );

  return null;
}
