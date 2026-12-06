// Ready-made agreement templates.
// Every template pre-fills scope, pricing, payment schedule and terms.
// Admin can edit everything per agreement before sending.
// NOTE: Have these terms reviewed once by a lawyer before relying on them.

const agency = require('./agency');

const clause = (heading, body) => ({ heading, body });

// ---------- Standard clauses shared by every template ----------
const standardTerms = ({ ipOnFullPayment = true, retainer = false } = {}) => [
  clause(
    'Scope & Change Requests',
    'The Service Provider will deliver only the deliverables listed in this Agreement. Any new feature, page, integration or change outside this scope ("Change Request") will be quoted separately and started only after written approval (email or portal) from the Client. Approved Change Requests may extend the timeline and are billed in addition to the fees stated here.'
  ),
  clause(
    'Client Responsibilities',
    'The Client will provide all content (text, images, logos, product data), access credentials and feedback required for the project within 7 (seven) days of each request. The Client is responsible for ensuring it owns or has a licence to use all material it provides. Delays in providing content, approvals or payments will extend the timeline by an equal period and do not constitute a delay by the Service Provider.'
  ),
  clause(
    'Timeline',
    'The project timeline begins on the later of (a) receipt of the first payment milestone and (b) receipt of the initial content from the Client. Dates in this Agreement are good-faith estimates; the Service Provider will keep the Client informed of progress through the WebClause Client Portal.'
  ),
  clause(
    'Fees, Invoices & Late Payment',
    retainer
      ? 'Fees are payable monthly in advance. Each invoice is due within 7 (seven) days of issue. If any amount remains unpaid for more than 7 days after its due date, the Service Provider may pause the services until payment is received. Prices are exclusive of taxes unless GST is shown separately in this Agreement.'
      : 'Payments are due as per the Payment Schedule. Each invoice is due within 7 (seven) days of issue. If any amount remains unpaid for more than 7 days after its due date, the Service Provider may pause work until payment is received, and the timeline will be extended accordingly. The final deliverables, source files and go-live will be released only after all dues are cleared. Prices are exclusive of taxes unless GST is shown separately in this Agreement.'
  ),
  clause(
    'Revisions',
    'The number of revision rounds included is stated in the Timeline & Support section of this Agreement. A revision round means one consolidated list of changes to work already delivered, sent at one time. Additional revision rounds or changes after approval of a stage will be treated as Change Requests.'
  ),
  clause(
    'Intellectual Property',
    ipOnFullPayment
      ? 'Upon receipt of full and final payment, ownership of the final custom design and custom code created specifically for the Client under this Agreement transfers to the Client. Until full payment is received, all work remains the property of the Service Provider. Pre-existing tools, libraries, frameworks and reusable components of the Service Provider remain its property and are licensed to the Client for use in this project. Third-party items (themes, plugins, fonts, stock images, APIs) are governed by their own licences.'
      : 'Work produced under this Agreement becomes the property of the Client once the corresponding invoice is paid in full. Pre-existing tools and know-how of the Service Provider remain its property.'
  ),
  clause(
    'Portfolio Rights',
    'Unless the Client requests otherwise in writing, the Service Provider may display the completed work, the Client\'s name and logo in its portfolio, website and marketing material. No confidential information will be disclosed.'
  ),
  clause(
    'Hosting, Domain & Third-Party Services',
    'Unless expressly included in this Agreement, domain registration, hosting, email, SSL renewals, paid plugins, payment gateway fees, SMS/email services and any other third-party subscriptions are the Client\'s responsibility and are payable directly to the respective provider. The Service Provider is not liable for outages, policy changes or price changes of third-party services.'
  ),
  clause(
    'Confidentiality',
    'Each party will keep confidential all non-public business, technical and financial information received from the other party and will use it only for the purpose of this Agreement. This obligation survives termination of this Agreement.'
  ),
  clause(
    'Warranty & Support',
    'The Service Provider will fix, free of charge, any defect in the delivered work that is reported within the free support period stated in this Agreement. Support does not cover new features, content updates, issues caused by changes made by the Client or any third party, hosting/server problems, or changes in third-party services. Ongoing maintenance after the support period is available under a separate maintenance plan.'
  ),
  clause(
    'Limitation of Liability',
    'The Service Provider\'s total liability arising out of or relating to this Agreement is limited to the total fees actually paid by the Client under this Agreement. Neither party is liable for any indirect, incidental or consequential loss, including loss of profit, revenue, data or business opportunity.'
  ),
  clause(
    'Termination & Refunds',
    'Either party may terminate this Agreement by giving 15 (fifteen) days\' written notice. On termination, the Client will pay for all work completed up to the termination date, calculated on a pro-rata basis against the milestones. Amounts paid for milestones on which work has already started are non-refundable. If the Service Provider is unable to start the project, any advance received will be refunded in full.'
  ),
  clause(
    'Project Inactivity',
    'If the Client does not respond to requests for content, feedback or payment for 30 (thirty) consecutive days, the Service Provider may mark the project as on hold. Projects on hold for more than 60 days may be closed, in which case amounts already paid are retained for work done, and restarting the project may require a fresh quotation.'
  ),
  clause(
    'Force Majeure',
    'Neither party is liable for delay or failure to perform caused by events beyond its reasonable control, including natural disasters, epidemics, government action, internet or power outages, or failures of third-party providers.'
  ),
  clause(
    'Governing Law & Jurisdiction',
    `This Agreement is governed by the laws of India. Parties will first try to resolve any dispute amicably through discussion. Failing that, the courts at ${agency.jurisdiction} shall have exclusive jurisdiction.`
  ),
  clause(
    'Electronic Execution',
    'This Agreement is executed electronically through the WebClause Client Portal. The parties agree that their electronic acceptance and signatures are valid and binding under Section 10A of the Information Technology Act, 2000. A tamper-evident fingerprint (SHA-256 hash) of the agreed content, together with the time and IP address of each signature, is recorded as part of the audit trail.'
  ),
  clause(
    'Entire Agreement',
    'This Agreement, including its schedules and any approved Change Requests, is the entire agreement between the parties regarding the project and replaces all earlier discussions and quotations. Any amendment must be made in writing and accepted by both parties.'
  ),
];

// ---------- Templates ----------
const templates = [
  {
    id: 'website',
    name: 'Website Development',
    description: 'Business / portfolio / landing page websites (Starter & Growth plans).',
    title: 'Website Design & Development Agreement',
    scopeOfWork:
      'Design and development of a modern, responsive business website for the Client, optimised for mobile devices, fast loading and basic on-page SEO, along with a contact/enquiry form connected to the Client\'s email.',
    deliverables: [
      'Custom UI design for up to 5 pages (Home, About, Services, Gallery/Portfolio, Contact)',
      'Fully responsive development (mobile, tablet, desktop)',
      'Contact / enquiry form with email notification',
      'WhatsApp chat & click-to-call buttons',
      'Google Maps integration',
      'Basic on-page SEO (titles, meta descriptions, sitemap, robots.txt)',
      'SSL setup and deployment on Client\'s hosting',
      'One training session on how to use the website',
    ],
    exclusions: [
      'Content writing and professional photography',
      'Domain & hosting charges (unless listed in Pricing)',
      'Admin panel / CMS (unless listed in Deliverables)',
      'Paid plugins, themes or stock images',
    ],
    revisionRounds: 2,
    supportMonths: 1,
    durationDays: 21,
    lineItems: [{ description: 'Website design & development', quantity: 1, rate: 12000 }],
    taxRate: 0,
    paymentSchedule: [
      { label: 'Advance', percent: 50, due: 'On signing of this Agreement' },
      { label: 'Final payment', percent: 50, due: 'Before go-live / handover' },
    ],
    terms: standardTerms(),
  },
  {
    id: 'ecommerce',
    name: 'E-Commerce Website',
    description: 'Online store with products, cart, payment gateway and admin panel.',
    title: 'E-Commerce Website Development Agreement',
    scopeOfWork:
      'Design and development of a complete e-commerce website that allows the Client to list products, accept online payments and manage orders through an admin panel.',
    deliverables: [
      'Custom storefront design (Home, Category, Product, Cart, Checkout, Account pages)',
      'Admin panel to manage products, categories, orders, customers and coupons',
      'Upload of up to 50 products (data provided by Client)',
      'Payment gateway integration (Razorpay / Cashfree) and Cash on Delivery',
      'Order confirmation emails to customer and store owner',
      'Shipping charges & basic GST invoice setup',
      'On-page SEO, sitemap and Google Search Console setup',
      'Google My Business profile setup',
      'Admin training session',
    ],
    exclusions: [
      'Product photography and product descriptions',
      'Payment gateway transaction fees and KYC',
      'Courier / logistics API integration (quoted separately)',
      'Mobile app development',
    ],
    revisionRounds: 3,
    supportMonths: 1,
    durationDays: 35,
    lineItems: [
      { description: 'E-commerce website design & development', quantity: 1, rate: 20000 },
      { description: 'Product upload (per 50 products)', quantity: 1, rate: 2000 },
    ],
    taxRate: 0,
    paymentSchedule: [
      { label: 'Advance', percent: 40, due: 'On signing of this Agreement' },
      { label: 'Design approval', percent: 30, due: 'On approval of the website design' },
      { label: 'Final payment', percent: 30, due: 'Before go-live / handover' },
    ],
    terms: standardTerms(),
  },
  {
    id: 'webapp',
    name: 'Custom Web Application / SaaS',
    description: 'Dashboards, portals, booking systems, SaaS products (Premium plan).',
    title: 'Custom Web Application Development Agreement',
    scopeOfWork:
      'Design, development and deployment of a custom web application as per the requirements and feature list agreed below. Any feature not listed in the Deliverables is outside the scope of this Agreement.',
    deliverables: [
      'Requirement analysis & feature specification document',
      'UI/UX design of all screens (Figma)',
      'Frontend development (React / Next.js)',
      'Backend & API development (Node.js) with database (MongoDB)',
      'User authentication & role-based access',
      'Advanced admin dashboard with reports',
      'Security hardening (HTTPS, input validation, rate limiting)',
      'Deployment on cloud hosting and handover documentation',
    ],
    exclusions: [
      'Cloud hosting / server charges',
      'Third-party API subscription charges',
      'Native Android / iOS apps',
      'Features not listed in the Deliverables',
    ],
    revisionRounds: 3,
    supportMonths: 3,
    durationDays: 60,
    lineItems: [
      { description: 'UI/UX design', quantity: 1, rate: 8000 },
      { description: 'Application development', quantity: 1, rate: 22000 },
    ],
    taxRate: 0,
    paymentSchedule: [
      { label: 'Advance', percent: 30, due: 'On signing of this Agreement' },
      { label: 'Design approval', percent: 20, due: 'On approval of the UI/UX design' },
      { label: 'Beta delivery', percent: 30, due: 'On delivery of the working beta version' },
      { label: 'Final payment', percent: 20, due: 'Before production go-live / handover' },
    ],
    terms: standardTerms(),
  },
  {
    id: 'maintenance',
    name: 'Website Maintenance (AMC)',
    description: 'Monthly / yearly maintenance retainer for existing websites.',
    title: 'Website Maintenance & Support Agreement',
    scopeOfWork:
      'Ongoing technical maintenance, monitoring and minor updates of the Client\'s existing website for the agreed period.',
    deliverables: [
      'Weekly backups and security updates',
      'Uptime monitoring and bug fixing',
      'Up to 5 hours per month of content / minor design updates',
      'Monthly performance & security report',
      'Priority support on WhatsApp and email (response within 24 working hours)',
    ],
    exclusions: [
      'New features, new pages or redesign (quoted separately)',
      'Unused monthly hours do not carry forward',
      'Hosting, domain and third-party renewals',
    ],
    revisionRounds: 0,
    supportMonths: 12,
    durationDays: 365,
    lineItems: [{ description: 'Website maintenance (per month)', quantity: 12, rate: 1500 }],
    taxRate: 0,
    paymentSchedule: [
      { label: 'Quarter 1', percent: 25, due: 'On signing of this Agreement' },
      { label: 'Quarter 2', percent: 25, due: 'Start of month 4' },
      { label: 'Quarter 3', percent: 25, due: 'Start of month 7' },
      { label: 'Quarter 4', percent: 25, due: 'Start of month 10' },
    ],
    terms: standardTerms({ ipOnFullPayment: false, retainer: true }),
  },
  {
    id: 'seo',
    name: 'SEO & Digital Marketing Retainer',
    description: 'Monthly SEO, Google My Business and content services.',
    title: 'SEO Services Agreement',
    scopeOfWork:
      'Search engine optimisation services to improve the organic visibility of the Client\'s website on Google for agreed target keywords.',
    deliverables: [
      'Website SEO audit and keyword research (up to 20 keywords)',
      'On-page optimisation of up to 10 pages',
      'Google My Business optimisation and monthly posts',
      '2 SEO blog articles per month',
      'Monthly ranking & traffic report',
    ],
    exclusions: [
      'Paid advertising budget (Google / Meta Ads)',
      'Guaranteed #1 rankings — search engines control rankings and no agency can guarantee them',
      'Website redesign or development changes',
    ],
    revisionRounds: 1,
    supportMonths: 0,
    durationDays: 180,
    lineItems: [{ description: 'SEO services (per month)', quantity: 6, rate: 5000 }],
    taxRate: 0,
    paymentSchedule: [
      { label: 'Months 1–3', percent: 50, due: 'On signing of this Agreement' },
      { label: 'Months 4–6', percent: 50, due: 'Start of month 4' },
    ],
    terms: standardTerms({ ipOnFullPayment: false, retainer: true }),
  },
  {
    id: 'blank',
    name: 'Blank (start from scratch)',
    description: 'Only the standard terms & conditions, everything else empty.',
    title: 'Service Agreement',
    scopeOfWork: '',
    deliverables: [],
    exclusions: [],
    revisionRounds: 2,
    supportMonths: 1,
    durationDays: 30,
    lineItems: [{ description: '', quantity: 1, rate: 0 }],
    taxRate: 0,
    paymentSchedule: [
      { label: 'Advance', percent: 50, due: 'On signing of this Agreement' },
      { label: 'Final payment', percent: 50, due: 'On completion' },
    ],
    terms: standardTerms(),
  },
];

module.exports = { templates, standardTerms };
