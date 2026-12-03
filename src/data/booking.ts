// Booking dialog on mentor profiles (/mentors/<slug>, "Book a Session" on a session card). No Figma: built in the
// auth dialogs' style (logged in SPEC-VS-DESIGN, BK rows). Times are always IST, like the platform.

export const bookingCopy = {
  close: "Close",
  pick: {
    title: "Pick a time",
    subtitle: (mentor: string) => `Book a session with ${mentor}.`,
    timezone: "All times are in IST",
    loading: "Finding open times…",
    empty: "No open times in the next 90 days. Check back soon.",
    error: "Couldn’t load open times. Please try again.",
    retry: "Try again",
    chooseDay: "Choose a day to see open times.",
    times: (day: string) => `Open times on ${day}`,
    previousMonth: "Previous month",
    nextMonth: "Next month",
    weekdays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    next: "Continue",
  },
  confirm: {
    title: "Confirm your session",
    notesLabel: "What would you like to discuss? (optional)",
    notesPlaceholder: "A line or two helps the mentor prepare.",
    submit: "Confirm Booking",
    submitting: "Booking…",
    back: "Change time",
    signIn: "Create a free account or log in to book. We’ll bring you back to this time.",
    signInCta: "Sign up to book",
    finishProfile: "Finish your profile to book. It takes about two minutes.",
    finishProfileCta: "Finish your profile",
    mentorAccount: "Mentor and admin accounts can’t book sessions.",
    // Paid offerings
    price: "Price",
    memberPrice: (plan: string, percent: number) => `${plan} price (${percent}% off)`,
    total: "You pay",
    pay: (amount: string) => `Pay ${amount} & book`,
    paying: "Opening checkout…",
    payNote: "You’ll pay securely on Cashfree. We hold this time for 15 minutes while you pay.",
    howToPay: "How would you like to book?",
    useFree: (left: number) => `Use a free session (${left} left)`,
    payInstead: (amount: string) => `Pay ${amount}`,
    freeNote: (plan: string) => `Included with your ${plan}.`,
    bookFree: "Book with a free session",
  },
  done: {
    title: "You’re booked",
    subtitle: (mentor: string) => `We’ve emailed you and ${mentor} the details.`,
    join: "Meeting link",
    copy: "Copy link",
    copied: "Copied",
    calendar: "Add to Google Calendar",
    close: "Done",
    sessions: "View my sessions",
  },
  // Placeholder copy (BK9): only the mentor or a Mentorle admin cancels or reschedules a session.
  rules: ["Booked times are final: sessions can’t be cancelled or rescheduled from your account.", "If something comes up, your mentor or the Mentorle team can move or cancel it."],
  errors: {
    taken: "That time was just taken. Please pick another.",
    generic: "Couldn’t book this session. Please try again.",
  },
  // The offering changed since the mentor page loaded (read again when the dialog opens).
  live: {
    priceChanged: (price: string) => `The price of this session has changed. It’s now ${price}.`,
    gone: { title: "Session not available", body: "The mentor isn’t offering this session any more. Have a look at their other sessions.", close: "Back to the profile" },
  },
  // Session cards
  card: {
    unavailable: "Not taking bookings yet",
  },
};
