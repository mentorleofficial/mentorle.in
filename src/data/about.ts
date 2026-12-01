import type { ImageAsset } from "@/data/home";
import { YOUTUBE_URL } from "@/data/site";

// /about. No Figma: copy and rough layout from the wireframe (mentorle-context/about (1).html), built in the site's
// patterns. The photos come from the wireframe at their supplied size; higher-resolution versions can replace them
// here (same paths/sizes).

type Photo = ImageAsset & { alt: string };

export type AboutTrack = { title: string; description: string; focusLabel: string; focus: string[] };
export type AboutLeader = { name: string; role: string; bio: string; photo: Photo };

export const aboutPage = {
  meta: {
    title: "About Mentorle",
    description:
      "Mentorle is a career growth and opportunity platform connecting ambitious students and emerging professionals with mentors, practical learning and real opportunities, especially across Tier-2 and Tier-3 cities.",
  },
  hero: {
    eyebrow: "About Mentorle",
    title: "Right Connections.\nReal Opportunities.",
    photo: { src: "/about/campus-session.webp", width: 660, height: 371, alt: "Students attending a Mentorle campus session" } satisfies Photo,
    video: { label: "Mentorle on YouTube", href: YOUTUBE_URL },
  },
  intro: {
    title: "Building a World Where Talent Matters More Than College Tiers.",
    lead: "Mentorle is a career growth and opportunity platform built to connect ambitious students, emerging professionals, founders and industry practitioners through mentorship, practical learning and meaningful professional networks.",
    paragraphs: [
      "We believe talent is everywhere, but access to opportunities is not.",
      "Across Tier-2 and Tier-3 cities, many capable individuals face barriers to industry exposure, professional guidance, practical experience and meaningful connections. Academic qualifications alone do not always provide the skills, confidence and networks required to navigate today’s professional world.",
      "Mentorle aims to bridge this gap by bringing mentorship, career guidance, practical learning and opportunity discovery together in one ecosystem.",
      "Our goal is simple: help individuals move beyond theoretical knowledge, demonstrate their capabilities and build meaningful professional connections.",
    ],
  },
  visionMission: {
    photo: { src: "/about/campus-event.webp", width: 660, height: 528, alt: "Participants together at a Mentorle campus event" } satisfies Photo,
    blocks: [
      {
        title: "Our Vision",
        paragraphs: [
          "A world where regional builders, engineers and operators are evaluated on their verified proof of work and professional networks—not their college tier or geographical location.",
          "We envision an inclusive ecosystem where talent has access to the guidance, connections and opportunities needed to grow.",
        ],
      },
      {
        title: "Our Mission",
        paragraphs: [
          "To make industry access, practical learning and professional mentorship more accessible to ambitious students and emerging professionals, particularly across Tier-2 and Tier-3 cities.",
          "We aim to bridge the gap between academic education and industry expectations through practitioner-led guidance, practical execution and meaningful professional connections.",
        ],
      },
    ],
  },
  whatWeDo: {
    title: "What We Do",
    items: [
      { title: "Expert Mentorship", description: "Connect with experienced professionals, founders and industry practitioners to seek guidance, solve challenges and make informed career decisions." },
      { title: "Career Development", description: "Explore career guidance, interview preparation, resume reviews and professional development resources." },
      { title: "Practical Learning", description: "Strengthen capabilities through projects, practical challenges, portfolio development and industry-oriented learning experiences." },
      { title: "Opportunity Discovery", description: "Discover opportunities such as internships, jobs, hackathons, competitions, professional events and development programmes." },
      { title: "Community & Networking", description: "Connect with learners, mentors, builders, operators and professionals who believe in collaboration and continuous growth." },
    ],
  },
  tracks: {
    title: "Our Learning Tracks",
    items: [
      {
        title: "Builder Track – Technology",
        description: "Designed for aspiring engineers, developers, technical students and self-taught builders.",
        focusLabel: "Focus areas include:",
        focus: [
          "Software and technology projects.",
          "Programming and technical problem-solving.",
          "System design and cloud fundamentals.",
          "Technical interview preparation.",
          "Project portfolios and practical demonstrations.",
        ],
      },
      {
        title: "Operator Track – Business & Non-Technical",
        description: "Designed for students and emerging professionals interested in business, management, marketing, design and operations.",
        focusLabel: "Focus areas include:",
        focus: ["Business and growth strategy.", "Marketing and growth analytics.", "AI-enabled workflow skills.", "Business case studies.", "Proof-of-work portfolios and professional development."],
      },
    ] satisfies AboutTrack[],
  },
  leadership: {
    title: "Our Leadership Team",
    people: [
      {
        name: "Rachit Jain",
        role: "Founder & CEO",
        bio: "Rachit leads Mentorle’s vision, business strategy and overall growth. His responsibilities span product direction, institutional partnerships, business development, community building and ecosystem development.",
        photo: { src: "/about/rachit-jain.webp", width: 400, height: 400, alt: "Portrait of Rachit Jain" },
      },
      {
        name: "Abhishek Soni",
        role: "Chief Technology Officer (CTO)",
        bio: "Abhishek leads Mentorle’s technology and engineering direction, focusing on platform development, technical implementation, product infrastructure and technology strategy.",
        photo: { src: "/about/abhishek-soni.webp", width: 400, height: 400, alt: "Portrait of Abhishek Soni" },
      },
      {
        name: "Ravi Prakash",
        role: "Advisor",
        bio: "Ravi Prakash provides strategic guidance and advisory support, contributing to Mentorle’s broader direction, decision-making and ecosystem development.",
        photo: { src: "/about/ravi-prakash.webp", width: 250, height: 250, alt: "Portrait of Ravi Prakash" },
      },
    ] satisfies AboutLeader[],
  },
  ecosystem: {
    title: "Our Extended Ecosystem",
    paragraphs: [
      "We believe meaningful growth happens through collaboration. Mentorle works towards building relationships with universities, mentors, industry professionals, institutional partners and community contributors.",
      "Together, we aim to create an environment where knowledge is shared, capabilities are developed and opportunities become more accessible.",
    ],
  },
  journey: {
    title: "Be Part of the Journey",
    paragraphs: [
      "Whether you are a student looking for guidance, a professional interested in mentoring, a university exploring collaboration or an organisation interested in partnerships, there is an opportunity to connect with Mentorle.",
      "We are building more than a platform. We are working towards an ecosystem where people grow through knowledge, execution and meaningful connections.",
    ],
    primaryCta: { label: "Contact Mentorle", href: "/contact" },
    secondaryCta: { label: "Explore mentorship", href: "/mentors" },
  },
};
