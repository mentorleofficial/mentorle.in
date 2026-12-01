"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AccountGate, AccountLoading, AccountNotice } from "@/components/account/AccountGate";
import { BookCover } from "@/components/books/BookCover";
import { outlineButtonClasses } from "@/components/forms/fields";
import { buttonClasses } from "@/components/ui/ButtonLink";
import { BOOKS_PATH, ORDERS_PATH, formatLabel, ordersCopy as copy } from "@/data/books";
import { formatRupees } from "@/data/payments";
import { coverUrl, ebookLink, fetchMyOrders, type Order, type OrderItem } from "@/lib/books/service";

const date = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
const dateTime = (iso: string) => new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });

// Status chip colours: done (green-tinted ink), on its way (brand), problems (muted).
const tone = (status: string) =>
  status === "delivered" ? "bg-[#eaf6ea] text-[#1f7a1f]" : status === "dispatched" || status === "processing" || status === "paid" ? "bg-[#fff0ea] text-brand-dark" : "bg-surface text-ink-soft";

export function MyOrders() {
  return (
    <AccountGate path={ORDERS_PATH} loading={copy.loading} signedOut={copy.signedOut}>
      <OrdersList />
    </AccountGate>
  );
}

function OrdersList() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let live = true;
    fetchMyOrders().then(
      (rows) => live && setOrders(rows),
      () => live && setFailed(true),
    );
    return () => {
      live = false;
    };
  }, []);

  if (failed) return <AccountNotice title={copy.error} />;
  if (!orders) return <AccountLoading label={copy.loading} />;
  if (!orders.length)
    return (
      <AccountNotice title={copy.empty.title} body={copy.empty.body}>
        <Link href={BOOKS_PATH} className={buttonClasses("brand")}>
          {copy.empty.cta}
        </Link>
      </AccountNotice>
    );
  return (
    <ul className="flex flex-col gap-5">
      {orders.map((order) => (
        <OrderCard key={order.id} order={order} />
      ))}
    </ul>
  );
}

function OrderCard({ order }: { order: Order }) {
  return (
    <li className="animate-[auth-step-in_300ms_ease-out] border border-[#cbcbcb] bg-white motion-reduce:animate-none">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e3e3e3] px-5 py-4 md:px-7">
        <p className="text-sm text-ink-soft">
          <span className="font-medium text-ink">{order.orderNumber}</span> · {copy.placed(date(order.createdAt))}
        </p>
        <span className={`inline-flex h-7 items-center px-3 text-xs font-medium ${tone(order.status)}`}>{copy.status[order.status] ?? order.status}</span>
      </div>
      <div className="grid gap-6 px-5 py-5 md:grid-cols-[minmax(0,1fr)_16rem] md:px-7 md:py-6">
        <div className="flex flex-col gap-5">
          {order.items.map((item) => (
            <Item key={item.id} item={item} order={order} />
          ))}
          {order.address && (
            <div className="text-sm">
              <p className="text-ink-soft">{copy.deliverTo}</p>
              <p className="mt-1 leading-snug text-ink">{order.address}</p>
            </div>
          )}
        </div>
        <div className="flex flex-col gap-4 md:border-l md:border-[#e3e3e3] md:pl-6">
          <p className="flex items-baseline justify-between text-sm text-ink-soft">
            {copy.total}
            <span className="text-lg font-medium text-ink tabular-nums">{formatRupees(order.total)}</span>
          </p>
          {order.events.length > 0 && (
            <div>
              <p className="text-sm text-ink-soft">{copy.timeline}</p>
              <ol className="mt-2 flex flex-col gap-2.5 border-l border-[#e3e3e3] pl-4">
                {order.events.map((event) => (
                  <li key={event.id} className="relative text-sm leading-snug text-ink">
                    <span className="absolute top-1.5 -left-[1.3125rem] size-2 bg-brand" aria-hidden />
                    {event.detail}
                    <span className="block text-xs text-ink-soft">{dateTime(event.createdAt)}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </div>
    </li>
  );
}

function Item({ item, order }: { item: OrderItem; order: Order }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const paid = ["paid", "processing", "dispatched", "delivered"].includes(order.status);

  const download = async () => {
    setError("");
    setBusy(true);
    try {
      window.location.assign(await ebookLink(item));
    } catch {
      setError(copy.downloadError);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex gap-4">
      <span className="w-16 shrink-0 md:w-[4.5rem]">
        <BookCover url={coverUrl(item.coverPath)} title={item.title} sizes="5rem" />
      </span>
      <div className="min-w-0">
        <p className="text-base leading-snug font-medium text-ink md:text-lg">{item.title}</p>
        <p className="mt-0.5 text-sm text-ink-soft">
          {formatLabel[item.format]} · {formatRupees(item.unitPrice)}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          {item.format === "ebook" &&
            paid &&
            (item.fileName ? (
              <button type="button" onClick={() => void download()} disabled={busy} className={buttonClasses("brand", "gap-2 disabled:opacity-60")}>
                {busy ? copy.downloading : copy.download}
              </button>
            ) : (
              <p className="text-sm text-ink-soft">{copy.notReady}</p>
            ))}
          {item.format === "paperback" && order.trackingUrl && (
            <a href={order.trackingUrl} target="_blank" rel="noopener noreferrer" className={outlineButtonClasses("gap-1.5")}>
              {copy.track}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          )}
          {item.format === "paperback" && order.trackingNumber && (
            <p className="text-sm text-ink-soft">
              {order.courier ? `${order.courier} · ` : ""}
              {copy.tracking(order.trackingNumber)}
            </p>
          )}
        </div>
        {error && <p className="mt-2 text-sm text-[#b42318]">{error}</p>}
      </div>
    </div>
  );
}
