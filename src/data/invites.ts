// "Invitations" (/invites): invite-only sessions a mentor has invited the signed-in mentee to book. No Figma:
// built from My sessions (header band, bordered cards) and the mentor profile's session cards (logged in
// SPEC-VS-DESIGN, IN rows). Placeholder copy (IN1) until the client reviews it.

export const invitesCopy = {
  eyebrow: "Your account",
  title: "Invitations",
  subtitle: "Sessions mentors have invited you to. Only invited mentees can book them.",
  loading: "Loading your invitations…",
  error: "Couldn’t load your invitations. Please try again.",
  retry: "Try again",
  chip: { invited: "Invited", booked: "Booked" },
  invitedOn: (date: string) => `Invited ${date}`,
  by: "from",
  bookedNote: "You’ve booked this. You can book it again whenever you like.",
  bookAgain: "Book again",
  // Groups (the mentor set the dates; placeholder copy, GR rows in SPEC-VS-DESIGN)
  group: {
    joined: "Joined",
    length: (n: number, minutes: number) => `Group · ${n} × ${minutes} min`,
    next: (date: string) => `Next session ${date}`,
    nextLabel: "Starts",
    total: (price: string) => `${price} for the upcoming sessions`,
    join: "See dates & join",
    joinedNote: "You’ve joined this group. Your sessions are in My sessions.",
    none: "This group has no upcoming dates.",
  },
  viewMentor: "View mentor",
  viewSessions: "View my sessions",
  empty: {
    title: "No invitations yet",
    body: "When a mentor invites you to a private session, it shows up here and you’ll get an email.",
    cta: "Find a mentor",
  },
  gate: {
    signedOut: {
      title: "Log in to see your invitations",
      body: "Use the email address the invitation was sent to.",
      login: "Log in",
      signup: "Create an account",
    },
    finishProfile: { title: "Finish your profile", body: "Complete your profile to book the sessions you’ve been invited to.", cta: "Finish your profile" },
  },
  // My sessions banner.
  banner: {
    text: (n: number) => (n === 1 ? "A mentor has invited you to book a session." : `Mentors have invited you to book ${n} sessions.`),
    cta: "See invitations",
  },
};
