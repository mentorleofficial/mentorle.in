import { cacheLife, cacheTag } from "next/cache";
import { publicSupabase } from "@/lib/supabase/public";

// What each mentor tier earns per session length, from the platform's tier pricing grid (list_tier_payouts(),
// platform migration 20261204120000; admins edit it in Settings → Payments → Session pricing). Mentee prices aren't
// here: they're on each offering. Cached for minutes and tagged "tier-pricing", which the platform clears on save.

export type TierPayout = { tier: string; tierName: string; minutes: number; payout: number };

type Row = { tier: string; tier_name: string; duration_minutes: number; mentor_payout: number | string };

export async function getTierPayouts(): Promise<TierPayout[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("tier-pricing");
  const { data, error } = await publicSupabase().rpc("list_tier_payouts");
  // Before the platform migration is applied the function doesn't exist: callers fall back to their own copy.
  if (error) return [];
  return (data as Row[]).map((row) => ({ tier: row.tier, tierName: row.tier_name, minutes: row.duration_minutes, payout: Number(row.mentor_payout) }));
}

export const formatPayout = (amount: number) => `₹${Math.round(amount).toLocaleString("en-IN")}`;
