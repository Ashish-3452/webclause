// Shared marketing-page styles and content, so every public page looks and reads the same.
import agency from '../../backend/config/agency';

export const WHATSAPP = `https://wa.me/${agency.phone.replace(/\D/g, '').replace(/^(?=\d{10}$)/, '91')}?text=${encodeURIComponent('Hello WebClause, I would like to discuss a website project.')}`;
export const PHONE_LINK = `tel:${agency.phone.replace(/[^\d+]/g, '')}`;

export const sectionTitle = 'text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-gray-900 dark:text-white leading-[1.15]';
export const eyebrow = 'text-sm font-semibold uppercase tracking-[0.18em] text-[#4b4ff0] dark:text-[#8b8cff]';
export const gradText = 'bg-clip-text text-transparent bg-gradient-to-r from-[#1d7bff] via-[#4b4ff0] to-[#7b2ff7] dark:from-[#38bdf8] dark:via-[#818cf8] dark:to-[#c084fc]';
export const primaryBtn = 'inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-[15px] font-semibold text-white bg-gradient-to-r from-[#1d7bff] via-[#4b4ff0] to-[#7b2ff7] shadow-lg shadow-indigo-500/30 hover:shadow-xl hover:shadow-indigo-500/40 hover:-translate-y-0.5 transition-all';
export const secondaryBtn = 'inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-[15px] font-semibold text-gray-900 dark:text-white bg-white dark:bg-white/5 border border-gray-200 dark:border-white/15 hover:border-gray-300 dark:hover:border-white/30 hover:-translate-y-0.5 transition-all';
export const linkArrow = 'inline-flex items-center gap-1.5 text-sm font-semibold text-[#4b4ff0] dark:text-[#8b8cff] hover:gap-2.5 transition-all';
export const card = 'rounded-2xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/[0.03]';
export const altSection = 'bg-gray-50/70 dark:bg-[#0a0b11] border-y border-gray-100 dark:border-white/5';
export const container = 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8';

export const SERVICES = [
  {
    id: 'web-design', icon: 'design', title: 'Website Design',
    text: 'Modern, mobile-first designs that make your business look established and turn visitors into enquiries.',
    long: 'Your website is often the first impression a customer has of your business. We design clean, modern pages around your brand and your customers, so people trust you and know exactly what to do next.',
    points: ['Custom design for your brand, no generic templates', 'Mobile-first layouts that work on every phone', 'Clear calls to action: call, WhatsApp, enquiry form', 'Design preview you approve before development'],
    fit: 'New businesses, shops, clinics, coaches, consultants',
  },
  {
    id: 'web-development', icon: 'code', title: 'Website Development',
    text: 'Fast, secure websites built on Next.js and React that load in a blink and rank well on Google.',
    long: 'We build on the same modern technology used by leading tech companies. Your site loads fast, stays secure and is easy to grow when your business grows.',
    points: ['Next.js, React and Node.js', 'Admin panel to edit content yourself', 'SSL, backups and security best practices', 'Contact forms, maps, WhatsApp and analytics'],
    fit: 'Business websites, company profiles, multi-page sites',
  },
  {
    id: 'ecommerce', icon: 'cart', title: 'E-Commerce Stores',
    text: 'Online stores with UPI and card payments, orders and inventory you can manage yourself.',
    long: 'Sell online with a store that is simple for customers and simple for you. Accept UPI, cards and net banking, and manage products, orders and stock from one dashboard.',
    points: ['Razorpay payments: UPI, cards, net banking', 'Product, order and inventory management', 'Coupons, shipping and GST-ready invoices', 'Order notifications by email and WhatsApp'],
    fit: 'Retailers, brands, home businesses, D2C sellers',
  },
  {
    id: 'web-apps', icon: 'app', title: 'Custom Web Apps',
    text: 'Portals, dashboards, booking and management systems built around how your business works.',
    long: 'When off-the-shelf software does not fit, we build exactly what you need: booking systems, client portals, dashboards and internal tools that save your team hours every week.',
    points: ['Booking and appointment systems', 'Client and student portals with logins', 'Admin dashboards and reports', 'Integrations with payments, email and APIs'],
    fit: 'Clinics, institutes, agencies, service businesses, startups',
  },
  {
    id: 'seo', icon: 'search', title: 'SEO & Performance',
    text: 'Technical SEO, speed optimisation and Google Business setup so customers can find you.',
    long: 'A website only works if people can find it. We set up the technical foundations Google looks for and make your pages fast, so you show up when local customers search.',
    points: ['Technical SEO, sitemap and structured data', 'Google Business Profile setup', 'Core Web Vitals and speed optimisation', 'Google Analytics and Search Console'],
    fit: 'Any business that wants more local enquiries',
  },
  {
    id: 'maintenance', icon: 'shield', title: 'Maintenance & Support',
    text: 'Updates, backups, security and quick fixes, so your website keeps working while you run your business.',
    long: 'Websites need care after launch. We keep yours updated, backed up and secure, and make small changes for you whenever you need them.',
    points: ['Regular updates and security checks', 'Backups and uptime monitoring', 'Content and design changes on request', 'Direct support on WhatsApp and call'],
    fit: 'Businesses that want a worry-free website',
  },
];

export const PLANS = [
  {
    name: 'Starter', price: '₹2,500 – ₹5,000', fit: 'Landing page or a simple one-page site',
    features: ['One page / landing page', 'Lead-generation layout', 'Mobile friendly & responsive', 'Contact form & WhatsApp button', 'Domain setup help'],
    excluded: ['E-commerce', 'Admin panel'],
  },
  {
    name: 'Growth', price: '₹8,000 – ₹15,000', fit: 'Multi-page business website', popular: true,
    features: ['Up to 5 pages', 'Professional custom design', 'Dynamic content (database)', 'Payment gateway integration', 'Google Maps integration', 'Free SSL + 1 month support'],
    excluded: ['Admin panel'],
  },
  {
    name: 'Professional', price: '₹15,000 – ₹25,000', fit: 'Advanced website or small online store',
    features: ['5+ pages', 'Custom design & development', 'Admin panel to manage content', 'E-commerce (up to 50 products)', 'Payment gateway integration', 'Basic SEO + Google Business setup', 'Free 1 month support'],
    excluded: [],
  },
  {
    name: 'Premium', price: '₹25,000 – ₹35,000', fit: 'Full e-commerce or custom features',
    features: ['Custom web application', 'Advanced admin dashboard', 'Unlimited products (e-commerce)', 'Enhanced security', 'Full customisation', '3 months free maintenance', 'Priority support'],
    excluded: [],
  },
];
