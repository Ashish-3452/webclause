'use client';

import Header from './Header';
import Footer from './Footer';
import Link from 'next/link';

export default function PricingClient() {
  const plans = [
    {
      name: 'Starter',
      description: 'For small businesses & personal brands',
      priceRange: '₹2,500 – ₹5,000',
      originalPrice: '₹5,000 – ₹10,000',
      discount: '50% OFF',
      features: [
        'Static Website (HTML/CSS)',
        'One Page / Landing Page',
        'Leads Generate Website',
        'Mobile Friendly & Responsive',
        'Contact Form Integration',
        'Free Domain Setup',
      ],
      excluded: ['E-Commerce Features', 'Admin Panel', 'Custom Development'],
      cta: 'Get Started',
      link: '/contact',
      popular: false,
    },
    {
      name: 'Growth',
      description: 'Perfect for growing businesses & startups',
      priceRange: '₹8,000 – ₹15,000',
      originalPrice: '₹15,000 – ₹28,000',
      discount: '47% OFF',
      features: [
        'Dynamic Website (Database)',
        'Up to 5 Pages',
        'Professional UI/UX Design',
        'Payment Gateway Integration',
        'Google Maps Integration',
        'Free SSL + 1 Month Support',
      ],
      excluded: ['Admin Panel', 'Complex Web Apps'],
      cta: 'Get Started',
      link: '/contact',
      popular: true,
    },
    {
      name: 'Professional',
      description: 'Best for established businesses',
      priceRange: '₹15,000 – ₹25,000',
      originalPrice: '₹25,000 – ₹42,000',
      discount: '40% OFF',
      features: [
        '5+ Pages Website',
        'Custom Design & Development',
        'Admin Panel (Manage Yourself)',
        'E-Commerce (Up to 50 Products)',
        'Payment Gateway Integration',
        'Free SEO + GMB Setup',
        'Free 1 Month Support',
      ],
      excluded: ['Complex Web Apps'],
      cta: 'Get Started',
      link: '/contact',
      popular: false,
    },
    {
      name: 'Premium',
      description: 'For large-scale custom projects',
      priceRange: '₹25,000 – ₹35,000',
      originalPrice: '₹35,000 – ₹50,000',
      discount: '29% OFF',
      features: [
        'Complex Web Applications',
        'Custom SaaS Development',
        'High-Level Security',
        'Advanced Admin Dashboard',
        'Unlimited Products (E-Commerce)',
        '3 Months Free Maintenance',
        'Priority 24/7 Support',
        'Full Customization',
      ],
      excluded: [],
      cta: 'Contact Us',
      link: '/contact',
      popular: false,
    },
  ];

  return (
    <>
      <Header />
      <section className="relative pt-6 pb-16 bg-gradient-to-b from-slate-50 to-white overflow-hidden">
        {/* बैकग्राउंड डेकोरेशन */}
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-blue-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-purple-500/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>

        <div className="relative max-w-7xl mx-auto px-4">
          {/* ========== टॉप ट्रस्ट सेक्शन (छोटा) ========== */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 border border-amber-200 rounded-full text-amber-700 text-xs font-medium mb-4">
              <span className="text-base">⚡</span>
              Limited Time Launch Offer
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-3">
              Invest in Your{' '}
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">
                Digital Growth
              </span>
            </h1>
            <p className="text-gray-500 text-sm max-w-xl mx-auto mb-4">
              We've delivered <span className="font-semibold text-gray-700">150+ projects</span> with <span className="font-semibold text-gray-700">98% client satisfaction</span>.
            </p>

            {/* ट्रस्ट बैज (छोटा) */}
            <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-gray-400 mb-6">
              <span className="flex items-center gap-1">
                <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                Money Back Guarantee
              </span>
              <span className="flex items-center gap-1">
                <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                Free Consultation
              </span>
              <span className="flex items-center gap-1">
                <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                Unlimited Revisions
              </span>
              <span className="flex items-center gap-1">
                <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                Free 1 Month Support
              </span>
            </div>
          </div>

          {/* ========== प्राइसिंग कार्ड्स ========== */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
            {plans.map((plan, i) => (
              <div
                key={i}
                className={`group relative flex flex-col bg-white rounded-2xl transition-all duration-500 hover:shadow-lg ${
                  plan.popular
                    ? 'border-2 border-blue-500 shadow-lg shadow-blue-500/10 scale-[1.03] z-10'
                    : 'border border-gray-200 shadow-sm hover:border-blue-300'
                }`}
              >
                {/* डिस्काउंट बैज (छोटा) */}
                <div className="absolute -top-2.5 -right-2.5 z-20">
                  <div className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold text-white shadow ${
                    plan.popular
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600'
                      : 'bg-gradient-to-r from-green-500 to-emerald-600'
                  }`}>
                    {plan.discount}
                  </div>
                </div>

                {/* पॉपुलर बैज (छोटा) */}
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-20">
                    <span className="relative inline-flex items-center gap-1.5 px-4 py-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white text-[11px] font-bold rounded-full shadow-lg shadow-blue-500/30">
                      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M12.395 2.553a1 1 0 00-1.45-.385c-.345.23-.614.558-.822.88-.214.33-.403.713-.57 1.116-.334.804-.614 1.768-.84 2.734a31.365 31.365 0 00-.613 3.58 2.64 2.64 0 01-.945-1.067c-.328-.68-.398-1.534-.398-2.654A1 1 0 005.05 6.05 6.981 6.981 0 003 11a7 7 0 1011.95-4.95c-.592-.591-.98-.985-1.348-1.467-.363-.476-.724-1.063-1.207-2.03zM12.12 15.12A3 3 0 017 13s.879.5 2.5.5c0-1 .5-4 1.25-4.5.5 1 .786 1.293 1.371 1.879A2.99 2.99 0 0113 13a2.99 2.99 0 01-.879 2.121z" />
                      </svg>
                      Most Popular
                    </span>
                  </div>
                )}

                <div className={`p-5 flex flex-col flex-1 ${plan.popular ? 'pt-10' : 'pt-6'}`}>
                  {/* प्लान नेम & डिस्क्रिप्शन (छोटा) */}
                  <div className="mb-4">
                    <h3 className="text-base font-bold text-gray-900">{plan.name}</h3>
                    <p className="text-xs text-gray-500 mt-0.5">{plan.description}</p>
                  </div>

                  {/* प्राइस (छोटा) */}
                  <div className="mb-4">
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl font-extrabold text-gray-900">{plan.priceRange}</span>
                    </div>
                    <div className="mt-1 flex items-center gap-2">
                      <span className="text-xs text-gray-400 line-through">{plan.originalPrice}</span>
                      <span className="text-[10px] font-semibold text-green-600 bg-green-50 px-1.5 py-0.5 rounded-full">Save {plan.discount}</span>
                    </div>
                  </div>

                  {/* CTA बटन (छोटा) */}
                  <Link
                    href={plan.link}
                    className={`block w-full py-2.5 rounded-lg text-center text-xs font-semibold transition-all duration-300 mb-5 ${
                      plan.popular
                        ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 shadow-md shadow-blue-500/20'
                        : 'bg-gray-50 text-gray-600 hover:bg-blue-50 hover:text-blue-600 border border-gray-200'
                    }`}
                  >
                    {plan.cta} →
                  </Link>

                  {/* फीचर्स लिस्ट (छोटा) */}
                  <div className="flex-1 space-y-3">
                    <div>
                      <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">What's Included</p>
                      <ul className="space-y-2">
                        {plan.features.map((feature, j) => (
                          <li key={j} className="flex items-start gap-2">
                            <div className="w-3.5 h-3.5 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                              <svg className="w-2.5 h-2.5 text-green-600" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                            </div>
                            <span className="text-xs text-gray-600">{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {plan.excluded.length > 0 && (
                      <div>
                        <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Not Included</p>
                        <ul className="space-y-1.5">
                          {plan.excluded.map((feature, j) => (
                            <li key={j} className="flex items-start gap-2">
                              <div className="w-3.5 h-3.5 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                                <svg className="w-2.5 h-2.5 text-gray-400" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
                              </div>
                              <span className="text-xs text-gray-400">{feature}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* ========== बॉटम CTA (छोटा) ========== */}
          <div className="text-center mt-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-md shadow-gray-200/50 mb-4">
              <span className="text-lg">🔒</span>
              <span className="text-xs text-gray-500">Secure Payment & Money Back Guarantee</span>
            </div>
            <p className="text-gray-400 text-xs">
              Still not sure?{' '}
              <Link href="/contact" className="text-blue-600 font-medium hover:text-blue-700 underline underline-offset-2">
                Book a FREE consultation
              </Link>
            </p>
          </div>
        </div>
      </section>
      <Footer />
    </>
  );
}