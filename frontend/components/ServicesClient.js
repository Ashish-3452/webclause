'use client';

import Header from './Header';
import Footer from './Footer';

export default function ServicesClient() {
  const services = [
    { title: 'Web Design', desc: 'Modern UI/UX design for your brand.' },
    { title: 'Web Development', desc: 'Full-stack development with React, Node.js.' },
    { title: 'E-commerce', desc: 'Online stores with secure payment gateways.' },
    { title: 'SEO', desc: 'Rank higher on Google and get more traffic.' },
  ];

  return (
    <>
      <Header />
      <section className="py-16 max-w-7xl mx-auto px-4 text-white">
        <h1 className="text-4xl font-bold text-center mb-12">Our Services</h1>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {services.map((s) => (
            <div key={s.title} className="bg-gray-800 p-6 rounded-lg text-center">
              <h3 className="text-xl font-semibold mb-2">{s.title}</h3>
              <p className="text-gray-400">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>
      <Footer />
    </>
  );
}