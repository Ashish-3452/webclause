import PortalShell from '../../components/portal/PortalShell';

export const metadata = {
  title: 'Client Portal',
  description: 'Your projects, invoices, agreements and support requests.',
  robots: { index: false, follow: false },
};

export default function DashboardLayout({ children }) {
  return <PortalShell>{children}</PortalShell>;
}
