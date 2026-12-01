"use client";

import { useEffect, useRef, useState } from "react";
import { PhoneField } from "@/components/forms/PhoneField";
import { FormAlert, Spinner, SelectField, TextAreaField, TextField, outlineButtonClasses } from "@/components/forms/fields";
import { buttonClasses } from "@/components/ui/ButtonLink";
import { contactPage, ENQUIRY_TYPES, type EnquiryType } from "@/data/contact";
import { company } from "@/data/site";
import { useAuth } from "@/lib/auth/AuthProvider";
import { ContactMessageError, contactSchema, ENQUIRY_EVENT, isEnquiryType, MESSAGE_MAX, sendContactMessage } from "@/lib/contact/form";
import { useZodForm } from "@/lib/forms/useZodForm";

const copy = contactPage.form;
const f = copy.fields;
const EMPTY = { name: "", email: "", phone: "", enquiry: "", subject: "", message: "" };
const OPTIONS = ENQUIRY_TYPES.map(({ value, label }) => ({ value, label }));

// "Send Us a Message": validated like the other site forms, saved on the platform (Admin → Messages) and copied to
// support@mentorle.in. The enquiry type can arrive from ?enquiry=… (e.g. a link from another page) or from a
// "How can we help?" row below. Signed-in visitors start with their name and email.
export function ContactForm() {
  const { status, user } = useAuth();
  const form = useZodForm(contactSchema, EMPTY, "contact");
  const [sending, setSending] = useState(false);
  const [formError, setFormError] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const prefilled = useRef(false);
  const field = form.field;
  const { setValue } = form;

  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("enquiry");
    if (isEnquiryType(fromUrl)) queueMicrotask(() => setValue("enquiry", fromUrl));
    const pick = (event: Event) => {
      setSentTo(null);
      setValue("enquiry", (event as CustomEvent<EnquiryType>).detail);
      document.getElementById(copy.id)?.scrollIntoView({ behavior: "smooth", block: "start" });
      // Focus without a second scroll, so the smooth scroll isn't cut short.
      document.getElementById("contact-name")?.focus({ preventScroll: true });
    };
    window.addEventListener(ENQUIRY_EVENT, pick);
    return () => window.removeEventListener(ENQUIRY_EVENT, pick);
    // setValue only writes state, so registering once is enough.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (status !== "signed-in" || !user || prefilled.current) return;
    prefilled.current = true;
    queueMicrotask(() => {
      if (!form.values.name) form.setValue("name", user.full_name ?? "");
      if (!form.values.email) form.setValue("email", user.email ?? "");
    });
  }, [status, user, form]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (sending) return;
    setFormError("");
    const values = form.submit();
    if (!values) return;
    setSending(true);
    try {
      await sendContactMessage(values);
      setSentTo(values.email);
      for (const name of ["subject", "message"] as const) form.setValue(name, "");
      document.getElementById(copy.id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (error) {
      const code = error instanceof ContactMessageError ? error.code : "unknown";
      if (code === "invalid_email") form.setError("email", copy.errors.email);
      else setFormError(code === "rate_limited" ? copy.failed.rateLimited : copy.failed.unknown(company.support));
    } finally {
      setSending(false);
    }
  };

  return (
    <div>
      <h2 id={copy.id} className="scroll-mt-28 text-[1.625rem] leading-tight font-medium text-ink md:text-[2rem]">
        {copy.title}
      </h2>
      <p className="mt-3 text-base leading-relaxed text-ink/85">{copy.description}</p>

      {sentTo ? (
        <div role="status" className="mt-8 animate-[auth-step-in_300ms_ease-out] border border-line bg-white p-6 motion-reduce:animate-none md:p-8">
          <p className="flex items-center gap-3 text-xl font-medium text-ink md:text-2xl">
            <span className="grid size-8 shrink-0 place-items-center bg-[#fff0ea] text-brand" aria-hidden>
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" className="size-4">
                <path d="M3.5 8.5l3 3 6-7" />
              </svg>
            </span>
            {copy.sent.title}
          </p>
          <p className="mt-3 text-base leading-relaxed text-ink/85">{copy.sent.body(sentTo)}</p>
          <button type="button" onClick={() => setSentTo(null)} className={outlineButtonClasses("mt-6")}>
            {copy.sent.again}
          </button>
        </div>
      ) : (
        <form noValidate onSubmit={(event) => void submit(event)} className="mt-8 grid gap-5 sm:grid-cols-2" aria-labelledby={copy.id}>
          <TextField {...field("name")} label={f.name} autoComplete="name" value={form.values.name} onChange={(e) => form.setValue("name", e.target.value)} />
          <TextField {...field("email")} label={f.email} type="email" autoComplete="email" value={form.values.email} onChange={(e) => form.setValue("email", e.target.value)} />
          <PhoneField {...field("phone")} label={`${f.phone} ${f.phoneSuffix}`} countryLabel={f.country} value={form.values.phone} onChange={(value) => form.setValue("phone", value)} />
          <SelectField
            {...field("enquiry")}
            label={f.enquiry}
            placeholder={f.enquiryPlaceholder}
            options={OPTIONS}
            value={form.values.enquiry}
            onChange={(value) => form.setValue("enquiry", value)}
          />
          <TextField {...field("subject")} label={f.subject} className="sm:col-span-2" value={form.values.subject} onChange={(e) => form.setValue("subject", e.target.value)} />
          <TextAreaField
            {...field("message")}
            label={f.message}
            className="sm:col-span-2"
            rows={6}
            maxLength={MESSAGE_MAX}
            value={form.values.message}
            onChange={(e) => form.setValue("message", e.target.value)}
          />
          {formError && (
            <div className="sm:col-span-2">
              <FormAlert>{formError}</FormAlert>
            </div>
          )}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 sm:col-span-2">
            <button type="submit" disabled={sending} className={buttonClasses("brand", "gap-2 disabled:opacity-70")}>
              {sending && <Spinner />}
              {sending ? copy.sending : copy.submit}
            </button>
            <p className="text-sm text-ink-soft">{copy.note}</p>
          </div>
        </form>
      )}
    </div>
  );
}
