"use client";

import Image from "next/image";
import Link from "next/link";
import { prefetchFor } from "@/lib/routes";
import { useEffect, useRef, useState } from "react";
import { buttonClasses } from "@/components/ui/ButtonLink";
import { AccountLinks, AccountMenu, Avatar } from "@/components/layout/AccountMenu";
import { NotificationBell } from "@/components/layout/NotificationBell";
import { luckyDrawNav } from "@/data/event";
import { accountNav, primaryNav } from "@/data/site";
import { useAuth } from "@/lib/auth/AuthProvider";
import { useLuckyDraw } from "@/lib/event/useLuckyDraw";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);
  const close = () => setOpen(false);
  const { status, user, onboarded, signOut } = useAuth();
  const signedIn = status === "signed-in" && user;
  // Only for people in the running event's lucky draw.
  const luckyDraw = useLuckyDraw();

  useEffect(() => {
    lastY.current = window.scrollY;

    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - lastY.current;

      if (open || y < 48) {
        setHidden(false);
      } else if (delta > 6) {
        setHidden(true);
      } else if (delta < -6) {
        setHidden(false);
      }

      lastY.current = y;
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 pt-2 transition-transform duration-300 ease-out md:pt-4 xl:pt-6 motion-reduce:transition-none ${
        hidden ? "-translate-y-full" : "translate-y-0"
      }`}
    >
      <div className="container-page">
        {/* Animate the bar itself: fading an ancestor would disable its backdrop blur until the fade completes. */}
        <div data-hero="0" className="relative flex h-16 items-center justify-between border border-white/5 bg-black/20 px-4 backdrop-blur-[6px] md:h-[5.4375rem] md:px-[1.875rem]">
          {/* From 1400px (nav) the design's layout: account controls left, logo centred, links right. Between 1024px
              (nav-compact) and 1400px the logo moves left and the account controls right, so the six links still fit
              in the bar instead of the menu button. */}
          {/* Hidden until the session is read, so signed-in users don't see Login flash before their avatar. */}
          <div className={`hidden items-center gap-[0.625rem] transition-opacity duration-300 nav-compact:order-3 nav-compact:flex nav:order-1 ${status === "loading" ? "opacity-0" : ""}`}>
            {signedIn ? (
              <>
                <AccountMenu />
                <NotificationBell className="ml-2" />
                {/* Event mode, for new accounts: on the left with the account controls (the five nav links fill the
                    right half at 1280px). */}
                {luckyDraw && (
                  <Link
                    href={luckyDrawNav.href}
                    prefetch={prefetchFor(luckyDrawNav.href)}
                    className="relative ml-3 flex items-center gap-2 text-[0.9375rem] text-white after:absolute after:inset-x-0 after:-bottom-1 after:h-px after:origin-left after:scale-x-0 after:bg-white after:transition-transform after:duration-300 hover:after:scale-x-100"
                  >
                    <span className="size-2 animate-pulse bg-brand motion-reduce:animate-none" aria-hidden />
                    {luckyDrawNav.label}
                  </Link>
                )}
              </>
            ) : (
              <>
                <Link href={accountNav.newHere.href} prefetch={prefetchFor(accountNav.newHere.href)} className={buttonClasses("light")}>
                  {accountNav.newHere.label}
                </Link>
                <Link href={accountNav.login.href} prefetch={prefetchFor(accountNav.login.href)} className={buttonClasses("ghost", "bg-transparent")}>
                  {accountNav.login.label}
                </Link>
              </>
            )}
          </div>

          <Link
            href="/"
            aria-label="Mentorle home"
            className="nav-compact:order-1 nav:absolute nav:left-1/2 nav:-translate-x-1/2"
            onClick={close}
          >
            <Image src="/homepage/logo.svg" alt="Mentorle" width={187} height={48} loading="eager" className="h-9 w-auto md:h-12 nav-compact:max-nav:h-10" style={{ width: "auto" }} />
          </Link>

          <nav aria-label="Primary" className="hidden nav-compact:order-2 nav-compact:block nav:order-3">
            <ul className="flex items-center gap-4 nav-compact:max-nav:gap-3.5">
              {primaryNav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    prefetch={prefetchFor(item.href)}
                    className="relative text-[0.9375rem] text-white/90 transition-colors after:absolute after:inset-x-0 after:-bottom-1 after:h-px after:origin-left after:scale-x-0 after:bg-white after:transition-transform after:duration-300 hover:text-white hover:after:scale-x-100"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-1 nav-compact:hidden">
          {signedIn && <NotificationBell fullWidth />}
          <button
            type="button"
            className="flex size-10 items-center justify-center text-white"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((value) => !value)}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M3 7h18M3 12h18M3 17h18" />}
            </svg>
          </button>
          </div>
        </div>

        <div
          id="mobile-menu"
          className={`grid border-white/5 bg-black/80 backdrop-blur-md transition-[grid-template-rows,opacity] duration-300 ease-out nav-compact:hidden ${
            open ? "grid-rows-[1fr] border border-t-0 opacity-100" : "pointer-events-none grid-rows-[0fr] opacity-0"
          }`}
          inert={!open}
        >
          <div className="overflow-hidden">
            <div className="px-4 pt-2 pb-5 md:px-[1.875rem]">
              <nav aria-label="Mobile">
                <ul className="flex flex-col">
                  {luckyDraw && (
                    <li>
                      <Link
                        href={luckyDrawNav.href}
                        prefetch={prefetchFor(luckyDrawNav.href)}
                        onClick={close}
                        className="flex items-center gap-2.5 border-b border-white/10 py-3 text-base text-white"
                      >
                        <span className="size-2 animate-pulse bg-brand motion-reduce:animate-none" aria-hidden />
                        {luckyDrawNav.label}
                        <span className="ml-auto text-xs tracking-[0.08em] text-brand uppercase">{luckyDrawNav.live}</span>
                      </Link>
                    </li>
                  )}
                  {primaryNav.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        prefetch={prefetchFor(item.href)}
                        onClick={close}
                        className="block border-b border-white/10 py-3 text-base text-white/90 hover:text-white"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
              {status === "loading" ? null : signedIn ? (
                <div className="mt-4">
                  <div className="flex items-center gap-3 pb-2">
                    <Avatar name={user.full_name} url={user.avatar_url} />
                    <div className="min-w-0">
                      <p className="truncate text-sm text-white">{user.full_name}</p>
                      <p className="truncate text-xs text-white/60">{user.email}</p>
                    </div>
                  </div>
                  <AccountLinks
                    onboarded={onboarded}
                    onNavigate={close}
                    onSignOut={() => void signOut()}
                    itemClassName="block w-full border-b border-white/10 py-3 text-left text-base text-white/90 hover:text-white"
                  />
                </div>
              ) : (
                <div className="mt-4 grid grid-cols-2 gap-[0.625rem] sm:max-w-sm">
                  <Link href={accountNav.newHere.href} prefetch={prefetchFor(accountNav.newHere.href)} onClick={close} className={buttonClasses("light")}>
                    {accountNav.newHere.label}
                  </Link>
                  <Link href={accountNav.login.href} prefetch={prefetchFor(accountNav.login.href)} onClick={close} className={buttonClasses("ghost")}>
                    {accountNav.login.label}
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
