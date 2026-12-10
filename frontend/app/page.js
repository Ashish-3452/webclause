import HomePage from '../components/home/HomePage';

export const metadata = {
  title: { absolute: 'WebClause | Website Design & Development Agency in India' },
  description:
    'WebClause designs and builds fast, modern websites, online stores and web apps for growing businesses. Fixed written quotes, milestone payments and a client portal to track every step.',
  alternates: { canonical: '/' },
};

export default function Page() {
  return <HomePage />;
}
