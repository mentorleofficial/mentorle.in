// Site-wide search and sharing copy: the default title and description, the organisation facts used in structured
// data, and the text of /llms.txt. Page titles and descriptions stay next to each page's metadata.

export const SITE_NAME = "Mentorle";

export const seo = {
  // Homepage title (used as-is, without the "| Mentorle" suffix) and the fallback description.
  defaultTitle: "Mentorle — Fast-track your growth with Industry Insiders",
  description:
    "Mentorle connects you with experienced professionals and industry experts for practical guidance, honest insights, and meaningful conversations.",
  // The shared social preview image (1200×630), used when a page has no image of its own.
  image: { url: "/opengraph-image.jpg", width: 1200, height: 630, alt: "Mentorle: 1:1 mentorship with industry insiders, events and opportunities" },
  // Square logo for search results (Organization schema). The site's own logos are white, for dark backgrounds.
  logo: { url: "/brand/logo-512.webp", width: 512, height: 512 },
  locale: "en_IN",
  language: "en-IN",
  // One line about Mentorle for structured data and /llms.txt.
  organization:
    "Mentorle is an Indian mentorship platform that connects students, graduates and early-career professionals with vetted industry mentors for 1:1 sessions, plus events, summits, student offers and books.",
};

// Breadcrumb labels for pages whose visible title differs from what reads well in a search result trail.
export const breadcrumbHome = "Home";

// /llms.txt: a plain Markdown summary of the site for AI answer engines (llmstxt.org). Sections list the key pages
// with one line each; mentors, events and books are added from the database.
export const llms = {
  summary:
    "Mentorle (mentorle.in) is an Indian mentorship platform run by AltioraEdtech Learning (OPC) Pvt. Ltd. Students, graduates and early-career professionals book 1:1 sessions with vetted industry mentors (resume reviews, mock interviews, career guidance, startup and product advice), join events, summits and weekly masterclasses, claim student offers and buy career books. Mentorle Plus passes add free sessions and member discounts.",
  notes: [
    "Prices are in Indian rupees (INR). Plan prices and benefits change from time to time; the Pricing page always has the current ones.",
    "Mentees book and pay on mentorle.in. Mentors apply and manage their sessions on the mentor platform (platform.mentorle.in).",
    "Mentorle doesn't guarantee jobs, internships, funding or any particular career outcome.",
  ],
  sections: [
    {
      title: "Main pages",
      links: [
        { path: "/", label: "Home", note: "What Mentorle is, upcoming events, featured mentors, plans and FAQs." },
        { path: "/mentors", label: "Find a Mentor", note: "Directory of mentors with filters by domain, experience and session type." },
        { path: "/pricing", label: "Mentorle Plus (Pricing)", note: "The free community tier and the paid passes, with what each includes." },
        { path: "/events", label: "Events & Summits", note: "Mentorle's own events plus a feed of hackathons, meetups and jobs." },
        { path: "/community", label: "Community", note: "Weekly masterclasses, campus opportunities and the open expert hour." },
        { path: "/offers", label: "Student Offers", note: "Free and discounted tools and services for students, with how to claim each." },
        { path: "/books", label: "Mentorle Books", note: "Career and skills books in e-book and paperback, with member discounts." },
      ],
    },
    {
      title: "For mentors and partners",
      links: [
        { path: "/become-a-mentor", label: "Become a Mentor", note: "How mentoring on Mentorle works, tiers, and how to apply." },
        { path: "/enterprise", label: "Universities & Enterprise", note: "Campus summits, alumni mentoring and employee upskilling." },
        { path: "/speaker-hub", label: "Speaker Hub", note: "Book founders and industry leaders as speakers for events." },
      ],
    },
    {
      title: "Company and policies",
      links: [
        { path: "/about", label: "About Mentorle", note: "Who runs Mentorle, the vision and what it does." },
        { path: "/contact", label: "Contact", note: "Support email, phone, office address and the contact form." },
        { path: "/privacy", label: "Privacy Policy", note: "How personal data is collected and used (DPDP Act notice)." },
        { path: "/terms", label: "Terms & Conditions", note: "Terms for using Mentorle." },
        { path: "/cancellation-and-refund-policy", label: "Cancellation and Refund Policy", note: "Cancellations and refunds for sessions, passes and events." },
        { path: "/mentor-terms", label: "Mentor Terms & Conditions", note: "Terms mentors accept when they apply." },
        { path: "/community-guidelines", label: "Community Guidelines", note: "How members are expected to behave." },
      ],
    },
  ],
  mentorsTitle: "Mentors",
  eventsTitle: "Events",
  booksTitle: "Books",
};
