import Header from '../components/Header';
import Footer from '../components/Footer';
import FloatingButtons from '../components/FloatingButtons';
import ExitPopup from '../components/ExitPopup';
import Loader from '../components/Loader';
import Link from 'next/link';

export default function Home() {
  return (
    <>
      <Loader />
      <Header />
      <ExitPopup />
      <FloatingButtons />
      <main>
        {/* Hero */}
        <section className="bg-gray-900 text-white py-24 text-center">
          <h1 className="text-5xl font-bold mb-4">WebClause</h1>
          <p className="text-xl text-gray-300 mb-8">We build websites that grow your business.</p>
          <Link href="/contact" className="bg-blue-600 hover:bg-blue-700 px-8 py-3 rounded-full text-lg font-semibold">Get Started</Link>
        </section>

        {/* Stats */}
        <section className="py-16 bg-gray-800">
          <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center text-white">
            <div><div className="text-4xl font-bold text-blue-400">150+</div><div className="mt-2">Projects Delivered</div></div>
            <div><div className="text-4xl font-bold text-blue-400">98%</div><div className="mt-2">Client Satisfaction</div></div>
            <div><div className="text-4xl font-bold text-blue-400">5+</div><div className="mt-2">Years Experience</div></div>
            <div><div className="text-4xl font-bold text-blue-400">50+</div><div className="mt-2">Happy Clients</div></div>
          </div>
        </section>

        {/* Services Preview */}
        <section className="py-16 max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-white text-center mb-12">Our Services</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {['Web Design', 'Web Development', 'SEO Optimization'].map((s) => (
              <div key={s} className="bg-gray-800 p-6 rounded-lg text-center text-white">
                <h3 className="text-xl font-semibold mb-2">{s}</h3>
                <p className="text-gray-400">High-quality service tailored to your business needs.</p>
              </div>
            ))}
          </div>
        </section>

        {/* Testimonials */}
        <section className="py-16 bg-gray-800 text-center text-white">
          <h2 className="text-3xl font-bold mb-8">What Our Clients Say</h2>
          <div className="max-w-3xl mx-auto italic text-gray-300">
            "WebClause transformed our online presence. Highly recommended!"
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}