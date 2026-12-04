import { DOC_COMPANY, docFacts, TAGLINE, type LegalDocument } from "./shared";

// Cancellation and Refund Policy (/cancellation-and-refund-policy), word for word from the client's PDF
// (pages 10–13). Linked from the footer and every checkout (payment gateways expect a visible refund policy).
export const refundPolicy: LegalDocument = {
  href: "/cancellation-and-refund-policy",
  title: "Cancellation and Refund Policy",
  effectiveDate: "26 November 2026",
  meta: docFacts(),
  sections: [
    {
      id: "overview",
      title: "Overview",
      blocks: [
        { p: `This Cancellation and Refund Policy applies to services provided through Mentorle, operated by ${DOC_COMPANY}.` },
        { p: "We aim to maintain transparency and fairness in transactions involving mentorship sessions, memberships, workshops, programmes and other paid services." },
        { p: "By purchasing a service through Mentorle, users acknowledge that they have reviewed the applicable purchase conditions and this policy." },
      ],
    },
    {
      id: "scope",
      title: "1. Scope",
      blocks: [
        { p: "This policy covers paid services offered through Mentorle, including:" },
        {
          ul: [
            "One-to-one mentorship sessions.",
            "Career guidance and professional consultations.",
            "Paid memberships and subscriptions.",
            "Workshops and masterclasses.",
            "Cohort-based learning programmes.",
            "Other paid services offered through the platform.",
          ],
        },
        {
          p: "Additional terms may apply to specific services, promotional offers or membership plans. Any such conditions will be communicated at the relevant point of purchase.",
        },
      ],
    },
    {
      id: "session-cancellation",
      title: "2. Mentorship Session Cancellation",
      blocks: [
        { p: "Users who wish to cancel or reschedule a confirmed mentorship session should contact Mentorle through the available platform support channels." },
        { p: "Requests will be assessed based on:" },
        {
          ul: [
            "The applicable booking conditions.",
            "The timing of the cancellation request.",
            "Whether the session has already commenced or been completed.",
            "The circumstances surrounding the cancellation.",
          ],
        },
        {
          p: "Cancellation requests do not automatically qualify for a refund. Any applicable refund will be determined according to the relevant booking terms and applicable law.",
        },
      ],
    },
    {
      id: "mentor-cancellation",
      title: "3. Cancellation by a Mentor or Service Provider",
      blocks: [
        { p: "If a confirmed session cannot be delivered due to circumstances attributable to the mentor or service provider, Mentorle may assist with rescheduling." },
        { p: "If rescheduling is not possible, an appropriate refund may be considered in accordance with the applicable service terms and applicable law." },
      ],
    },
    {
      id: "membership-cancellation",
      title: "4. Membership Cancellation",
      blocks: [
        { p: "Users may request cancellation of eligible memberships or subscriptions through the available account or support process." },
        { p: "Cancellation of a membership does not automatically result in a refund of payments already made or unused benefits." },
        { p: "The applicable membership duration, renewal conditions, cancellation process and access period will be determined by the terms communicated at the time of purchase." },
      ],
    },
    {
      id: "eligibility",
      title: "5. Refund Eligibility",
      blocks: [
        { p: "Refund requests may be considered in situations including:" },
        {
          ul: [
            "Duplicate payments for the same service.",
            "Successful payment deduction without booking or service confirmation.",
            "Cancellation of a confirmed service where delivery is not possible.",
            "Failure to deliver a service attributable to Mentorle or the relevant service provider.",
            "Other circumstances where a refund is expressly provided under the applicable offer or required by law.",
          ],
        },
        { p: "All refund requests are subject to review and verification." },
      ],
    },
    {
      id: "not-available",
      title: "6. Situations Where Refunds May Not Be Available",
      blocks: [
        { p: "Except where required by applicable law or expressly stated in the applicable service terms, refunds may not be available in circumstances such as:" },
        {
          ul: [
            "A service or mentorship session has already been completed.",
            "A user fails to attend a confirmed session without an accepted cancellation arrangement.",
            "Membership benefits remain unused during the active membership period.",
            "A user changes their mind after purchasing a service.",
            "A user does not achieve a particular career, employment, academic or business outcome.",
          ],
        },
        { p: "Mentorle does not guarantee jobs, internships, placements, referrals, admissions or specific professional outcomes through its services." },
      ],
    },
    {
      id: "procedure",
      title: "7. Refund Request Procedure",
      blocks: [
        { p: "For cancellation or refund assistance, users should contact:" },
        { ul: ["Email: support@mentorle.in"] },
        { p: "Please provide:" },
        {
          ul: [
            "Full name.",
            "Registered email address.",
            "Transaction ID or payment reference.",
            "Purchased service or membership details.",
            "Relevant booking information, where applicable.",
            "Reason for requesting a refund.",
          ],
        },
        { p: "Additional information may be requested to verify the transaction." },
      ],
    },
    {
      id: "processing",
      title: "8. Refund Review and Processing",
      blocks: [
        { p: "Mentorle will review refund requests based on the transaction details, service status and applicable terms." },
        { p: "Where a refund is approved, it will generally be processed through the original payment method or the applicable payment service provider." },
        { p: "The time required for the refund to reflect in the user’s account may vary depending on the bank, payment gateway or financial institution." },
      ],
    },
    {
      id: "payment-providers",
      title: "9. Payment Processing and Third-Party Providers",
      blocks: [
        { p: "Payments for Mentorle services may involve authorised payment service providers or other relevant service partners." },
        { p: "Applicable payment processing conditions may also apply. Users should review the relevant payment details and service conditions before completing a transaction." },
      ],
    },
    {
      id: "changes",
      title: "10. Policy Changes",
      blocks: [
        { p: "Mentorle reserves the right to revise this policy to reflect changes in its services, business practices or applicable legal requirements." },
        { p: "Updated terms will be published on the official website with the revised effective date." },
      ],
    },
    {
      id: "contact",
      title: "11. Contact Information",
      blocks: [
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
        { p: "For questions regarding cancellations, refunds or payments, please contact our support team." },
      ],
    },
  ],
  closing: [TAGLINE],
};
