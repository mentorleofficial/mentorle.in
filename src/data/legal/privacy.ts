import { DOC_COMPANY, DOC_OFFICE, TAGLINE, type LegalDocument } from "./shared";

// Privacy Policy (/privacy), word for word from the client's PDF (pages 28–33). Replaces the DPDP notice of
// September 2, 2026.
export const privacyPolicy: LegalDocument = {
  href: "/privacy",
  title: "Privacy Policy",
  effectiveDate: "26 November 2026",
  lastUpdated: "26 November 2026",
  meta: [
    { label: "Legal Entity", value: DOC_COMPANY },
    { label: "Platform", value: "Mentorle" },
    { label: "Website", value: "https://mentorle.in" },
    { label: "Grievance Officer", value: "Rachit Jain" },
    { label: "Email", value: "support@mentorle.in" },
    { label: "Phone", value: "+91 9888409232" },
    { label: "Registered Office", value: DOC_OFFICE },
  ],
  sections: [
    {
      id: "introduction",
      title: "1. Introduction",
      blocks: [
        { p: "Welcome to Mentorle." },
        { p: `Mentorle is a career growth, mentorship and opportunity platform operated by ${DOC_COMPANY} (“Mentorle”, “Company”, “we”, “our” or “us”).` },
        { p: "We respect the privacy of individuals who access our website, platform, community and related services." },
        { p: "This Privacy Policy explains how we may collect, use, process, store, disclose and protect personal information when you visit or use Mentorle." },
        { p: "By accessing our website or using our services, you acknowledge that you have read this Privacy Policy." },
      ],
    },
    {
      id: "about-us",
      title: "2. Information About Us",
      blocks: [
        {
          ul: [
            `Legal Entity: ${DOC_COMPANY}`,
            "Platform: Mentorle",
            "Website: https://mentorle.in",
            `Registered Office: ${DOC_OFFICE}`,
            "Email: support@mentorle.in",
            "Phone: +91 9888409232",
            "Grievance Officer: Rachit Jain",
          ],
        },
      ],
    },
    {
      id: "information-we-collect",
      title: "3. Information We May Collect",
      blocks: [
        { p: "Depending on the services and features you use, Mentorle may collect the following categories of information." },
        { h3: "A. Personal and Account Information" },
        {
          ul: [
            "Full name.",
            "Email address.",
            "Mobile number.",
            "Account login information.",
            "Profile photograph, if provided.",
            "Educational background.",
            "Professional background and experience.",
            "Location or city information, if provided.",
          ],
        },
        { h3: "B. Profile and Career Information" },
        { p: "To facilitate mentorship and professional development, we may collect information such as:" },
        {
          ul: [
            "Skills and areas of interest.",
            "Educational qualifications.",
            "Career goals and preferences.",
            "Professional experience.",
            "Projects and portfolios.",
            "Resume or other documents voluntarily submitted.",
            "Mentorship interests and learning objectives.",
          ],
        },
        { h3: "C. Booking and Transaction Information" },
        { p: "Where paid services are available, relevant information may include:" },
        { ul: ["Mentorship booking details.", "Session schedules.", "Membership or programme details.", "Transaction references.", "Payment status.", "Refund or cancellation requests."] },
        {
          p: "Payment card details, banking credentials and other sensitive payment information may be processed by authorised payment service providers rather than directly by Mentorle, depending on the payment arrangement.",
        },
        { h3: "D. Communication Information" },
        { p: "We may process information you provide when contacting us, including:" },
        {
          ul: [
            "Support requests.",
            "Feedback and complaints.",
            "Emails and other communications.",
            "Information submitted through forms.",
            "Communications relating to mentorship or platform services.",
          ],
        },
        { h3: "E. Technical and Usage Information" },
        { p: "Depending on the features enabled on our website and platform, technical information may include:" },
        {
          ul: [
            "IP address.",
            "Browser and device information.",
            "Operating system.",
            "Access timestamps.",
            "Website activity and interaction data.",
            "Cookies and similar technologies.",
          ],
        },
        { p: "The specific information collected will depend on the technologies and features actually implemented." },
      ],
    },
    {
      id: "how-we-use",
      title: "4. How We Use Your Information",
      blocks: [
        { p: "We may use personal information for legitimate and disclosed purposes, including:" },
        {
          ol: [
            "Creating and managing user accounts.",
            "Providing access to Mentorle services.",
            "Displaying mentor profiles and facilitating mentorship discovery.",
            "Managing bookings and session-related communications.",
            "Providing career guidance and platform support.",
            "Communicating relevant opportunities, updates and announcements.",
            "Processing or verifying payments through applicable service providers.",
            "Responding to complaints, disputes and refund requests.",
            "Improving platform functionality and user experience.",
            "Maintaining platform security and preventing misuse.",
            "Meeting applicable legal, regulatory and contractual obligations.",
          ],
        },
        { p: "We will not use personal information for purposes incompatible with the purposes communicated to users, except where permitted or required by applicable law." },
      ],
    },
    {
      id: "sharing",
      title: "5. Sharing and Disclosure of Information",
      blocks: [
        { p: "Mentorle does not sell users’ personal information as a commercial data product." },
        { p: "We may share relevant information in the following circumstances:" },
        { h3: "A. Mentors and Users" },
        { p: "Where necessary to facilitate a mentorship booking or related service, relevant information may be shared between the user and the mentor." },
        { h3: "B. Service Providers" },
        { p: "Information may be shared with authorised third-party providers who support services such as:" },
        { ul: ["Website and platform hosting.", "Payment processing.", "Communication and customer support.", "Technical maintenance.", "Security and operational services."] },
        { p: "Such providers may process information only as necessary for their relevant services and subject to applicable arrangements and legal requirements." },
        { h3: "C. Institutional and Business Partners" },
        {
          p: "Where a user participates in an institutional programme, workshop or collaboration, relevant information may be shared with the concerned institution or partner where the user has been appropriately informed and the sharing is permitted by law.",
        },
        { h3: "D. Legal and Regulatory Requirements" },
        {
          p: "We may disclose information where required by law, court order, lawful government request or to protect the rights, safety and security of Mentorle, its users or other individuals.",
        },
      ],
    },
    {
      id: "storage-security",
      title: "6. Data Storage and Security",
      blocks: [
        { p: "Mentorle takes reasonable steps to protect personal information against unauthorised access, disclosure, alteration, misuse or loss." },
        { p: "Depending on the systems and services used, information may be stored on secure servers or processed through authorised technology providers." },
        { p: "Security measures may include access restrictions, authentication controls, operational safeguards and other appropriate technical and organisational measures." },
        { p: "However, no online platform or electronic transmission system can be guaranteed to be completely secure." },
        { p: "Users are responsible for maintaining the confidentiality of their account credentials and notifying us if they suspect unauthorised account access." },
      ],
    },
    {
      id: "retention",
      title: "7. Data Retention",
      blocks: [
        { p: "We retain personal information only for as long as reasonably necessary for the purposes for which it was collected, including:" },
        {
          ul: [
            "Maintaining user accounts.",
            "Providing requested services.",
            "Managing bookings and transactions.",
            "Resolving disputes and complaints.",
            "Maintaining appropriate business records.",
            "Meeting applicable legal and regulatory obligations.",
          ],
        },
        { p: "When information is no longer required, we will take appropriate steps to delete or anonymise it, subject to applicable legal retention requirements." },
      ],
    },
    {
      id: "cookies",
      title: "8. Cookies and Similar Technologies",
      blocks: [
        { p: "Mentorle may use cookies or similar technologies to support website functionality, maintain sessions, improve user experience and understand website usage." },
        { p: "Users may be able to manage cookie preferences through their browser settings or any cookie preference mechanism provided on the website." },
        { p: "Disabling certain cookies may affect some website features." },
      ],
    },
    {
      id: "your-rights",
      title: "9. User Rights and Choices",
      blocks: [
        { p: "Subject to applicable law, users may have rights to:" },
        {
          ul: [
            "Request information about personal data processed by Mentorle.",
            "Request correction of inaccurate or incomplete information.",
            "Request deletion of personal information where applicable.",
            "Withdraw consent where processing is based on consent.",
            "Raise concerns regarding the processing of personal information.",
            "Submit grievances through the designated contact channels.",
          ],
        },
        { p: "Requests may be subject to identity verification and applicable legal limitations." },
      ],
    },
    {
      id: "children",
      title: "10. Children’s Privacy",
      blocks: [
        { p: "Mentorle recognises the importance of protecting children’s personal information." },
        {
          p: "Where a user is under the age of 18, access to relevant services and processing of personal information will be subject to applicable age-related legal requirements, including obtaining verifiable parental or guardian consent where required.",
        },
        { p: "Mentorle does not knowingly seek to collect children’s personal information in violation of applicable law." },
        { p: "Parents or legal guardians may contact us if they believe a child has provided personal information without the required authorisation." },
      ],
    },
    {
      id: "third-parties",
      title: "11. Third-Party Websites and Services",
      blocks: [
        { p: "Mentorle may contain links to external websites, platforms or services." },
        {
          p: "We do not control the privacy practices, content or security of third-party websites. Users should review the privacy policies of those services before sharing personal information with them.",
        },
      ],
    },
    {
      id: "changes",
      title: "12. Changes to This Privacy Policy",
      blocks: [
        { p: "Mentorle may update this Privacy Policy from time to time to reflect changes in our services, technology, operational practices or applicable legal requirements." },
        { p: "Updated versions will be published on our official website with a revised effective date." },
      ],
    },
    {
      id: "grievance",
      title: "13. Contact and Grievance Redressal",
      blocks: [
        { p: "For privacy-related requests, concerns or complaints, please contact:" },
        { ul: ["Grievance Officer: Rachit Jain", `Company: ${DOC_COMPANY}`, "Email: support@mentorle.in", "Phone: +91 9888409232", "Website: https://mentorle.in"] },
        { p: "Please include sufficient details to help us identify and review your request." },
        { p: "We will acknowledge and address grievances within the timelines prescribed under applicable law." },
      ],
    },
  ],
  closing: [TAGLINE],
};
