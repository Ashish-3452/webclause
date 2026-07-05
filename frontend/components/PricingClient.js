'use client';

import Header from './Header';
import Footer from './Footer';

export default function PricingClient() {
  const plans = [
    { name: 'Starter', price: '₹15,000', features: ['5 Pages', 'Responsive Design', 'Basic SEO'] },
    { name: 'Business', price: '₹35,000', features: ['10 Pages', 'E-commerce', 'Advanced SEO', 'CMS'] },
    { name: 'Enterprise', price: 'Custom', features: ['Unlimited Pages', 'Custom Development', 'Full Support'] },
  ];

  return (
    <>
      <Header />
      <section className="py-16 max-w-7xl mx-auto px-4 text-white">
        <h1 className="text-4xl font-bold text-center mb-12">Pricing Plans</h1>
        <div className="grid md:grid-cols-3 gap-8">
          {plans.map((p) => (
            <div key={p.name} className="bg-gray-800 p-8 rounded-lg text-center">
              <h3 className="text-2xl font-bold mb-4">{p.name}</h3>
              <div className="text-4xl font-bold text-blue-400 mb-6">{p.price}</div>
              <ul className="text-gray-400 space-y-2 mb-6">
                {p.features.map((f) => <li key={f}>{f}</li>)}
              </ul>
              <button className="bg-blue-600 hover:bg-blue-700 px-6 py-2 rounded">Get Started</button>
            </div>
          ))}
        </div>
      </section>
      <Footer />
    </>
  );
}