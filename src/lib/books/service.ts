"use client";

import { browserSupabase } from "@/lib/supabase/browser";

// Signed-in book reads and actions: the student's price, their orders (RLS: own rows only) and the e-book download
// (a short-lived signed link; the storage policy only allows buyers of that format).

export type MyPrice = { mrp: number; discountPercent: number; discountLabel: "member" | "standard" | null; unitPrice: number; gstPercent: number; gstAmount: number; shippingFee: number; total: number };

export async function fetchMyPrice(formatId: string): Promise<MyPrice | null> {
  const { data, error } = await browserSupabase().rpc("my_resource_price", { _format_id: formatId });
  if (error) throw error;
  const row = (data as Record<string, number | string | null>[] | null)?.[0];
  if (!row) return null;
  return {
    mrp: Number(row.mrp),
    discountPercent: Number(row.discount_percent),
    discountLabel: (row.discount_label as MyPrice["discountLabel"]) ?? null,
    unitPrice: Number(row.unit_price),
    gstPercent: Number(row.gst_percent),
    gstAmount: Number(row.gst_amount),
    shippingFee: Number(row.shipping_fee),
    total: Number(row.total),
  };
}

export type OrderItem = { id: string; title: string; format: "ebook" | "paperback"; coverPath: string | null; formatId: string | null; fileName: string | null; quantity: number; mrp: number; unitPrice: number };
export type OrderEvent = { id: string; type: string; detail: string | null; createdAt: string };
export type Order = {
  id: string;
  orderNumber: string;
  status: string;
  fulfilment: "digital" | "shipping";
  total: number;
  discountAmount: number;
  gstAmount: number;
  shippingFee: number;
  createdAt: string;
  courier: string | null;
  trackingNumber: string | null;
  trackingUrl: string | null;
  address: string | null;
  items: OrderItem[];
  events: OrderEvent[];
};

type OrderRow = {
  id: string; order_number: string; status: string; fulfilment: "digital" | "shipping"; total: number | string; discount_amount: number | string; gst_amount: number | string;
  shipping_fee: number | string; created_at: string; courier: string | null; tracking_number: string | null; tracking_url: string | null;
  ship_name: string | null; ship_line1: string | null; ship_line2: string | null; ship_city: string | null; ship_state: string | null; ship_pincode: string | null;
  order_items: { id: string; title: string; format: "ebook" | "paperback"; cover_path: string | null; format_id: string | null; quantity: number; mrp: number | string; unit_price: number | string }[];
  order_events: { id: string; type: string; detail: string | null; created_at: string }[];
};

export async function fetchMyOrders(): Promise<Order[]> {
  const db = browserSupabase();
  const { data, error } = await db
    .from("orders")
    .select(
      "id, order_number, status, fulfilment, total, discount_amount, gst_amount, shipping_fee, created_at, courier, tracking_number, tracking_url, ship_name, ship_line1, ship_line2, ship_city, ship_state, ship_pincode, order_items(id, title, format, cover_path, format_id, quantity, mrp, unit_price), order_events(id, type, detail, created_at)",
    )
    .not("status", "in", "(pending_payment,failed)")
    .order("created_at", { ascending: false });
  if (error) throw error;
  const rows = (data ?? []) as unknown as OrderRow[];
  // Which e-books have a file uploaded (public column), for the download button.
  const formatIds = [...new Set(rows.flatMap((row) => row.order_items.map((item) => item.format_id)).filter(Boolean))] as string[];
  const files = new Map<string, string | null>();
  if (formatIds.length) {
    const { data: formats } = await db.from("resource_formats").select("id, file_name").in("id", formatIds);
    for (const format of formats ?? []) files.set(format.id as string, (format.file_name as string | null) ?? null);
  }
  return rows.map((row) => ({
    id: row.id,
    orderNumber: row.order_number,
    status: row.status,
    fulfilment: row.fulfilment,
    total: Number(row.total),
    discountAmount: Number(row.discount_amount),
    gstAmount: Number(row.gst_amount),
    shippingFee: Number(row.shipping_fee),
    createdAt: row.created_at,
    courier: row.courier,
    trackingNumber: row.tracking_number,
    trackingUrl: row.tracking_url,
    address: row.fulfilment === "shipping" ? [row.ship_name, row.ship_line1, row.ship_line2, [row.ship_city, row.ship_state].filter(Boolean).join(", "), row.ship_pincode].filter(Boolean).join(", ") : null,
    items: row.order_items.map((item) => ({
      id: item.id,
      title: item.title,
      format: item.format,
      coverPath: item.cover_path,
      formatId: item.format_id,
      fileName: item.format_id ? (files.get(item.format_id) ?? null) : null,
      quantity: item.quantity,
      mrp: Number(item.mrp),
      unitPrice: Number(item.unit_price),
    })),
    events: [...row.order_events].sort((a, b) => a.created_at.localeCompare(b.created_at)).map((event) => ({ id: event.id, type: event.type, detail: event.detail, createdAt: event.created_at })),
  }));
}

// A signed link to the e-book, valid for 10 minutes.
export async function ebookLink(item: OrderItem) {
  if (!item.formatId || !item.fileName) throw new Error("no file");
  const { data, error } = await browserSupabase().storage.from("resource-files").createSignedUrl(`${item.formatId}/${item.fileName}`, 600, { download: item.fileName });
  if (error || !data?.signedUrl) throw error ?? new Error("no link");
  return data.signedUrl;
}

export const coverUrl = (path: string | null) => (path ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/resource-covers/${path.split("/").map(encodeURIComponent).join("/")}` : null);
