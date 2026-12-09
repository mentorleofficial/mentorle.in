import gsap from "gsap";
import type Lenis from "lenis";

// A click only counts when the press and the release land on the same element. If a link slides between the two
// (an entrance animation still settling, or the smooth scroll still gliding after the wheel stopped), the browser
// sends the click to the shared parent and nothing happens, so visitors had to click again. On press, this stops
// the glide (like a touch fling stops when you touch the screen) and pauses any entrance animation running on the
// pressed element or its parents, then resumes those animations right after the click.
export function steadyClicks(lenis: Lenis) {
  let paused: gsap.core.Animation[] = [];
  let resumeTimer = 0;

  const resume = () => {
    window.clearTimeout(resumeTimer);
    paused.forEach((animation) => animation.resume());
    paused = [];
  };

  const onPointerDown = (event: PointerEvent) => {
    if (event.button !== 0) return;
    if (lenis.isScrolling === "smooth") lenis.scrollTo(lenis.animatedScroll, { immediate: true, force: true });
    resume();
    for (let node = event.target as Element | null; node && node !== document.body; node = node.parentElement) {
      for (const tween of gsap.getTweensOf(node)) {
        // Scroll-linked (scrubbed) tweens follow the scroll position, which just stopped; leave them alone.
        if (tween.isActive() && !tween.scrollTrigger?.vars.scrub) {
          tween.pause();
          paused.push(tween);
        }
      }
    }
    // Safety net in case the release never reaches the window (e.g. the pointer left it).
    if (paused.length) resumeTimer = window.setTimeout(resume, 1500);
  };

  // The click event fires right after pointerup, before timers run, so the element is still in place for it.
  const onPointerUp = () => {
    if (paused.length) window.setTimeout(resume, 0);
  };

  window.addEventListener("pointerdown", onPointerDown, { capture: true, passive: true });
  window.addEventListener("pointerup", onPointerUp, { capture: true, passive: true });
  window.addEventListener("pointercancel", resume, { capture: true, passive: true });
  return () => {
    resume();
    window.removeEventListener("pointerdown", onPointerDown, { capture: true });
    window.removeEventListener("pointerup", onPointerUp, { capture: true });
    window.removeEventListener("pointercancel", resume, { capture: true });
  };
}
