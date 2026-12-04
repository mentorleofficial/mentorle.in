import { TAGLINE, type LegalDocument } from "./shared";

// Mentorle Community Guidelines (/community-guidelines), word for word from the client's PDF (pages 7–9). The
// document has no effective date or company block.
export const communityGuidelines: LegalDocument = {
  href: "/community-guidelines",
  title: "Mentorle Community Guidelines",
  subtitle: "A Community Built on Learning, Respect and Opportunity",
  sections: [
    {
      id: "overview",
      title: "Overview",
      blocks: [
        { p: "Mentorle brings together students, mentors, founders, professionals, builders and operators from diverse educational and professional backgrounds." },
        { p: "Our community is designed to encourage meaningful conversations, knowledge sharing, collaboration and professional development." },
        { p: "These guidelines help ensure that everyone can participate in a respectful, inclusive and productive environment." },
        { p: "By accessing or participating in Mentorle community spaces, members agree to follow these guidelines." },
      ],
    },
    {
      id: "respect",
      title: "1. Respect and Inclusion",
      blocks: [
        {
          ul: [
            "Treat every member with dignity and respect.",
            "Respect individuals regardless of their college, location, experience, background or professional status.",
            "Discrimination, harassment, bullying, hate speech and personal attacks are not permitted.",
            "Respect differing opinions and maintain constructive discussions.",
          ],
        },
      ],
    },
    {
      id: "communication",
      title: "2. Professional Communication",
      blocks: [
        {
          ul: [
            "Communicate respectfully and professionally.",
            "Avoid abusive, threatening, inappropriate or offensive language.",
            "Do not intentionally disrupt mentorship sessions, discussions, workshops or community activities.",
            "Respect the time and availability of other members.",
          ],
        },
      ],
    },
    {
      id: "no-spam",
      title: "3. No Spam or Unauthorised Promotion",
      blocks: [
        {
          ul: [
            "Do not send repetitive promotional messages or irrelevant advertisements.",
            "Avoid unsolicited sales pitches and unrelated commercial activities.",
            "Do not misuse community spaces for personal marketing or lead generation.",
            "Share opportunities, resources and events only when relevant and permitted.",
          ],
        },
      ],
    },
    {
      id: "privacy",
      title: "4. Privacy and Confidentiality",
      blocks: [
        {
          ul: [
            "Do not share another member’s personal information without permission.",
            "Do not publish private messages, personal contact details or confidential discussions without consent.",
            "Recording or distributing mentorship sessions requires the consent of all relevant participants.",
            "Respect the confidentiality of information shared during professional interactions.",
          ],
        },
      ],
    },
    {
      id: "authenticity",
      title: "5. Authenticity and Responsible Sharing",
      blocks: [
        {
          ul: [
            "Do not publish fake job openings, misleading internships or fraudulent opportunities.",
            "Do not misrepresent your qualifications, identity, experience or professional affiliations.",
            "Clearly distinguish verified information from personal opinions and experiences.",
            "Do not plagiarise or claim another person’s work as your own.",
          ],
        },
      ],
    },
    {
      id: "mentorship-etiquette",
      title: "6. Mentorship Etiquette",
      blocks: [
        {
          ul: [
            "Respect mentors’ time, expertise and professional boundaries.",
            "Attend confirmed sessions on time.",
            "Provide advance notice for cancellation or rescheduling requests.",
            "Do not pressure mentors for free services, referrals or personal favours.",
            "Maintain professional communication before, during and after sessions.",
          ],
        },
      ],
    },
    {
      id: "learning",
      title: "7. Learning and Collaboration",
      blocks: [
        {
          ul: [
            "Participate constructively in discussions.",
            "Ask relevant questions and share useful resources.",
            "Give feedback respectfully and encourage others to improve.",
            "Focus on learning, execution, contribution and collaboration.",
          ],
        },
      ],
    },
    {
      id: "prohibited",
      title: "8. Prohibited Activities",
      blocks: [
        { p: "The following activities are strictly prohibited:" },
        {
          ul: [
            "Fraud, impersonation and misleading representations.",
            "Harassment, discrimination, threats or abusive conduct.",
            "Sharing malicious links, harmful files or unauthorised content.",
            "Unauthorised collection or misuse of personal information.",
            "Plagiarism and misrepresentation of another person’s work.",
            "Unlawful activities or content that violates applicable laws.",
          ],
        },
      ],
    },
    {
      id: "reporting",
      title: "9. Reporting a Violation",
      blocks: [
        { p: "If you encounter inappropriate behaviour, suspicious opportunities, harassment or other violations, please report them to:" },
        { ul: ["Email: support@mentorle.in"] },
        { p: "Include relevant details and supporting information wherever possible." },
      ],
    },
    {
      id: "moderation",
      title: "10. Moderation and Enforcement",
      blocks: [
        { p: "Mentorle reserves the right to review reported violations and take appropriate action based on the nature and severity of the incident." },
        { p: "Possible actions include:" },
        {
          ul: [
            "Issuing a warning.",
            "Removing inappropriate content.",
            "Restricting community participation.",
            "Temporarily suspending access.",
            "Terminating access to community spaces or platform services.",
          ],
        },
        { p: "Serious violations may result in immediate action, subject to applicable laws and platform terms." },
      ],
    },
    {
      id: "changes",
      title: "11. Changes to These Guidelines",
      blocks: [
        { p: "Mentorle may update these guidelines periodically to reflect changes in platform features, community requirements and applicable laws." },
        { p: "Members are encouraged to review this page regularly." },
      ],
    },
    {
      id: "principle",
      title: "Our Community Principle",
      blocks: [{ p: "Learn openly. Share responsibly. Respect everyone. Build together." }],
    },
  ],
  closing: [TAGLINE],
};
