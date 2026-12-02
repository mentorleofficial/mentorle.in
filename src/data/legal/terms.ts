import { DOC_COMPANY, DOC_OFFICE, TAGLINE, type LegalDocument } from "./shared";

// Terms & Conditions (/terms), word for word from the client's PDF (pages 21–27). Replaces the Terms of Service of
// September 1, 2026.
export const termsAndConditions: LegalDocument = {
  href: "/terms",
  title: "Terms & Conditions",
  effectiveDate: "26 November 2026",
  lastUpdated: "26 November 2026",
  meta: [
    { label: "Legal Entity", value: DOC_COMPANY },
    { label: "Platform", value: "Mentorle" },
    { label: "Website", value: "https://mentorle.in" },
    { label: "CIN", value: "U85500PB2025OPC064679" },
    { label: "Email", value: "support@mentorle.in" },
    { label: "Phone", value: "+91 9888409232" },
    { label: "Registered Office", value: DOC_OFFICE },
  ],
  sections: [
    {
      id: "introduction",
      title: "1. Introduction and Acceptance",
      blocks: [
        { p: "Welcome to Mentorle." },
        { p: "These Terms & Conditions (“Terms”) govern your access to and use of the Mentorle website, platform, community and related services." },
        { p: `Mentorle is operated by ${DOC_COMPANY}, a company incorporated under the laws of India.` },
        {
          p: "By accessing, registering on or using Mentorle, you agree to comply with these Terms, our Privacy Policy, Community Guidelines and other applicable policies published on the platform.",
        },
        { p: "If you do not agree with these Terms, please discontinue use of the platform." },
      ],
    },
    {
      id: "company",
      title: "2. Company Information",
      blocks: [
        {
          ul: [
            `Legal Entity: ${DOC_COMPANY}`,
            "Platform: Mentorle",
            "Website: https://mentorle.in",
            "CIN: U85500PB2025OPC064679",
            "Email: support@mentorle.in",
            "Phone: +91 9888409232",
            `Registered Office: ${DOC_OFFICE}`,
          ],
        },
      ],
    },
    {
      id: "about",
      title: "3. About Mentorle",
      blocks: [
        { p: "Mentorle is a career growth and opportunity platform designed to connect students, learners, professionals, mentors and organisations." },
        { p: "Depending on the services available, the platform may provide:" },
        {
          ul: [
            "Mentor discovery and professional profiles.",
            "Mentorship booking facilities.",
            "Career guidance and development services.",
            "Learning resources and programmes.",
            "Opportunity discovery, including jobs, internships, hackathons and events.",
            "Community and networking initiatives.",
          ],
        },
        { p: "The availability of particular features may change over time." },
        { p: "Mentorle may introduce, modify, suspend or discontinue platform features in accordance with these Terms and applicable law." },
      ],
    },
    {
      id: "accounts",
      title: "4. Eligibility and User Accounts",
      blocks: [
        { p: "Users must provide accurate and complete information when creating an account or using platform services." },
        { p: "You agree to:" },
        {
          ul: [
            "Provide truthful registration information.",
            "Keep your account details updated.",
            "Maintain the confidentiality of your login credentials.",
            "Not share or misuse another person’s account.",
            "Notify Mentorle if you suspect unauthorised access.",
            "Use the platform only for lawful purposes.",
          ],
        },
        {
          p: "Users under the age of 18 may use relevant services only subject to applicable age-related legal requirements and parental or guardian authorisation where required.",
        },
        { p: "Mentorle reserves the right to restrict or suspend accounts where there is reasonable evidence of fraudulent, abusive or unlawful activity, subject to applicable law." },
      ],
    },
    {
      id: "responsibilities",
      title: "5. User Responsibilities",
      blocks: [
        { p: "By using Mentorle, you agree not to:" },
        {
          ul: [
            "Submit false, misleading or fraudulent information.",
            "Impersonate another person or organisation.",
            "Harass, threaten, discriminate against or abuse other users.",
            "Upload malicious files or harmful links.",
            "Misuse another user’s personal information.",
            "Copy, reproduce or distribute platform content without appropriate permission.",
            "Attempt to disrupt, damage or gain unauthorised access to the platform.",
            "Use the platform for unlawful, deceptive or unauthorised commercial activities.",
          ],
        },
        { p: "Users must comply with the Mentorle Community Guidelines." },
      ],
    },
    {
      id: "mentor-profiles",
      title: "6. Mentor Profiles and Professional Information",
      blocks: [
        { p: "Mentorle may display mentor profiles containing information about professional experience, skills, expertise, qualifications and areas of guidance." },
        { p: "Mentor profiles and their claims should be accurate and appropriately represented." },
        {
          p: "Where applicable, Mentorle may undertake verification or review processes. However, unless expressly stated, the presence of a profile should not be treated as a guarantee of every qualification, professional claim or outcome.",
        },
        { p: "Users should independently evaluate whether a mentor’s expertise and services meet their requirements." },
      ],
    },
    {
      id: "bookings",
      title: "7. Mentorship Bookings and Sessions",
      blocks: [
        { p: "Users may discover mentors and request or book sessions through the available platform functionality." },
        { p: "Booking conditions may include:" },
        {
          ul: [
            "Session duration and format.",
            "Mentor availability.",
            "Session fees.",
            "Booking confirmation.",
            "Cancellation and rescheduling conditions.",
            "Any other service-specific requirements.",
          ],
        },
        { p: "A booking will be treated as confirmed only when the applicable confirmation process has been completed." },
        { p: "Users and mentors are expected to attend confirmed sessions on time and communicate professionally." },
        { p: "Mentorle may assist with booking coordination and support, depending on the service arrangement." },
      ],
    },
    {
      id: "payments",
      title: "8. Payments, Memberships and Fees",
      blocks: [
        { p: "Certain services offered through Mentorle may be paid." },
        { p: "Applicable prices, membership fees, payment conditions and service descriptions will be communicated before purchase." },
        { p: "Where payment facilities are available:" },
        {
          ul: [
            "Users must provide accurate transaction information.",
            "Payments must be made through the available authorised payment channels.",
            "Users should review the service description and applicable terms before completing a transaction.",
            "Payment confirmation and service confirmation may be subject to payment provider processing.",
          ],
        },
        { p: "Applicable payment service providers may have separate terms and conditions." },
        { p: "Membership benefits, validity periods, renewal conditions and cancellation arrangements will be governed by the relevant membership terms communicated at purchase." },
      ],
    },
    {
      id: "cancellation-refunds",
      title: "9. Cancellation and Refunds",
      blocks: [
        { p: "Cancellations and refunds are governed by Mentorle’s separate Cancellation and Refund Policy and any applicable service-specific terms." },
        { p: "Users should review the applicable policy before completing a purchase." },
        { p: "Nothing in these Terms is intended to exclude or restrict any consumer right or remedy that cannot legally be excluded under applicable law." },
      ],
    },
    {
      id: "opportunities",
      title: "10. Opportunities and External Listings",
      blocks: [
        { p: "Mentorle may display or share information about jobs, internships, hackathons, competitions, events and other opportunities." },
        { p: "Some opportunities may be provided by external organisations, employers, institutions or partners." },
        { p: "Unless expressly stated otherwise:" },
        {
          ul: [
            "Mentorle is not the employer or recruiting organisation for externally listed opportunities.",
            "Eligibility, application requirements and selection decisions are determined by the relevant provider.",
            "Opportunity information may change or expire.",
            "Users should verify important details with the original provider before applying.",
          ],
        },
        { p: "Mentorle does not guarantee selection, admission, employment, internship placement or any other outcome." },
      ],
    },
    {
      id: "community",
      title: "11. Community Participation",
      blocks: [
        { p: "Users participating in Mentorle community spaces must comply with the Community Guidelines." },
        { p: "Mentorle may moderate content, restrict participation or take appropriate action where a user violates community standards or applicable laws." },
        { p: "Users remain responsible for the content and information they submit or share." },
      ],
    },
    {
      id: "intellectual-property",
      title: "12. Intellectual Property",
      blocks: [
        {
          p: `Unless otherwise stated, Mentorle’s platform design, branding, logos, original content, website materials and other proprietary elements are owned by or licensed to ${DOC_COMPANY}.`,
        },
        {
          p: "Users may not reproduce, distribute, modify, commercially exploit or publicly display Mentorle’s proprietary materials without prior written permission, except where permitted by applicable law.",
        },
        { p: "Users retain ownership of content they independently create, subject to any licences or permissions they grant when using the platform." },
        {
          p: "By submitting content to Mentorle, users grant the permissions reasonably necessary to host, display and process that content for the requested platform services, subject to the Privacy Policy and applicable law.",
        },
      ],
    },
    {
      id: "third-party",
      title: "13. Third-Party Services",
      blocks: [
        { p: "Mentorle may integrate with or link to third-party websites, payment providers, communication services or other external tools." },
        { p: "Such services may operate under their own terms, conditions and privacy policies." },
        { p: "Mentorle is not responsible for independent third-party services beyond obligations imposed by applicable law or expressly accepted by Mentorle." },
      ],
    },
    {
      id: "availability",
      title: "14. Platform Availability",
      blocks: [
        { p: "Mentorle aims to maintain reliable platform access but does not guarantee uninterrupted, error-free or continuous availability." },
        {
          p: "Access may occasionally be affected by maintenance, technical issues, security measures, third-party service interruptions or circumstances beyond our reasonable control.",
        },
        { p: "We may modify or temporarily restrict platform features where necessary for maintenance, security or operational reasons." },
      ],
    },
    {
      id: "no-guarantee",
      title: "15. No Guarantee of Outcomes",
      blocks: [
        { p: "Mentorle provides access to mentorship, learning resources, professional guidance and opportunity discovery." },
        { p: "However, Mentorle does not guarantee:" },
        {
          ul: [
            "Employment or job placement.",
            "Internship selection.",
            "Admission to an institution or programme.",
            "Business funding or investment.",
            "Professional referrals.",
            "Specific academic or career results.",
            "Any particular financial or commercial outcome.",
          ],
        },
        { p: "Individual outcomes depend on several factors, including user effort, qualifications, experience, market conditions and decisions made by independent third parties." },
      ],
    },
    {
      id: "liability",
      title: "16. Limitation of Liability",
      blocks: [
        {
          p: "To the extent permitted under applicable law, Mentorle will not be responsible for indirect or consequential losses arising from the use of the platform, including losses resulting from third-party decisions, external opportunity providers or circumstances beyond our reasonable control.",
        },
        { p: "Nothing in these Terms excludes liability that cannot legally be excluded, including liability arising from fraud, wilful misconduct or statutory consumer rights." },
      ],
    },
    {
      id: "termination",
      title: "17. Suspension and Termination",
      blocks: [
        { p: "Mentorle may restrict, suspend or terminate access where:" },
        {
          ul: [
            "A user materially breaches these Terms.",
            "An account is involved in fraudulent or unlawful activity.",
            "Platform security or other users are at risk.",
            "A legal or regulatory requirement necessitates such action.",
          ],
        },
        { p: "Where appropriate, Mentorle may provide notice or an opportunity to address the issue." },
        { p: "Users may request account closure by contacting support, subject to pending transactions, applicable retention obligations and other legal requirements." },
      ],
    },
    {
      id: "privacy",
      title: "18. Privacy",
      blocks: [
        { p: "The collection and processing of personal information is governed by the Mentorle Privacy Policy." },
        { p: "By using the platform, users acknowledge that their personal information may be processed as described in that policy and in accordance with applicable law." },
      ],
    },
    {
      id: "changes",
      title: "19. Changes to These Terms",
      blocks: [
        { p: "Mentorle may update these Terms from time to time." },
        { p: "Updated Terms will be published on the official website with a revised effective date." },
        { p: "Continued use of the platform after changes become effective will be subject to the updated Terms, to the extent permitted by applicable law." },
      ],
    },
    {
      id: "governing-law",
      title: "20. Governing Law and Dispute Resolution",
      blocks: [
        { p: "These Terms are governed by the laws of India." },
        {
          p: "Disputes will be addressed through good-faith communication wherever possible. Where a dispute cannot be resolved informally, it may be referred to the competent courts or appropriate authorities in accordance with applicable law.",
        },
        { p: "Nothing in this section limits a consumer’s statutory rights or remedies." },
      ],
    },
    {
      id: "grievance",
      title: "21. Grievance Redressal and Contact",
      blocks: [
        { p: "For questions, complaints or concerns relating to these Terms, contact:" },
        { ul: ["Grievance Officer: Rachit Jain", `Company: ${DOC_COMPANY}`, "Email: support@mentorle.in", "Phone: +91 9888409232", "Website: https://mentorle.in"] },
        { p: "We will acknowledge and address grievances within the timelines prescribed under applicable law." },
      ],
    },
  ],
  closing: [TAGLINE],
};
