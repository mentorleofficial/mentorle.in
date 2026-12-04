import { DOC_COMPANY, docFacts, TAGLINE, type LegalDocument } from "./shared";

// Mentor Terms & Conditions (/mentor-terms), word for word from the client's PDF (pages 14–20). Mentors accept them
// when applying on the platform (the application form links here).
export const mentorTerms: LegalDocument = {
  href: "/mentor-terms",
  title: "Mentor Terms & Conditions",
  effectiveDate: "26 November 2026",
  lastUpdated: "26 November 2026",
  meta: docFacts(),
  sections: [
    {
      id: "introduction",
      title: "1. Introduction",
      blocks: [
        { p: "Welcome to the Mentorle Mentor Network." },
        {
          p: "These Mentor Terms & Conditions (“Mentor Terms”) govern the onboarding, participation and provision of mentorship services by individuals who create or maintain mentor profiles or provide mentorship services through Mentorle.",
        },
        { p: `Mentorle is operated by ${DOC_COMPANY} (“Mentorle”, “Company”, “we”, “our” or “us”).` },
        {
          p: "By registering as a mentor, submitting a mentor profile or accepting mentorship bookings through Mentorle, you agree to comply with these Mentor Terms, the platform Terms & Conditions, Privacy Policy and Community Guidelines.",
        },
      ],
    },
    {
      id: "purpose",
      title: "2. Purpose of the Mentor Network",
      blocks: [
        { p: "Mentorle aims to connect learners, students and emerging professionals with experienced individuals who can provide practical guidance, professional insights and mentorship." },
        { p: "Mentors are expected to contribute to a respectful, transparent and learning-oriented environment." },
        { p: "Participation in the Mentor Network does not guarantee a minimum number of bookings, income or professional opportunities." },
      ],
    },
    {
      id: "eligibility",
      title: "3. Mentor Eligibility and Onboarding",
      blocks: [
        { p: "Individuals applying to become mentors must:" },
        {
          ul: [
            "Provide accurate personal and professional information.",
            "Have relevant knowledge, skills or experience in their stated areas of expertise.",
            "Submit requested profile information and supporting details.",
            "Agree to comply with Mentorle’s platform policies.",
            "Provide additional information reasonably required for onboarding or verification.",
          ],
        },
        { p: "Mentorle may review mentor applications and profiles before approving or publishing them." },
        { p: "Approval or publication of a mentor profile does not constitute a guarantee of the mentor’s future performance or of every professional claim submitted." },
        { p: "Mentorle may request clarification or supporting documents where appropriate." },
      ],
    },
    {
      id: "profile-accuracy",
      title: "4. Accuracy of Mentor Profiles",
      blocks: [
        { p: "Mentors are responsible for ensuring that their profiles remain accurate, complete and up to date." },
        { p: "Information may include:" },
        {
          ul: [
            "Full name and professional identity.",
            "Current or previous professional roles.",
            "Educational qualifications.",
            "Professional experience.",
            "Skills and areas of expertise.",
            "Certifications, where applicable.",
            "Mentorship topics and services.",
            "Session formats and availability.",
            "Fees or other applicable commercial details.",
          ],
        },
        { p: "Mentors must not:" },
        {
          ul: [
            "Misrepresent qualifications or experience.",
            "Claim certifications or affiliations they do not hold.",
            "Use another person’s identity or professional information.",
            "Publish misleading claims or guaranteed outcomes.",
            "Submit false documents or fabricated achievements.",
          ],
        },
        { p: "Mentors must promptly inform Mentorle of material changes to their professional details." },
      ],
    },
    {
      id: "profile-display",
      title: "5. Profile Display and Use of Information",
      blocks: [
        {
          p: "Mentors authorise Mentorle to use the information and materials they submit to create, maintain and display their mentor profiles for the purposes of operating the platform.",
        },
        { p: "This may include displaying relevant professional details, profile photographs, areas of expertise, session descriptions and availability." },
        { p: "Mentors should not submit confidential, unlawfully obtained or third-party personal information without appropriate authorisation." },
        { p: "The processing and sharing of mentor information will be governed by the Mentorle Privacy Policy and applicable law." },
      ],
    },
    {
      id: "responsibilities",
      title: "6. Mentorship Services and Responsibilities",
      blocks: [
        { p: "Mentors agree to:" },
        {
          ul: [
            "Provide guidance within their stated areas of expertise.",
            "Communicate professionally and respectfully.",
            "Make reasonable efforts to deliver confirmed sessions.",
            "Prepare appropriately for scheduled sessions.",
            "Respect the learner’s time and objectives.",
            "Provide honest and constructive feedback.",
            "Maintain appropriate professional boundaries.",
            "Avoid misleading, discriminatory or abusive conduct.",
          ],
        },
        { p: "Mentors should clearly communicate the scope and limitations of their services." },
      ],
    },
    {
      id: "session-delivery",
      title: "7. Session Delivery and Attendance",
      blocks: [
        { p: "Mentors are expected to honour confirmed bookings." },
        { p: "They should:" },
        {
          ul: [
            "Maintain accurate availability.",
            "Join sessions at the agreed time.",
            "Inform users and Mentorle promptly if rescheduling is necessary.",
            "Avoid repeated cancellations or unexplained absences.",
            "Deliver the service in the format communicated at booking.",
          ],
        },
        { p: "If a mentor cannot attend a confirmed session, they should notify the concerned user and Mentorle as early as reasonably possible." },
        { p: "Repeated failure to deliver confirmed sessions may result in review, restrictions or removal from the Mentor Network." },
      ],
    },
    {
      id: "conduct",
      title: "8. Professional Conduct and Ethics",
      blocks: [
        { p: "Mentors must maintain appropriate professional conduct throughout their participation." },
        { p: "The following are prohibited:" },
        {
          ul: [
            "Harassment, discrimination, intimidation or abusive behaviour.",
            "Soliciting inappropriate personal favours.",
            "Misusing a learner’s personal information.",
            "Misrepresenting professional relationships or opportunities.",
            "Pressuring learners into unrelated purchases or services.",
            "Promoting fraudulent schemes, misleading investments or unlawful activities.",
            "Sharing confidential session information without permission.",
            "Engaging in conduct that may harm the safety or trust of the community.",
          ],
        },
        { p: "Mentors must comply with the Mentorle Community Guidelines." },
      ],
    },
    {
      id: "payments",
      title: "9. Payments, Fees and Commercial Arrangements",
      blocks: [
        {
          p: "Mentorship fees, applicable platform charges, payment arrangements, commissions and mentor payouts will be communicated through the relevant booking terms, onboarding communication or separate written agreement.",
        },
        { p: "Mentors agree to review and accept the applicable commercial terms before providing paid services through Mentorle." },
        { p: "Where Mentorle or an authorised payment partner facilitates payment processing, the applicable payment procedures and transaction conditions will apply." },
        { p: "Mentors are responsible for their own applicable tax, invoicing and statutory compliance obligations, except where a specific legal obligation rests with Mentorle." },
        { p: "Mentorle does not guarantee a minimum income, number of bookings or volume of paid sessions." },
      ],
    },
    {
      id: "cancellation",
      title: "10. Cancellation and Rescheduling",
      blocks: [
        { p: "Mentors must communicate cancellation or rescheduling requirements promptly." },
        { p: "If a mentor is unable to deliver a confirmed session, Mentorle may assist in arranging an alternative schedule." },
        {
          p: "Where a session cannot be delivered, the applicable refund or payment adjustment will be handled in accordance with the relevant booking terms, Cancellation and Refund Policy and applicable law.",
        },
        { p: "Mentors must not independently promise refunds, credits or commercial arrangements on behalf of Mentorle unless authorised to do so." },
      ],
    },
    {
      id: "confidentiality",
      title: "11. Confidentiality and Privacy",
      blocks: [
        { p: "Mentors may receive personal, educational, professional or other information from learners during mentorship interactions." },
        { p: "Mentors agree to:" },
        {
          ul: [
            "Use learner information only for the relevant mentorship or authorised purpose.",
            "Keep private communications confidential.",
            "Not disclose personal information without appropriate permission.",
            "Not sell, misuse or commercially exploit learner information.",
            "Take reasonable steps to protect information received.",
            "Delete or return information where appropriate and legally permissible.",
          ],
        },
        {
          p: "Mentors must not record, publish, distribute or commercially use mentorship sessions without the consent of all relevant participants and any required authorisation from Mentorle.",
        },
        { p: "These confidentiality obligations continue after a mentor’s participation ends." },
      ],
    },
    {
      id: "intellectual-property",
      title: "12. Intellectual Property",
      blocks: [
        { p: "Mentors retain ownership of their original materials, methodologies and content, subject to third-party rights and applicable law." },
        {
          p: "By submitting profile information, photographs, descriptions or promotional materials, mentors grant Mentorle permission to use and display those materials for platform operation, profile presentation and authorised promotion of the mentor’s participation.",
        },
        { p: "Mentors must ensure that they have the necessary rights and permissions to submit any content or materials." },
        { p: "Mentors must not copy, distribute or use Mentorle’s branding, proprietary content or other protected materials without permission." },
      ],
    },
    {
      id: "relationship",
      title: "13. No Employment or Agency Relationship",
      blocks: [
        {
          p: "Participation in the Mentor Network does not, by itself, create an employment, partnership, joint venture, franchise or agency relationship between Mentorle and a mentor.",
        },
        { p: "Unless a separate written agreement states otherwise, mentors participate as independent professionals." },
        { p: "Mentors are not authorised to make commitments, incur liabilities or enter into agreements on behalf of Mentorle." },
        { p: "Nothing in this section overrides the actual legal nature of a relationship where applicable law determines otherwise." },
      ],
    },
    {
      id: "verification",
      title: "14. Verification and Monitoring",
      blocks: [
        { p: "Mentorle may review mentor profiles, reported conduct, booking history and service-related feedback for quality, safety and platform integrity." },
        { p: "Where appropriate, Mentorle may request additional information or supporting documentation." },
        { p: "Mentorle may also investigate complaints relating to inaccurate profiles, missed sessions, inappropriate behaviour or other policy violations." },
      ],
    },
    {
      id: "suspension",
      title: "15. Suspension or Removal from the Mentor Network",
      blocks: [
        { p: "Mentorle may restrict, suspend or remove a mentor profile or access to mentor-related services where:" },
        {
          ul: [
            "False or misleading information has been submitted.",
            "A mentor materially violates these Mentor Terms.",
            "A mentor repeatedly fails to honour confirmed bookings.",
            "A mentor engages in harassment, misconduct or fraudulent activity.",
            "There are credible concerns regarding user safety or platform integrity.",
            "Suspension or removal is required by law or a competent authority.",
          ],
        },
        { p: "Where appropriate, Mentorle may request clarification or provide an opportunity to respond before taking action." },
        { p: "Pending bookings, payments and other obligations will be handled according to applicable agreements and law." },
      ],
    },
    {
      id: "representations",
      title: "16. Representations and Responsibility",
      blocks: [
        { p: "Mentors are responsible for the accuracy of their professional claims and the guidance they provide." },
        {
          p: "Mentorship is intended for educational and professional development purposes. It should not be represented as a guarantee of employment, admission, investment, funding or any specific outcome.",
        },
        {
          p: "Mentors should communicate the limitations of their expertise and refer learners to appropriately qualified professionals where a matter falls outside their competence.",
        },
      ],
    },
    {
      id: "indemnity",
      title: "17. Indemnity",
      blocks: [
        {
          p: "To the extent permitted by applicable law, mentors may be responsible for losses, claims or liabilities arising directly from their fraud, wilful misconduct, unlawful actions, material misrepresentation or infringement of third-party rights.",
        },
        { p: "Nothing in this clause excludes or limits any liability that cannot legally be excluded or limited." },
      ],
    },
    {
      id: "changes",
      title: "18. Changes to Mentor Terms",
      blocks: [
        { p: "Mentorle may update these Mentor Terms to reflect changes in platform operations, services, commercial arrangements or applicable laws." },
        { p: "Updated terms will be communicated or published through appropriate channels." },
        { p: "Where a change materially affects a mentor’s existing commercial arrangement, the applicable agreement and legal requirements will govern how the change takes effect." },
      ],
    },
    {
      id: "governing-law",
      title: "19. Governing Law and Disputes",
      blocks: [
        { p: "These Mentor Terms are governed by the laws of India." },
        { p: "Mentorle and the mentor will attempt to resolve disputes through good-faith communication." },
        { p: "Where a dispute cannot be resolved informally, it may be referred to the competent courts or authorities in accordance with applicable law." },
      ],
    },
    {
      id: "contact",
      title: "20. Contact Information",
      blocks: [
        { p: "For mentor onboarding, profile updates, booking concerns, payment queries or complaints, contact:" },
        {
          ul: [
            `Company: ${DOC_COMPANY}`,
            "Platform: Mentorle",
            "Email: support@mentorle.in",
            "Phone: +91 9888409232",
            "Website: https://mentorle.in",
            "Registered Office: MOH. Sukhiabad, Near Baba Balak Nath Mandir, Hoshiarpur, Punjab – 146001, India.",
          ],
        },
        { p: "By registering as a mentor or accepting a mentorship booking through Mentorle, you acknowledge that you have read and agreed to these Mentor Terms." },
      ],
    },
  ],
  closing: [TAGLINE],
};
