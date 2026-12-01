import type { ImageAsset } from "@/data/home";
import { company, socialLinks, YOUTUBE_URL } from "@/data/site";

// /contact. No Figma: copy and rough layout from the wireframe (mentorle-context/contact (1).html), built in the
// site's patterns. The form saves the message on the platform (Admin → Messages, with a bell notification) and copies
// it to support@mentorle.in with Reply-To set to the sender (the wireframe opened an email draft instead).

export const ENQUIRY_TYPES = [
  {
    value: "students",
    label: "Students & Learners",
    description: "Need assistance with your account, mentorship bookings, career guidance or platform access? Connect with our support team.",
  },
  {
    value: "mentors",
    label: "Mentors & Industry Professionals",
    description: "Interested in sharing your experience, mentoring emerging talent or contributing to the Mentorle ecosystem? Let’s connect.",
  },
  {
    value: "universities",
    label: "Universities & Educational Institutions",
    description: "Interested in campus partnerships, mentorship programmes, workshops, hackathons or institutional collaborations? We would be happy to explore possibilities.",
  },
  {
    value: "partnerships",
    label: "Business & Strategic Partnerships",
    description: "Looking to collaborate on sponsorships, events, community initiatives, business opportunities or strategic partnerships? Reach out to us.",
  },
  { value: "general", label: "General Enquiries", description: "For other questions, suggestions, feedback or concerns, contact our team." },
] as const;

export type EnquiryType = (typeof ENQUIRY_TYPES)[number]["value"];

const profile = (label: string) => socialLinks.find((link) => link.label === label)?.href;

export const contactPage = {
  meta: {
    title: "Contact Mentorle",
    description: "Questions, partnerships or collaborations: write to the Mentorle team. Students, mentors, universities and organisations are all welcome.",
  },
  hero: {
    eyebrow: "Contact Mentorle",
    title: "Let’s Start a\nConversation.",
    paragraphs: [
      "Have a question, partnership idea or collaboration opportunity? We would love to hear from you.",
      "Whether you are a student, mentor, university, organisation or industry professional, our team is here to help you connect with the right people.",
    ],
    email: company.support,
    phone: company.phone,
    photo: { src: "/contact/campus-conclave.webp", width: 950, height: 610, alt: "A speaker addressing students at a campus conclave" } satisfies ImageAsset & { alt: string },
  },
  form: {
    id: "send-message",
    title: "Send Us a Message",
    description: "Our team will review your enquiry and respond through the contact details provided.",
    fields: {
      name: "Full Name",
      email: "Email Address",
      phone: "Contact Number",
      phoneSuffix: "(optional)",
      country: "Country code",
      enquiry: "Enquiry Type",
      enquiryPlaceholder: "Select an enquiry type",
      subject: "Subject",
      message: "Message",
    },
    submit: "Send message",
    sending: "Sending…",
    note: "We’ll reply by email.",
    sent: {
      title: "Message sent",
      body: (email: string) => `Thanks for writing to Mentorle. Our team will reply to ${email}.`,
      again: "Send another message",
    },
    failed: {
      rateLimited: "You’ve sent a few messages already. Please try again in a while.",
      unknown: (email: string) => `Couldn’t send your message. Please try again, or email us at ${email}.`,
    },
    errors: {
      name: "Enter your full name",
      email: "Enter a valid email address",
      phone: "Enter a valid phone number",
      enquiry: "Choose an enquiry type",
      subject: "Add a subject",
      message: "Write your message (at least 10 characters)",
    },
  },
  info: {
    title: "Contact Information",
    rows: [
      { label: "Company", value: company.legalName },
      { label: "Website", value: "mentorle.in", href: "/" },
      { label: "Registered Office", value: company.address },
    ],
    socialTitle: "Stay Connected",
    socialText: "Follow Mentorle on social media for platform updates, learning resources, community activities and upcoming opportunities.",
    social: [
      { label: "LinkedIn", href: profile("LinkedIn") },
      { label: "Instagram", href: profile("Instagram") },
      { label: "YouTube", href: YOUTUBE_URL },
    ].filter((link): link is { label: string; href: string } => Boolean(link.href)),
  },
  help: {
    // Each row picks its enquiry type in the form and scrolls to it.
    title: "How Can We Help?",
  },
};
