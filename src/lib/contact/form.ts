"use client";

import { z } from "zod";
import { contactPage, ENQUIRY_TYPES, type EnquiryType } from "@/data/contact";
import { EMAIL_PATTERN, validPhone } from "@/lib/auth/schema";
import { browserSupabase } from "@/lib/supabase/browser";
import { track } from "@/lib/analytics";

// The Contact page form → the platform's submit_contact_message() (public; it checks the fields again, limits
// repeat messages and notifies admins, who handle them on Admin → Messages). The site then asks send-contact-email
// to copy the message to support@mentorle.in with Reply-To set to the sender.

const copy = contactPage.form;
export const MESSAGE_MAX = 2000; // as the database allows

export const contactSchema = z.object({
  name: z.string().trim().min(2, copy.errors.name).max(100, copy.errors.name),
  email: z.string().trim().max(255, copy.errors.email).regex(EMAIL_PATTERN, copy.errors.email),
  phone: z.string().trim().refine((value) => value === "" || validPhone(value), copy.errors.phone),
  enquiry: z.string().refine((value) => ENQUIRY_TYPES.some((type) => type.value === value), copy.errors.enquiry),
  subject: z.string().trim().min(2, copy.errors.subject).max(150, copy.errors.subject),
  message: z.string().trim().min(10, copy.errors.message).max(MESSAGE_MAX, copy.errors.message),
});

export type ContactValues = z.infer<typeof contactSchema>;

export const isEnquiryType = (value: string | null): value is EnquiryType => ENQUIRY_TYPES.some((type) => type.value === value);

export class ContactMessageError extends Error {
  constructor(public code: "rate_limited" | "invalid_email" | "unknown") {
    super(code);
  }
}

export async function sendContactMessage(values: ContactValues) {
  const supabase = browserSupabase();
  const { data: id, error } = await supabase.rpc("submit_contact_message", {
    _name: values.name,
    _email: values.email,
    _phone: values.phone || null,
    _enquiry_type: values.enquiry,
    _subject: values.subject,
    _message: values.message,
  });
  if (error) {
    const hint = (error as { hint?: string }).hint;
    throw new ContactMessageError(hint === "rate_limited" || hint === "invalid_email" ? hint : "unknown");
  }
  track({ name: "generate_lead", params: { lead_source: "contact_form", enquiry: values.enquiry } });
  // The copy to the support inbox. Not awaited for the visitor: the message is saved and admins are notified in the
  // panel whether or not this email goes out.
  void supabase.functions.invoke("send-contact-email", { body: { message_id: id } }).catch(() => undefined);
  return id as string;
}

// "How can we help?" rows pick an enquiry type in the form (they're in a different section, so they talk through a
// window event rather than shared state).
export const ENQUIRY_EVENT = "mentorle:contact-enquiry";
export const chooseEnquiry = (value: EnquiryType) => window.dispatchEvent(new CustomEvent<EnquiryType>(ENQUIRY_EVENT, { detail: value }));
