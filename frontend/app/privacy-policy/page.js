import LegalPage, { agency } from '../../components/legal/LegalPage';

export const metadata = {
  title: 'Privacy Policy',
  description: `How ${agency.name} collects, uses and protects your personal information.`,
  alternates: { canonical: '/privacy-policy' },
};

const grievanceOfficer = agency.signatory ? `${agency.signatory}, ${agency.signatoryDesignation}` : `Grievance Officer, ${agency.name}`;

const sections = [
  {
    heading: 'Who we are',
    content: (
      <>
        <p>
          This website is operated by <strong>{agency.legalName}</strong> (&ldquo;{agency.name}&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;), {agency.address}. We decide how and why your personal information is processed.
        </p>
        <p>
          This policy explains what information we collect, why we collect it and the choices you have. It is published under the Information Technology Act, 2000, the IT (Reasonable Security Practices and Procedures and Sensitive Personal Data or Information) Rules, 2011, and the Digital Personal Data Protection Act, 2023.
        </p>
      </>
    ),
  },
  {
    heading: 'Information we collect',
    content: (
      <table>
        <thead>
          <tr><th>When</th><th>What we collect</th></tr>
        </thead>
        <tbody>
          <tr><td>You send an enquiry</td><td>Name, email, phone number, service of interest and your message</td></tr>
          <tr><td>You create an account</td><td>Name, email and password (stored only as a secure hash, never in plain text)</td></tr>
          <tr><td>You sign in with Google</td><td>Name, email address and profile picture shared by Google</td></tr>
          <tr><td>We work on a project</td><td>Business name, address, GSTIN, project content and files you share with us</td></tr>
          <tr><td>You sign an agreement</td><td>Typed name, designation, drawn signature, time, IP address and browser details (for the audit trail)</td></tr>
          <tr><td>You make a payment</td><td>Payment amount, method, status and Razorpay transaction ID. <strong>We do not receive or store card numbers, UPI PINs or bank passwords.</strong></td></tr>
          <tr><td>You use live chat</td><td>Messages and basic technical details collected by our chat provider</td></tr>
        </tbody>
      </table>
    ),
  },
  {
    heading: 'How we use your information',
    content: (
      <ul>
        <li>To reply to your enquiries and send quotes.</li>
        <li>To create and manage your Client Portal account.</li>
        <li>To prepare, send and record project agreements and e-signatures.</li>
        <li>To issue invoices, collect payments and send receipts.</li>
        <li>To deliver, host and support your project.</li>
        <li>To send service emails, such as payment reminders and project updates.</li>
        <li>To keep the website secure and prevent fraud.</li>
        <li>To meet our legal, tax and accounting obligations.</li>
      </ul>
    ),
  },
  {
    heading: 'Consent and legal basis',
    content: (
      <p>
        We process your information with your consent (for example, when you send an enquiry or create an account), to perform a contract with you, and to comply with the law. You can withdraw your consent at any time by emailing us. Withdrawing consent does not affect processing already done, and we may still keep records the law requires us to keep.
      </p>
    ),
  },
  {
    heading: 'Who we share it with',
    content: (
      <>
        <p>We do not sell or rent your personal information. We share it only with service providers who help us run our business, and only as much as they need:</p>
        <ul>
          <li><strong>Razorpay</strong>: to process online payments</li>
          <li><strong>Our hosting provider</strong>: to host this website and its database</li>
          <li><strong>Email service provider</strong>: to send emails such as invoices and notifications</li>
          <li><strong>Google</strong>: if you choose Google sign-in</li>
          <li><strong>Tawk.to</strong>: to provide live chat on this website</li>
        </ul>
        <p>We may also disclose information when required by law, a court order or a government authority, or to protect our legal rights.</p>
      </>
    ),
  },
  {
    heading: 'Cookies and browser storage',
    content: (
      <p>
        We store a login token and your display preferences (such as light or dark mode) in your browser so you stay signed in. Our live chat and payment providers may set their own cookies to work properly. You can clear these at any time from your browser settings, but some features, such as staying logged in, will stop working.
      </p>
    ),
  },
  {
    heading: 'How long we keep it',
    content: (
      <ul>
        <li>Enquiries: up to 2 years after our last contact, unless you become a client.</li>
        <li>Account details: while your account is active. You can ask us to delete it at any time.</li>
        <li>Agreements, invoices and payment records: for as long as Indian tax and accounting laws require, generally up to 8 years.</li>
      </ul>
    ),
  },
  {
    heading: 'How we protect it',
    content: (
      <p>
        We use HTTPS encryption, hashed passwords, role-based access to the admin panel and tamper-evident records for signed agreements. Payments are handled by Razorpay on its PCI-DSS compliant platform. No system is completely secure, but we work to protect your information and will tell you and the authorities about a breach where the law requires.
      </p>
    ),
  },
  {
    heading: 'Your rights',
    content: (
      <>
        <p>You can ask us to:</p>
        <ul>
          <li>tell you what personal information we hold about you;</li>
          <li>correct or update inaccurate information;</li>
          <li>delete your information, unless the law requires us to keep it;</li>
          <li>stop using your information for any purpose you have consented to;</li>
          <li>nominate another person to exercise your rights if you die or are unable to do so.</li>
        </ul>
        <p>Email <a href={`mailto:${agency.email}`}>{agency.email}</a> to make a request. We respond within 30 days.</p>
      </>
    ),
  },
  {
    heading: 'Children',
    content: <p>Our services are meant for businesses and adults. We do not knowingly collect personal information from anyone under 18.</p>,
  },
  {
    heading: 'Grievance Officer',
    content: (
      <>
        <p>If you have a complaint about how we handle your information, please contact:</p>
        <p>
          <strong>{grievanceOfficer}</strong>
          <br />
          {agency.address}
          <br />
          Email: <a href={`mailto:${agency.email}`}>{agency.email}</a>
          <br />
          Phone: {agency.phone}
        </p>
        <p>We acknowledge complaints within 48 hours and aim to resolve them within 30 days. If you are not satisfied, you may approach the Data Protection Board of India.</p>
      </>
    ),
  },
  {
    heading: 'Changes to this policy',
    content: <p>We may update this policy from time to time. The date at the top of this page shows when it last changed. If the changes are significant, we will notify account holders by email.</p>,
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      current="/privacy-policy"
      intro={<p>Your trust matters to us. Here is exactly what we collect, why, and how you stay in control.</p>}
      sections={sections}
    />
  );
}
