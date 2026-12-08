"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { z } from "zod";
import { useAuthModal } from "@/components/auth/AuthModalContext";
import { AuthHeading, AuthStep, VerifyEmailStep } from "@/components/auth/AuthStep";
import { BookCover } from "@/components/books/BookCover";
import { PhoneField } from "@/components/forms/PhoneField";
import { Checkbox, FormAlert, PasswordField, SelectField, SubmitButton, TextField, outlineButtonClasses } from "@/components/forms/fields";
import { buttonClasses } from "@/components/ui/ButtonLink";
import { authCopy, authErrors } from "@/data/auth";
import { ORDERS_PATH, bookDialogCopy as copy, formatLabel, INDIAN_STATES, priceOf, type Book, type BookFormatOption } from "@/data/books";
import { formatRupees } from "@/data/payments";
import { useAuth } from "@/lib/auth/AuthProvider";
import { loginSchema, signupSchema, validPhone } from "@/lib/auth/schema";
import { authService } from "@/lib/auth/service";
import { AuthError } from "@/lib/auth/types";
import { fetchMyPrice, type MyPrice } from "@/lib/books/service";
import { useZodForm } from "@/lib/forms/useZodForm";
import { CheckoutError, startCheckout } from "@/lib/payments/checkout";
import { PolicyNote } from "@/components/payments/PolicyNote";

type Step = "details" | "account" | "login" | "verify" | "checkout";

// The book in the site modal: details (format choice and price) → an account if needed (created right here, with
// the email code, or log in) → checkout (contact, address for a paperback, the order summary priced by the server)
// → Cashfree. Students who aren't signed in never leave the dialog.
export function BookFlow({ book }: { book: Book | null }) {
  const { stepBack } = useAuthModal();
  const { status, user } = useAuth();
  const [step, setStep] = useState<Step>("details");
  const [formatId, setFormatId] = useState(book?.formats[0]?.id ?? "");
  const [email, setEmail] = useState("");

  if (!book) return <Unavailable />;
  const option = book.formats.find((item) => item.id === formatId) ?? book.formats[0];
  const back = (to: Step) => {
    stepBack();
    setStep(to);
  };

  if (step === "account") return <AccountStep onCreated={(address) => { setEmail(address); setStep("verify"); }} onLogin={(address) => { setEmail(address); setStep("login"); }} onBack={() => back("details")} />;
  if (step === "login") return <LoginStep initialEmail={email} onDone={() => setStep("checkout")} onUnverified={(address) => { setEmail(address); setStep("verify"); }} onCreate={() => back("account")} />;
  if (step === "verify") return <VerifyEmailStep key="verify" email={email} onVerified={() => setStep("checkout")} onEdit={() => back("account")} />;
  if (step === "checkout" && status === "signed-in" && user)
    return <CheckoutStep key={option.id} book={book} option={option} onBack={() => back("details")} />;
  return <DetailsStep book={book} option={option} onFormat={setFormatId} onBuy={() => setStep(status === "signed-in" ? "checkout" : "account")} />;
}

function Unavailable() {
  return (
    <AuthStep>
      <AuthHeading title={copy.details.unavailable} />
    </AuthStep>
  );
}

const Eyebrow = ({ children }: { children: React.ReactNode }) => (
  <p className="flex items-center gap-2.5 text-sm text-ink">
    <span className="size-2 bg-brand" aria-hidden />
    {children}
  </p>
);

// ---------- details ----------
function DetailsStep({ book, option, onFormat, onBuy }: { book: Book; option: BookFormatOption; onFormat: (id: string) => void; onBuy: () => void }) {
  const { titleId } = useAuthModal();
  const { status } = useAuth();
  const [myPrice, setMyPrice] = useState<MyPrice | null>(null);

  // Signed in: the server's price for this student (their member discount included).
  useEffect(() => {
    if (status !== "signed-in") return;
    let live = true;
    fetchMyPrice(option.id).then((price) => live && setMyPrice(price), () => undefined);
    return () => {
      live = false;
    };
  }, [status, option.id]);

  const standard = priceOf(option);
  const member = priceOf(option, true);
  const isMember = myPrice?.discountLabel === "member";
  const shown = myPrice && myPrice.unitPrice < standard.price ? myPrice.unitPrice : standard.price;
  const d = copy.details;

  return (
    <AuthStep>
      <div className="grid gap-8 text-left sm:grid-cols-[11rem_minmax(0,1fr)] md:grid-cols-[13.5rem_minmax(0,1fr)] md:gap-10">
        <div className="mx-auto w-[10rem] sm:mx-0 sm:w-full">
          {/* The page's largest image (LCP): load it straight away. */}
          <BookCover url={book.coverUrl} title={book.title} sizes="14rem" priority />
        </div>
        <div className="min-w-0">
          {book.category && <Eyebrow>{book.category.label}</Eyebrow>}
          <h1 id={titleId} className="mt-3 text-[1.75rem] leading-tight font-medium text-ink md:text-[2rem]">
            {book.title}
          </h1>
          <p className="mt-2 text-base text-ink-soft">
            {d.by}{" "}
            {book.author.mentorSlug ? (
              <Link href={`/mentors/${book.author.mentorSlug}`} className="font-medium text-ink underline underline-offset-2 hover:text-brand-dark">
                {book.author.name}
              </Link>
            ) : (
              <span className="text-ink">{book.author.name}</span>
            )}
          </p>
          {book.description && <p className="mt-4 text-base leading-snug text-ink/85">{book.description}</p>}

          <fieldset className="mt-6">
            <legend className="text-sm font-medium text-ink">{d.chooseFormat}</legend>
            <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
              {book.formats.map((item) => {
                const price = priceOf(item);
                const active = item.id === option.id;
                return (
                  <label
                    key={item.id}
                    className={`flex cursor-pointer flex-col gap-1 border p-4 transition-colors duration-300 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand ${active ? "border-brand bg-[#fff6f2]" : "border-[#cbcbcb] hover:border-ink/50"}`}
                  >
                    <span className="flex items-center gap-2.5">
                      {/* Drawn by us (like Checkbox), not the browser's radio, so the selected dot shows the same everywhere. */}
                      <span className="relative flex size-4 shrink-0">
                        <input
                          type="radio"
                          name={`format-${book.id}`}
                          value={item.id}
                          checked={active}
                          onChange={() => onFormat(item.id)}
                          className={`size-4 cursor-pointer appearance-none rounded-full border bg-white transition-colors focus-visible:outline-none ${active ? "border-brand" : "border-[#9a9a9a]"}`}
                        />
                        <span aria-hidden className={`pointer-events-none absolute inset-1 rounded-full bg-brand transition-transform duration-200 ${active ? "scale-100" : "scale-0"}`} />
                      </span>
                      <span className="text-base font-medium text-ink">{formatLabel[item.format]}</span>
                    </span>
                    <span className="flex items-baseline gap-2 pl-[1.625rem]">
                      <span className="text-lg text-ink tabular-nums">{formatRupees(price.price)}</span>
                      {price.discount > 0 && <s className="text-sm text-muted tabular-nums">{formatRupees(price.mrp)}</s>}
                    </span>
                    <span className="pl-[1.625rem] text-xs text-ink-soft">
                      {item.format === "ebook" ? d.instant : item.shippingFee > 0 ? d.shipping(formatRupees(item.shippingFee)) : d.freeShipping}
                      {item.gstPercent > 0 ? ` · ${d.gst(item.gstPercent)}` : ""}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          {isMember ? (
            <p className="mt-4 text-sm text-ink-soft">{d.youAreMember}</p>
          ) : (
            member.member && (
              <p className="mt-4 text-sm text-ink-soft">
                {d.memberPrice(formatRupees(member.price), member.discount)}{" "}
                <Link href="/pricing" className="font-medium text-ink underline underline-offset-2 hover:text-brand-dark">
                  {d.memberLink}
                </Link>
              </p>
            )
          )}

          <button type="button" onClick={onBuy} className={buttonClasses("brand", "mt-6 h-12 w-full gap-2 text-base sm:w-auto sm:px-7")}>
            {d.buy(formatRupees(shown))}
          </button>
        </div>
      </div>
    </AuthStep>
  );
}

// ---------- account (signed out) ----------
const accountSchema = signupSchema.omit({ dateOfBirth: true });

function AccountStep({ onCreated, onLogin, onBack }: { onCreated: (email: string) => void; onLogin: (email: string) => void; onBack: () => void }) {
  const a = copy.account;
  const form = useZodForm(accountSchema, { fullName: "", email: "", phone: "", password: "", terms: false }, "book-account");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const fields = authCopy.fields;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    const values = form.submit();
    if (!values) return;
    setBusy(true);
    try {
      if (await authService.checkEmailExists(values.email)) {
        form.setError("email", a.emailTaken);
        return;
      }
      await authService.signUp({ email: values.email, password: values.password, full_name: values.fullName, phone: values.phone, date_of_birth: "", terms_accepted_at: new Date().toISOString() });
      onCreated(values.email.trim());
    } catch (caught) {
      const code = caught instanceof AuthError ? caught.code : "unknown";
      if (code === "email_taken") form.setError("email", a.emailTaken);
      else if (code === "weak_password") form.setError("password", authErrors.weakPassword);
      else setError(code === "rate_limited" ? authErrors.rateLimited : authErrors.generic);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthStep>
      <AuthHeading title={a.title}>{a.subtitle}</AuthHeading>
      <form noValidate onSubmit={submit} className="mx-auto mt-8 flex w-full max-w-[22rem] flex-col gap-3 text-left">
        <TextField {...form.field("fullName")} label={fields.fullName} labelHidden autoComplete="name" value={form.values.fullName} onChange={(e) => form.setValue("fullName", e.target.value)} />
        <TextField {...form.field("email")} label={fields.email} labelHidden type="email" autoComplete="email" value={form.values.email} onChange={(e) => form.setValue("email", e.target.value)} />
        <PhoneField {...form.field("phone")} label={fields.phone} countryLabel={fields.country} labelHidden value={form.values.phone} onChange={(value) => form.setValue("phone", value)} />
        <PasswordField
          {...form.field("password")}
          label={fields.password}
          labelHidden
          autoComplete="new-password"
          showLabel={fields.showPassword}
          hideLabel={fields.hidePassword}
          hint={authCopy.signup.passwordHint}
          value={form.values.password}
          onChange={(e) => form.setValue("password", e.target.value)}
        />
        <Checkbox {...form.field("terms")} className="mt-1" checked={form.values.terms} onChange={(e) => form.setValue("terms", e.target.checked)}>
          {a.terms.before}{" "}
          <Link href="/terms" target="_blank" className="font-semibold underline underline-offset-2 hover:text-brand-dark">
            {a.terms.terms}
          </Link>{" "}
          {a.terms.and}{" "}
          <Link href="/privacy" target="_blank" className="font-semibold underline underline-offset-2 hover:text-brand-dark">
            {a.terms.privacy}
          </Link>
        </Checkbox>
        <FormAlert>{error}</FormAlert>
        <SubmitButton loading={busy} loadingLabel={a.continuing} className="mt-1">
          {a.continue}
        </SubmitButton>
      </form>
      <p className="mt-6 text-sm text-ink">
        {a.haveAccount}{" "}
        <button type="button" onClick={() => onLogin(form.values.email.trim())} className="font-semibold underline-offset-4 hover:underline">
          {a.logIn}
        </button>
        <span aria-hidden className="mx-2 text-muted">
          ·
        </span>
        <button type="button" onClick={onBack} className="font-semibold underline-offset-4 hover:underline">
          {copy.checkout.back}
        </button>
      </p>
    </AuthStep>
  );
}

function LoginStep({ initialEmail, onDone, onUnverified, onCreate }: { initialEmail: string; onDone: () => void; onUnverified: (email: string) => void; onCreate: () => void }) {
  const a = copy.account;
  const form = useZodForm(loginSchema, { email: initialEmail, password: "" }, "book-login");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const fields = authCopy.fields;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    const values = form.submit();
    if (!values) return;
    setBusy(true);
    try {
      const session = await authService.signInWithPassword(values);
      if (session.user.role !== "mentee") {
        await authService.signOut().catch(() => undefined);
        setError(copy.checkout.mentorAccount);
        return;
      }
      onDone();
    } catch (caught) {
      const code = caught instanceof AuthError ? caught.code : "unknown";
      if (code === "email_not_confirmed") onUnverified(values.email.trim());
      else setError(code === "invalid_credentials" ? authErrors.credentials : code === "rate_limited" ? authErrors.rateLimited : authErrors.generic);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthStep>
      <AuthHeading title={a.loginTitle}>{a.loginSubtitle}</AuthHeading>
      <form noValidate onSubmit={submit} className="mx-auto mt-8 flex w-full max-w-[22rem] flex-col gap-3 text-left">
        <TextField {...form.field("email")} label={fields.email} labelHidden type="email" autoComplete="email" value={form.values.email} onChange={(e) => form.setValue("email", e.target.value)} />
        <PasswordField
          {...form.field("password")}
          label={fields.password}
          labelHidden
          autoComplete="current-password"
          showLabel={fields.showPassword}
          hideLabel={fields.hidePassword}
          value={form.values.password}
          onChange={(e) => form.setValue("password", e.target.value)}
        />
        <FormAlert>{error}</FormAlert>
        <SubmitButton loading={busy} loadingLabel={a.continuing} className="mt-1">
          {a.logInCta}
        </SubmitButton>
      </form>
      <p className="mt-6 text-sm text-ink">
        {a.newHere}{" "}
        <button type="button" onClick={onCreate} className="font-semibold underline-offset-4 hover:underline">
          {a.createAccount}
        </button>
      </p>
    </AuthStep>
  );
}

// ---------- checkout ----------
const e = copy.errors;
const tenDigits = (value: string) => value.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "").length === 10;
const contactShape = { name: z.string().trim().min(2, e.name).max(100, e.name), phone: z.string().trim().refine(validPhone, e.phone) };
const ebookSchema = z.object(contactShape);
const paperbackSchema = z.object({
  ...contactShape,
  shipName: z.string().trim().min(2, e.name).max(100, e.name),
  shipPhone: z.string().trim().refine(tenDigits, e.phone),
  line1: z.string().trim().min(3, e.line1).max(200, e.line1),
  line2: z.string().trim().max(200),
  city: z.string().trim().min(2, e.city).max(80, e.city),
  state: z.string().refine((value) => INDIAN_STATES.includes(value), e.state),
  pincode: z.string().trim().regex(/^[1-9]\d{5}$/, e.pincode),
});

function CheckoutStep({ book, option, onBack }: { book: Book; option: BookFormatOption; onBack: () => void }) {
  const { titleId } = useAuthModal();
  const { user, profile } = useAuth();
  const c = copy.checkout;
  const paperback = option.format === "paperback";
  const phone = (profile as { phone?: string | null } | null)?.phone ?? "";
  const form = useZodForm(paperbackSchema, { name: user?.full_name ?? "", phone, shipName: user?.full_name ?? "", shipPhone: phone.replace(/\D/g, "").slice(-10), line1: "", line2: "", city: "", state: "", pincode: "" }, "book-checkout");
  const contactForm = useZodForm(ebookSchema, { name: user?.full_name ?? "", phone }, "book-checkout");
  const active = paperback ? form : contactForm;
  const [price, setPrice] = useState<MyPrice | null>(null);
  const [priceError, setPriceError] = useState(false);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState<{ text: string; orders?: boolean } | null>(null);

  useEffect(() => {
    let live = true;
    fetchMyPrice(option.id).then(
      (value) => live && setPrice(value),
      () => live && setPriceError(true),
    );
    return () => {
      live = false;
    };
  }, [option.id]);

  const pay = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    const values = active.submit();
    if (!values) return;
    setPaying(true);
    try {
      const v = values as z.infer<typeof paperbackSchema>;
      await startCheckout({
        kind: "order",
        formatId: option.id,
        contact: { name: v.name, phone: v.phone },
        shipping: paperback ? { name: v.shipName, phone: v.shipPhone, line1: v.line1, line2: v.line2, city: v.city, state: v.state, pincode: v.pincode } : null,
      });
    } catch (caught) {
      const code = caught instanceof CheckoutError ? caught.code : undefined;
      if (code === "already_owned") setError({ text: copy.details.owned, orders: true });
      else if (code === "NOT_MENTEE") setError({ text: c.mentorAccount });
      else setError({ text: caught instanceof CheckoutError ? caught.message : e.generic });
      setPaying(false);
    }
  };

  const f = (name: keyof z.infer<typeof paperbackSchema>) => ({ ...form.field(name), value: String(form.values[name] ?? ""), onChange: (event: React.ChangeEvent<HTMLInputElement>) => form.setValue(name, event.target.value) });

  return (
    <AuthStep>
      <div className="text-left">
        <Eyebrow>{book.title}</Eyebrow>
        <h1 id={titleId} className="mt-3 text-[1.75rem] leading-tight font-medium text-ink md:text-[2rem]">
          {c.title}
        </h1>
        <form noValidate onSubmit={pay} className="mt-6 grid gap-8 md:grid-cols-[minmax(0,1fr)_17.5rem]">
          <div className="flex min-w-0 flex-col gap-4">
            <h2 className="text-lg font-medium text-ink">{c.contact}</h2>
            <TextField {...active.field("name")} label={c.name} autoComplete="name" value={active.values.name} onChange={(event) => active.setValue("name", event.target.value)} />
            <TextField id="book-checkout-email" label={c.email} type="email" value={user?.email ?? ""} readOnly disabled />
            <PhoneField {...active.field("phone")} label={c.phone} countryLabel={authCopy.fields.country} value={active.values.phone} onChange={(value) => active.setValue("phone", value)} />
            {paperback && (
              <>
                <h2 className="mt-3 text-lg font-medium text-ink">{c.address}</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextField {...f("shipName")} label={c.shipName} autoComplete="shipping name" />
                  <TextField {...f("shipPhone")} label={c.shipPhone} type="tel" inputMode="numeric" autoComplete="shipping tel" />
                </div>
                <TextField {...f("line1")} label={c.line1} autoComplete="shipping address-line1" />
                <TextField {...f("line2")} label={c.line2} labelSuffix={c.line2Suffix} autoComplete="shipping address-line2" />
                <div className="grid gap-4 sm:grid-cols-[1fr_1fr_8rem]">
                  <TextField {...f("city")} label={c.city} autoComplete="shipping address-level2" />
                  <SelectField {...form.field("state")} label={c.state} placeholder={c.choose} options={INDIAN_STATES.map((state) => ({ value: state, label: state }))} value={form.values.state} onChange={(value) => form.setValue("state", value)} />
                  <TextField {...f("pincode")} label={c.pincode} inputMode="numeric" autoComplete="shipping postal-code" maxLength={6} />
                </div>
              </>
            )}
          </div>

          <aside aria-label={c.summary} className="h-fit border border-[#cbcbcb] bg-surface p-5">
            <h2 className="text-lg font-medium text-ink">{c.summary}</h2>
            <div className="mt-4 flex gap-3">
              <span className="w-12 shrink-0">
                <BookCover url={book.coverUrl} title={book.title} sizes="3rem" />
              </span>
              <p className="min-w-0 text-sm leading-snug text-ink">
                {book.title}
                <span className="mt-1 block text-xs text-ink-soft">
                  {formatLabel[option.format]} · {c.copy}
                </span>
              </p>
            </div>
            {price ? (
              <dl className="mt-5 space-y-2 border-t border-[#cbcbcb] pt-4 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-soft">{c.mrp}</dt>
                  <dd className="text-ink tabular-nums">{formatRupees(price.mrp)}</dd>
                </div>
                {price.discountPercent > 0 && (
                  <div className="flex justify-between gap-3">
                    <dt className="text-ink-soft">{price.discountLabel === "member" ? c.memberDiscount(price.discountPercent) : c.discount(price.discountPercent)}</dt>
                    <dd className="text-brand-dark tabular-nums">−{formatRupees(price.mrp - price.unitPrice)}</dd>
                  </div>
                )}
                {price.gstAmount > 0 && (
                  <div className="flex justify-between gap-3">
                    <dt className="text-ink-soft">{c.gst(price.gstPercent)}</dt>
                    <dd className="text-ink tabular-nums">{formatRupees(price.gstAmount)}</dd>
                  </div>
                )}
                {paperback && (
                  <div className="flex justify-between gap-3">
                    <dt className="text-ink-soft">{c.shipping}</dt>
                    <dd className="text-ink tabular-nums">{price.shippingFee > 0 ? formatRupees(price.shippingFee) : c.free}</dd>
                  </div>
                )}
                <div className="flex justify-between gap-3 border-t border-[#cbcbcb] pt-3 text-base font-medium">
                  <dt className="text-ink">{c.total}</dt>
                  <dd className="text-ink tabular-nums">{formatRupees(price.total)}</dd>
                </div>
              </dl>
            ) : (
              <p className="mt-5 border-t border-[#cbcbcb] pt-4 text-sm text-ink-soft" role="status">
                {priceError ? copy.details.unavailable : "…"}
              </p>
            )}
            <p className="mt-4 text-xs leading-snug text-ink-soft">{paperback ? c.paperbackNote : c.ebookNote}</p>
          </aside>

          <div className="md:col-span-2">
            {error && (
              <FormAlert>
                {error.text}{" "}
                {error.orders && (
                  <Link href={ORDERS_PATH} className="font-semibold underline underline-offset-2">
                    {copy.details.openOrders}
                  </Link>
                )}
              </FormAlert>
            )}
            <div className="mt-3 flex flex-col-reverse gap-3 sm:flex-row sm:items-center">
              <button type="button" onClick={onBack} disabled={paying} className={outlineButtonClasses("h-12")}>
                {c.back}
              </button>
              <SubmitButton loading={paying} loadingLabel={c.paying} disabled={!price} className="h-12 sm:min-w-[14rem]">
                {price ? c.pay(formatRupees(price.total)) : c.pay("…")}
              </SubmitButton>
              <p className="text-xs leading-snug text-ink-soft sm:ml-2">
                {c.note} <PolicyNote />
              </p>
            </div>
          </div>
        </form>
      </div>
    </AuthStep>
  );
}
