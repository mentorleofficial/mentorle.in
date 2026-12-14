// After Cashfree checkout (/payments/status): confirming the payment and what it bought. No Figma: the account
// pages' dark band and bordered notice (logged in SPEC-VS-DESIGN, PY rows).

// The line under every checkout button (and the pricing terms line): payment gateways expect the refund policy to be
// visible where people pay.
export const policyNoteCopy = {
  before: "By paying, you agree to our",
  terms: { label: "Terms & Conditions", href: "/terms" },
  and: "and",
  refund: { label: "Cancellation and Refund Policy", href: "/cancellation-and-refund-policy" },
};

export const paymentCopy = {
  eyebrow: "Payment",
  title: "Your payment",
  subtitle: "We confirm it with Cashfree and set everything up for you.",
  checking: "Confirming your payment…",
  slow: "This is taking longer than usual. You can leave this page: we’ll finish setting things up and email you.",
  missing: { title: "No payment to show", body: "Open this page from the link after checkout.", cta: "Go to My sessions" },
  signedOut: { title: "Log in to see your payment", body: "Log in with the account you paid from.", login: "Log in", signup: "Create an account" },
  error: { title: "Couldn’t check the payment", body: "Please try again in a moment.", retry: "Check again" },
  failed: { title: "The payment didn’t go through", body: "Nothing was charged, or it will be refunded automatically by your bank.", retry: "Try again" },
  refund: {
    title: "We couldn’t book that time",
    body: (amount: string) => `Someone else booked it while you were paying. Your ${amount} will be refunded, and the Mentorle team has been told.`,
    cta: "Pick another time",
    courseTitle: "We couldn’t book your course",
    courseBody: (amount: string) => `One of the times was booked by someone else while you were paying, so none of the sessions were booked. Your ${amount} will be refunded, and the Mentorle team has been told.`,
    courseCta: "Pick your times again",
    groupTitle: "We couldn’t add you to the group",
    groupBody: (amount: string) => `Nothing was booked. Your ${amount} will be refunded, and the Mentorle team has been told.`,
    groupCta: "Back to your invitations",
  },
  session: { title: "You’re booked", body: "We’ve emailed you and your mentor the details and the meeting link.", cta: "Go to My sessions" },
  course: {
    title: "Your course is booked",
    detail: (title: string, n: number, first: string) => `${title}: ${n} sessions, starting ${first}.`,
    body: "We’ve emailed you every session with the meeting link and a calendar file.",
    cta: "Go to My sessions",
  },
  group: {
    title: "You’ve joined the group",
    detail: (title: string, n: number, first: string) => `${title}: ${n} sessions, starting ${first}.`,
    body: "We’ve emailed you every session with the meeting link and a calendar file.",
    cta: "Go to My sessions",
  },
  event: { title: "You’re registered", body: "We’ll send you the details before the event.", cta: "Back to the event" },
  membership: { title: (plan: string) => `Welcome to ${plan}`, body: (until: string) => `Your pass is active until ${until}.`, cta: "Find a mentor", account: "See your plan" },
  order: {
    title: (orderNumber: string) => `Order ${orderNumber} confirmed`,
    ebook: "Your e-book is ready to download in My orders, and we’ve emailed you the receipt.",
    paperback: "We’ve emailed you the receipt and will send the tracking link once your book is dispatched.",
    cta: "Go to My orders",
    more: "Browse more books",
  },
  paid: (amount: string) => `Paid ${amount}`,
};

// Whole rupees without decimals (₹500); otherwise two places (₹3,773.70).
export const formatRupees = (amount: number) => `₹${amount.toLocaleString("en-IN", { minimumFractionDigits: amount % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
