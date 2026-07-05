'use client';

import Header from './Header';
import Footer from './Footer';

export default function PortfolioClient() {
  const projects = [
    { title: 'E-commerce Store', image: '/images/project1.jpg', link: '#' },
    { title: 'Business Website', image: '/images/project2.jpg', link: '#' },
    { title: 'Portfolio Site', image: '/images/project3.jpg', link: '#' },
    { title: 'SaaS Dashboard', image: '/images/project4.jpg', link: '#' },
  ];

  return (
    <>
      <Header />
      <section className="py-16 max-w-7xl mx-auto px-4 text-white">
        <h1 className="text-4xl font-bold text-center mb-12">Our Portfolio</h1>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {projects.map((p) => (
            <div key={p.title} className="bg-gray-800 p-4 rounded-lg text-center">
              <img src={p.image} alt={p.title} className="w-full h-40 object-cover rounded mb-4" />
              <h3 className="text-xl font-semibold mb-2">{p.title}</h3>
              <a href={p.link} className="text-blue-400 hover:underline">View Project</a>
            </div>
          ))}
        </div>
      </section>
      <Footer />
    </>
  );
}