import Link from 'next/link';
export default function Footer() {
  return (
    <footer className="bg-gray-900 dark:bg-gray-800 text-gray-300 py-12">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 px-4">
        <div>
          <h3 className="text-xl font-bold text-white mb-4">WebClause</h3>
          <p>Your trusted web development partner. Building modern, scalable digital solutions.</p>
        </div>
        <div>
          <h3 className="text-xl font-bold text-white mb-4">Quick Links</h3>
          <ul className="space-y-2">
            <li><Link href="/services" className="hover:text-blue-400">Services</Link></li>
            <li><Link href="/portfolio" className="hover:text-blue-400">Portfolio</Link></li>
            <li><Link href="/pricing" className="hover:text-blue-400">Pricing</Link></li>
            <li><Link href="/contact" className="hover:text-blue-400">Contact</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="text-xl font-bold text-white mb-4">Contact</h3>
          <p>info@webclause.com</p>
          <p>+91 9876543210</p>
          <p>New Delhi, India</p>
        </div>
      </div>
      <div className="text-center text-sm mt-8 opacity-50">
        &copy; {new Date().getFullYear()} WebClause. All rights reserved.
      </div>
    </footer>
  );
}