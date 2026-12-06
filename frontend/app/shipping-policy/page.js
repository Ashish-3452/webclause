import Link from 'next/link';
import LegalPage, { agency, Summary } from '../../components/legal/LegalPage';

export const metadata = {
  title: 'Service Delivery Policy',
  description: `How ${agency.name} delivers websites and digital services. No physical products are shipped.`,
  alternates: { canonical: '/shipping-policy' },
};

const sections = [
  {
    heading: 'No physical shipping',
    content: (
      <p>
        {agency.name} provides <strong>digital services only</strong>. We do not sell or ship physical products, so no shipping or delivery charges apply.
      </p>
    ),
  },
  {
    heading: 'How we deliver',
    content: (
      <ul>
        <li><strong>Previews:</strong> you review work in progress on a private preview (staging) link.</li>
        <li><strong>Go-live:</strong> we publish the final website on your domain and hosting.</li>
        <li><strong>Files and access:</strong> login details, source files and documents are shared by email or through your Client Portal.</li>
        <li><strong>Documents:</strong> agreements, invoices and receipts are available in your Client Portal at any time.</li>
      </ul>
    ),
  },
  {
    heading: 'Delivery timelines',
    content: (
      <>
        <p>The exact timeline is set out in your signed project agreement. Typical timelines are:</p>
        <table>
          <thead>
            <tr><th>Service</th><th>Typical timeline</th></tr>
          </thead>
          <tbody>
            <tr><td>Business website</td><td>About 3 weeks</td></tr>
            <tr><td>E-commerce website</td><td>About 5 weeks</td></tr>
            <tr><td>Custom web application</td><td>About 8 weeks or more, depending on scope</td></tr>
            <tr><td>SEO</td><td>Ongoing monthly work (results usually take 3 to 6 months)</td></tr>
            <tr><td>Maintenance plans</td><td>Ongoing, for the period you subscribe to</td></tr>
          </tbody>
        </table>
        <p>
          The timeline starts after we receive both the first payment and your initial content. Online payments are confirmed instantly. Bank transfers and direct UPI payments are confirmed within 1 working day.
        </p>
      </>
    ),
  },
  {
    heading: 'Delays',
    content: (
      <p>
        If content, feedback or payments are delayed, the timeline moves by the same amount of time. If we expect a delay on our side, we tell you in advance with a new date.
      </p>
    ),
  },
  {
    heading: 'Confirming delivery',
    content: (
      <p>
        A project is delivered when the website is live, or the final files are handed over, and we have told you so by email or through the Client Portal. Please check the delivered work and report any defects within the free support period stated in your agreement.
      </p>
    ),
  },
  {
    heading: 'Problems with delivery',
    content: (
      <p>
        If you cannot access something we delivered, email <a href={`mailto:${agency.email}`}>{agency.email}</a> or call {agency.phone}. For cancellations and refunds, see our <Link href="/refund-policy">Cancellation &amp; Refund Policy</Link>.
      </p>
    ),
  },
];

export default function ShippingPage() {
  return (
    <LegalPage
      title="Shipping & Service Delivery Policy"
      current="/shipping-policy"
      intro={
        <>
          <p>Everything we create is delivered online: no couriers and no shipping fees.</p>
          <Summary
            items={[
              ['What we deliver', 'Websites, web apps and digital services'],
              ['Shipping charges', 'None'],
              ['Delivery method', 'Online: live site, email and Client Portal'],
              ['Timeline', 'As per your signed agreement'],
            ]}
          />
        </>
      }
      sections={sections}
    />
  );
}
