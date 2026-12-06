import Link from 'next/link';
import LegalPage, { agency } from '../../components/legal/LegalPage';

export const metadata = {
  title: 'Terms & Conditions',
  description: `Terms and conditions for using the ${agency.name} website, client portal and web development services.`,
  alternates: { canonical: '/terms-and-conditions' },
};

const sections = [
  {
    heading: 'About these terms',
    content: (
      <>
        <p>
          These Terms &amp; Conditions (&ldquo;Terms&rdquo;) govern your use of <strong>{agency.website.replace(/^https?:\/\//, '')}</strong>, the {agency.name} Client Portal, and the services provided by{' '}
          <strong>{agency.legalName}</strong> (&ldquo;{agency.name}&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;), a web design and development agency based in {agency.address}.
        </p>
        <p>By using this website, creating an account, signing an agreement or making a payment, you agree to these Terms. If you do not agree, please do not use our website or services.</p>
      </>
    ),
  },
  {
    heading: 'Our services',
    content: (
      <>
        <p>We provide digital services, including:</p>
        <ul>
          <li>Website design and development (business websites, landing pages, portfolios)</li>
          <li>E-commerce websites and online stores</li>
          <li>Custom web applications and admin dashboards</li>
          <li>Search engine optimisation (SEO)</li>
          <li>Website maintenance, hosting setup and support</li>
        </ul>
        <p>We do not sell or ship physical goods. All our services are delivered online. See our <Link href="/shipping-policy">Service Delivery Policy</Link>.</p>
      </>
    ),
  },
  {
    heading: 'Quotes and project agreements',
    content: (
      <>
        <p>Prices on our website are starting prices for guidance. The final scope, price, timeline and payment schedule for each project are set out in a written project agreement that we send through the Client Portal.</p>
        <p>
          A project starts only after you sign the agreement and pay the first milestone. If anything in a signed project agreement differs from these Terms, <strong>the signed project agreement prevails</strong> for that project.
        </p>
        <p>Quotes are valid until the date shown on them. Work requested outside the agreed scope is a change request and is quoted separately before we start it.</p>
      </>
    ),
  },
  {
    heading: 'Prices, invoices and payments',
    content: (
      <ul>
        <li>All prices are in Indian Rupees (INR). GST is charged in addition where applicable and is shown separately on the invoice.</li>
        <li>Payments are taken in milestones as set out in your project agreement. Each invoice is due within {agency.invoiceDueDays} days of issue unless stated otherwise.</li>
        <li>
          Online payments are processed securely by <strong>Razorpay</strong> (UPI, cards, net banking and wallets). We never see or store your card, UPI PIN or bank login details. You may also pay by direct bank transfer or UPI to the account shown on your invoice.
        </li>
        <li>If an invoice remains unpaid for more than 7 days after its due date, we may pause work until it is paid, and the timeline will be extended accordingly.</li>
        <li>Final files, source code and go-live are released after all dues are cleared.</li>
        <li>Monthly plans (maintenance, SEO) are billed in advance for each period.</li>
      </ul>
    ),
  },
  {
    heading: 'Your responsibilities',
    content: (
      <>
        <p>To deliver on time we need you to:</p>
        <ul>
          <li>Provide content (text, images, logos, product details) and access details when requested.</li>
          <li>Review and give consolidated feedback within a reasonable time.</li>
          <li>Make sure that all material you give us is yours or that you have permission to use it, and that it is lawful.</li>
          <li>Comply with the laws that apply to your business and your website, including consumer protection, data protection and tax laws.</li>
        </ul>
        <p>If you do not respond for 30 consecutive days, we may put the project on hold as described in your project agreement.</p>
      </>
    ),
  },
  {
    heading: 'Timelines and revisions',
    content: (
      <>
        <p>
          Timelines start after we receive both the first payment and the initial content from you. Dates are good-faith estimates. We keep you updated through the Client Portal.
        </p>
        <p>The number of revision rounds is stated in your agreement. A revision round is one consolidated list of changes sent at one time. Extra rounds, or changes after you approve a stage, are treated as change requests.</p>
      </>
    ),
  },
  {
    heading: 'Intellectual property',
    content: (
      <>
        <p>
          Once you have paid in full, you own the final custom design and custom code we create specifically for you. Until then, the work remains ours.
        </p>
        <p>
          Our pre-existing tools, frameworks and reusable components remain ours and are licensed to you for use in your project. Third-party items (themes, plugins, fonts, stock images, APIs) are covered by their own licences.
        </p>
        <p>Unless you ask us not to in writing, we may show the completed work, your business name and logo in our portfolio. We never disclose confidential information.</p>
      </>
    ),
  },
  {
    heading: 'Third-party services',
    content: (
      <p>
        Domains, hosting, business email, SSL certificates, paid plugins, payment gateways, SMS and other third-party services are provided by their own companies under their own terms. Unless included in your agreement, they are paid for by you directly. We are not responsible for outages, policy changes or price changes of these providers.
      </p>
    ),
  },
  {
    heading: 'Client Portal and electronic signatures',
    content: (
      <>
        <p>You are responsible for keeping your login details secret and for all activity under your account. Tell us immediately if you think your account has been misused.</p>
        <p>
          Agreements are signed electronically in the Client Portal. You agree that your electronic signature is valid and legally binding under Section 10A of the Information Technology Act, 2000. We record the time, IP address and a tamper-evident fingerprint (SHA-256 hash) of the signed document as an audit trail.
        </p>
      </>
    ),
  },
  {
    heading: 'Warranty and support',
    content: (
      <p>
        We fix, free of charge, defects in our work that you report during the free support period stated in your agreement. This does not cover new features, content updates, problems caused by changes made by you or others, hosting or server problems, or changes in third-party services. Ongoing support is available through our maintenance plans.
      </p>
    ),
  },
  {
    heading: 'Limitation of liability',
    content: (
      <>
        <p>
          Our total liability for any claim relating to a project is limited to the fees you have actually paid us for that project. We are not liable for indirect or consequential loss, including loss of profit, revenue, data or business opportunity.
        </p>
        <p>We do not guarantee specific business results, such as search engine rankings, traffic or sales, because these depend on factors outside our control.</p>
        <p>Nothing in these Terms limits any right you have that cannot be limited by law.</p>
      </>
    ),
  },
  {
    heading: 'Cancellation and refunds',
    content: (
      <p>
        Either party may end a project with 15 days&rsquo; written notice. Refunds are handled under our <Link href="/refund-policy">Cancellation &amp; Refund Policy</Link>.
      </p>
    ),
  },
  {
    heading: 'Acceptable use of this website',
    content: (
      <>
        <p>You must not:</p>
        <ul>
          <li>try to gain unauthorised access to the website, the Client Portal or other users&rsquo; data;</li>
          <li>upload malware, or interfere with the website&rsquo;s security or performance;</li>
          <li>use the website for anything unlawful, fraudulent or misleading;</li>
          <li>copy our website content or designs for commercial use without permission.</li>
        </ul>
        <p>We may suspend accounts that break these rules.</p>
      </>
    ),
  },
  {
    heading: 'Changes to these terms',
    content: (
      <p>
        We may update these Terms from time to time. The date at the top of this page shows when they last changed. Changes do not affect project agreements that are already signed.
      </p>
    ),
  },
  {
    heading: 'Governing law and disputes',
    content: (
      <p>
        These Terms are governed by the laws of India. We will first try to resolve any dispute through discussion. If that fails, the courts at {agency.jurisdiction} have exclusive jurisdiction.
      </p>
    ),
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms & Conditions"
      current="/terms-and-conditions"
      intro={<p>The rules for using our website, Client Portal and services, written in plain language.</p>}
      sections={sections}
    />
  );
}
