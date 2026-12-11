"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AccountGate, AccountLoading, AccountNotice } from "@/components/account/AccountGate";
import { ActionItems } from "@/components/sessions/ActionItems";
import { RateSessionDialog } from "@/components/sessions/RateSessionDialog";
import { EventDayCard } from "@/components/sessions/EventDayCard";
import { SessionCard } from "@/components/sessions/SessionCard";
import { buttonClasses } from "@/components/ui/ButtonLink";
import { invitesCopy } from "@/data/invites";
import { sessionsCopy as copy } from "@/data/sessions";
import { useAuth } from "@/lib/auth/AuthProvider";
import { istDayKey } from "@/lib/dates";
import { listMyEventDays } from "@/lib/events/myEvents";
import { countOpenInvites } from "@/lib/invites/service";
import type { MyEventDay } from "@/lib/events/myEvents";
import { actionItemsService } from "@/lib/sessions/actionItems";
import type { ActionItem } from "@/lib/sessions/actionItems";
import { sessionsService, splitSessions } from "@/lib/sessions/service";
import type { MySession } from "@/lib/sessions/service";
import { prefetchFor } from "@/lib/routes";

type Tab = "upcoming" | "past" | "tasks";
// /sessions#action-items (the bell's "New Action Item Assigned") opens the Action items tab.
const TASKS_HASH = "#action-items";
// /sessions?rate=<session id> (the platform's "How was your session?" email) opens that session's rating. The id is
// kept in sessionStorage so it survives signing in first.
const RATE_PARAM = "rate";
const RATE_KEY = "mentorle:rateSession";

function takePendingRating() {
  try {
    const id = sessionStorage.getItem(RATE_KEY);
    sessionStorage.removeItem(RATE_KEY);
    return id;
  } catch {
    return null;
  }
}

const tabClasses = (active: boolean) =>
  `inline-flex h-[2.3125rem] items-center gap-2 border px-4 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
    active ? "border-ink bg-ink text-white" : "border-[#dadada] bg-transparent text-ink hover:border-ink"
  }`;

export function MySessions() {
  useEffect(() => {
    const url = new URL(window.location.href);
    const id = url.searchParams.get(RATE_PARAM);
    if (!id) return;
    try {
      sessionStorage.setItem(RATE_KEY, id);
    } catch {
      /* storage blocked: the email link just opens the list */
    }
    url.searchParams.delete(RATE_PARAM);
    history.replaceState(history.state, "", `${url.pathname}${url.search}${url.hash}`);
  }, []);

  return (
    <AccountGate path="/sessions" loading={copy.loading} signedOut={copy.gate.signedOut} profileGate={copy.gate.finishProfile}>
      <SessionList />
    </AccountGate>
  );
}

type Data = { sessions: MySession[]; items: ActionItem[]; filesAllowed: Map<string, boolean>; eventDays: MyEventDay[]; openInvites: number };

// Upcoming sessions and registered event days in one list, soonest first.
type UpcomingEntry = { kind: "session"; startsAt: string; session: MySession } | { kind: "event"; startsAt: string; day: MyEventDay };

function SessionList() {
  const { user } = useAuth();
  const [data, setData] = useState<Data | null>(null);
  const [failed, setFailed] = useState(false);
  const [tab, setTabState] = useState<Tab>("upcoming");
  const [now, setNow] = useState(0);
  const [rating, setRating] = useState<MySession | null>(null);

  const load = useCallback(async () => {
    if (!user) return;
    try {
      const [sessions, items, eventDays, openInvites] = await Promise.all([
        sessionsService.listMine(user.id),
        actionItemsService.listMine(user.id),
        // Event days are extra: if they can't load, the sessions still show.
        listMyEventDays(user.id).catch(() => [] as MyEventDay[]),
        countOpenInvites(),
      ]);
      const filesAllowed = await actionItemsService.filesAllowed([...new Set(items.map((item) => item.mentorId))]);
      setData({ sessions, items, filesAllowed, eventDays, openInvites });
      const pending = takePendingRating();
      const toRate = pending ? sessions.find((session) => session.id === pending) : undefined;
      if (toRate) {
        setTabState("past");
        if (toRate.status === "completed" && !toRate.myRating) setRating(toRate);
      }
      setFailed(false);
      setNow(Date.now());
    } catch {
      setFailed(true);
    }
  }, [user]);

  const setTab = (next: Tab) => {
    setTabState(next);
    // Keeps the Action items tab linkable without adding history entries.
    const hash = next === "tasks" ? TASKS_HASH : "";
    if (window.location.hash !== hash) history.replaceState(null, "", `${window.location.pathname}${window.location.search}${hash}`);
  };

  useEffect(() => {
    const fromHash = () => window.location.hash === TASKS_HASH && setTabState("tasks");
    queueMicrotask(() => {
      fromHash();
      void load();
    });
    // Keeps "Happening now" and the upcoming/past split current, and picks up changes made elsewhere.
    const tick = setInterval(() => setNow(Date.now()), 60_000);
    const onVisible = () => document.visibilityState === "visible" && void load();
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("hashchange", fromHash);
    return () => {
      clearInterval(tick);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("hashchange", fromHash);
    };
  }, [load]);

  if (failed && !data)
    return (
      <AccountNotice title={copy.error}>
        <button type="button" onClick={() => void load()} className={buttonClasses("dark")}>
          {copy.retry}
        </button>
      </AccountNotice>
    );
  if (!data || !user) return <AccountLoading label={copy.loading} />;

  const { sessions, items, filesAllowed, eventDays, openInvites } = data;
  const { upcoming, past } = splitSessions(sessions, now);
  const upcomingEntries: UpcomingEntry[] = [
    ...upcoming.map((session) => ({ kind: "session" as const, startsAt: session.startsAt, session })),
    ...eventDays.filter((day) => Date.parse(day.endsAt) > now).map((day) => ({ kind: "event" as const, startsAt: day.startsAt, day })),
  ].sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
  const openItems = items.filter((item) => !item.done).length;
  const counts: Record<Tab, number> = { upcoming: upcomingEntries.length, past: past.length, tasks: openItems };
  const list = tab === "upcoming" ? upcomingEntries : past;
  const empty = copy.empty[tab];
  const itemsFor = (sessionId: string) => {
    const mine = items.filter((item) => item.sessionId === sessionId);
    return { open: mine.filter((item) => !item.done).length, total: mine.length };
  };
  const updateItem = (next: ActionItem) => setData((current) => current && { ...current, items: current.items.map((item) => (item.id === next.id ? next : item)) });
  const updateRating = (sessionId: string, myRating: MySession["myRating"]) =>
    setData((current) => current && { ...current, sessions: current.sessions.map((session) => (session.id === sessionId ? { ...session, myRating } : session)) });
  const showing = tab === "tasks" ? items.length : list.length;

  return (
    <div className="animate-[auth-step-in_300ms_ease-out] motion-reduce:animate-none">
      {openInvites > 0 && (
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border border-ink bg-white px-5 py-4 md:px-7">
          <p className="text-base text-ink">{invitesCopy.banner.text(openInvites)}</p>
          <Link href="/invites" prefetch={prefetchFor("/invites")} className={buttonClasses("brand")}>
            {invitesCopy.banner.cta}
          </Link>
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div role="tablist" aria-label={copy.title} className="flex flex-wrap gap-3">
          {(["upcoming", "past", "tasks"] as const).map((key) => (
            <button key={key} type="button" role="tab" aria-selected={tab === key} aria-controls="sessions-panel" onClick={() => setTab(key)} className={tabClasses(tab === key)}>
              {copy.tabs[key]}
              <span className={`text-xs tabular-nums ${tab === key ? "text-white/70" : "text-muted"}`}>{counts[key]}</span>
            </button>
          ))}
        </div>
        {tab !== "tasks" && (
          <p className="text-sm text-ink-soft" aria-live="polite">
            {copy.count(list.length)}
          </p>
        )}
      </div>

      <div id="sessions-panel" role="tabpanel" className="mt-8">
        {showing === 0 ? (
          <div className="border border-[#cbcbcb] bg-white px-6 py-12 text-center md:py-16">
            <h2 className="text-xl font-medium text-ink lg:text-2xl">{empty.title}</h2>
            <p className="mx-auto mt-2 max-w-[28rem] text-base leading-snug text-ink-soft">{empty.body}</p>
            {"cta" in empty && (
              <Link href="/mentors" prefetch={prefetchFor("/mentors")} className={buttonClasses("brand", "mt-6")}>
                {empty.cta}
              </Link>
            )}
          </div>
        ) : tab === "tasks" ? (
          <ActionItems items={items} sessions={sessions} userId={user.id} filesAllowed={filesAllowed} today={istDayKey(new Date(now))} onChange={updateItem} />
        ) : tab === "upcoming" ? (
          <div key={tab} className="grid gap-5">
            {upcomingEntries.map((entry, index) =>
              entry.kind === "event" ? (
                <EventDayCard key={entry.day.key} day={entry.day} highlight={index === 0} now={now} />
              ) : (
                <SessionCard
                  key={entry.session.id}
                  session={entry.session}
                  upcoming
                  highlight={index === 0}
                  now={now}
                  actionItems={itemsFor(entry.session.id)}
                  onShowActionItems={() => setTab("tasks")}
                />
              ),
            )}
          </div>
        ) : (
          <div key={tab} className="grid gap-5">
            {past.map((session) => (
              <SessionCard
                key={session.id}
                session={session}
                upcoming={false}
                highlight={false}
                now={now}
                actionItems={itemsFor(session.id)}
                onShowActionItems={() => setTab("tasks")}
                onRate={() => setRating(session)}
              />
            ))}
          </div>
        )}
      </div>

      {tab === "upcoming" && <p className="mt-8 max-w-[42rem] text-sm leading-relaxed text-ink-soft">{copy.final}</p>}

      {rating && <RateSessionDialog session={rating} userId={user.id} onClose={() => setRating(null)} onRated={(myRating) => updateRating(rating.id, myRating)} />}
    </div>
  );
}
