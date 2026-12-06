import Link from 'next/link';
import LegalPage, { agency, Summary } from '../../components/legal/LegalPage';

export const metadata = {
  title: 'Cancellation & Refund Policy',
  description: `When and how ${agency.name} refunds payments for web design and development services.`,
  alternates: { canonical: '/refund-policy' },
};

const sections = [
  {
    heading: 'Scope',
    content: (
      <p>
        This policy applies to all payments made to {agency.legalName} for our services, whether paid online through Razorpay or directly by bank transfer or UPI. If your signed project agreement has different terms, the agreement applies to that project.
      </p>
    ),
  },
  {
    heading: 'Cancelling before work starts',
    content: (
      <p>
        If you cancel <strong>before we have started work</strong> on your project, we refund your advance payment <strong>in full</strong>. Work starts once we begin planning, design or development, and we let you know when it does through the Client Portal or by email.
      </p>
    ),
  },
  {
    heading: 'Cancelling after work starts',
    content: (
      <>
        <p>Either party may end a project by giving 15 days&rsquo; written notice. In that case:</p>
        <ul>
          <li>Payments for milestones on which work has already started are <strong>non-refundable</strong>.</li>
          <li>Payments for milestones on which work has not started are refunded in full.</li>
          <li>Any work completed but not yet paid for is charged on a pro-rata basis against the milestones.</li>
          <li>We hand over the work completed and paid for up to the cancellation date.</li>
        </ul>
      </>
    ),
  },
  {
    heading: 'If we cannot deliver',
    content: (
      <p>
        If we are unable to start your project, or we cancel it for reasons on our side, we refund the full amount for any work not delivered.
      </p>
    ),
  },
  {
    heading: 'Non-refundable payments',
    content: (
      <>
        <p>These cannot be refunded once paid, because they are spent with third parties or used up straight away:</p>
        <ul>
          <li>Domain registration and renewal fees</li>
          <li>Hosting, business email and SSL certificates bought for you</li>
          <li>Paid themes, plugins, fonts, stock images and other licences bought for your project</li>
          <li>Advertising spend paid to platforms such as Google or Meta</li>
          <li>Monthly maintenance or SEO fees for a month that has already started</li>
          <li>Payment gateway charges on refunded amounts</li>
        </ul>
      </>
    ),
  },
  {
    heading: 'Monthly plans',
    content: (
      <p>
        You can cancel a maintenance or SEO plan with 15 days&rsquo; written notice. The plan continues until the end of the current paid period, and no further invoices are raised. Fees for a period that has already started are not refunded.
      </p>
    ),
  },
  {
    heading: 'Duplicate or excess payments',
    content: <p>If you are charged twice or pay more than the invoice amount by mistake, we refund the extra amount in full. Just tell us the invoice number and transaction ID.</p>,
  },
  {
    heading: 'How to request a refund',
    content: (
      <>
        <p>
          Email <a href={`mailto:${agency.email}`}>{agency.email}</a> from your registered email address with:
        </p>
        <ul>
          <li>your name and invoice or agreement number;</li>
          <li>the payment date and transaction ID (if you paid online);</li>
          <li>the reason for the request.</li>
        </ul>
        <p>We confirm receipt within 1 working day and tell you our decision within 5 working days.</p>
      </>
    ),
  },
  {
    heading: 'How refunds are paid',
    content: (
      <ul>
        <li>Approved refunds are started within <strong>2 working days</strong> of approval.</li>
        <li>Online payments are refunded to the <strong>original payment method</strong> (UPI, card, net banking or wallet) through Razorpay. The money usually reaches you within <strong>5 to 7 working days</strong>, depending on your bank.</li>
        <li>Bank transfer and direct UPI payments are refunded to the account they came from.</li>
        <li>We send you a refund confirmation with the reference number.</li>
      </ul>
    ),
  },
  {
    heading: 'Disputes',
    content: (
      <p>
        If you are unhappy with a decision, reply to our email and we will review it again. Disputes are governed by our <Link href="/terms-and-conditions">Terms &amp; Conditions</Link>.
      </p>
    ),
  },
];

export default function RefundPage() {
  return (
    <LegalPage
      title="Cancellation & Refund Policy"
      current="/refund-policy"
      intro={
        <>
          <p>We keep refunds simple and fair: you pay in milestones, and you are never charged for work we have not started.</p>
          <Summary
            items={[
              ['Cancel before work starts', 'Full refund of advance'],
              ['Cancel after work starts', 'Refund for milestones not started'],
              ['Refund approval', 'Within 5 working days'],
              ['Credited to you', '5 to 7 working days, to original method'],
            ]}
          />
        </>
      }
      sections={sections}
    />
  );
}
