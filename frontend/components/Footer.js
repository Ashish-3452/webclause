import Link from 'next/link';

// सादे SVG आइकॉन (बिना किसी बाहरी लाइब्रेरी के)
const FacebookIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);

const InstagramIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);

const LinkedinIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect x="2" y="9" width="4" height="12" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

const TwitterIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
  </svg>
);

const MailIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
    <polyline points="22,6 12,13 2,6" />
  </svg>
);

const PhoneIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
  </svg>
);

const MapPinIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

export default function Footer() {
  return (
    <footer className="bg-gray-900 dark:bg-gray-800 text-gray-300 py-16">
      <div className="max-w-7xl mx-auto px-4">
        {/* मुख्य ग्रिड */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          
          {/* कॉलम 1: ब्रांड */}
          <div className="space-y-4">
            <Link href="/" className="text-2xl font-bold text-white hover:text-blue-400 transition">
              WebClause
            </Link>
            <p className="text-gray-400 leading-relaxed text-sm">
              Your trusted web development partner. We build modern, scalable, and high-performance digital solutions that grow your business.
            </p>
            {/* सोशल मीडिया आइकॉन */}
            <div className="flex space-x-3 pt-2">
              <a href="https://www.facebook.com/share/19DPTTF4nZ/" target="_blank" rel="noopener noreferrer" 
                className="p-2 bg-gray-800 hover:bg-blue-600 rounded-lg transition-colors text-gray-400 hover:text-white" aria-label="Facebook">
                <FacebookIcon />
              </a>
              <a href="https://www.instagram.com/web_clause?igsh=NGFudGQycmRwaGF3" target="_blank" rel="noopener noreferrer"
                className="p-2 bg-gray-800 hover:bg-pink-600 rounded-lg transition-colors text-gray-400 hover:text-white" aria-label="Instagram">
                <InstagramIcon />
              </a>
              <a href="https://www.linkedin.com/in/ashish-yadav-7280242a4/" target="_blank" rel="noopener noreferrer"
                className="p-2 bg-gray-800 hover:bg-blue-700 rounded-lg transition-colors text-gray-400 hover:text-white" aria-label="LinkedIn">
                <LinkedinIcon />
              </a>
              <a href="https://x.com/AshishYadav3452" target="_blank" rel="noopener noreferrer"
                className="p-2 bg-gray-800 hover:bg-blue-400 rounded-lg transition-colors text-gray-400 hover:text-white" aria-label="Twitter">
                <TwitterIcon />
              </a>
            </div>
          </div>

          {/* कॉलम 2: क्विक लिंक्स */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-5">Quick Links</h3>
            <ul className="space-y-3">
              <li><Link href="/services" className="text-gray-400 hover:text-blue-400 transition text-sm">Services</Link></li>
              <li><Link href="/portfolio" className="text-gray-400 hover:text-blue-400 transition text-sm">Portfolio</Link></li>
              <li><Link href="/pricing" className="text-gray-400 hover:text-blue-400 transition text-sm">Pricing</Link></li>
              <li><Link href="/contact" className="text-gray-400 hover:text-blue-400 transition text-sm">Contact</Link></li>
            </ul>
          </div>

          {/* कॉलम 3: सर्विसेज़ */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-5">Our Services</h3>
            <ul className="space-y-3 text-sm text-gray-400">
              <li>Web Design</li>
              <li>Web Development</li>
              <li>App Development</li>
              <li>SEO Optimization</li>
              <li>E-Commerce Solutions</li>
            </ul>
          </div>

          {/* कॉलम 4: कॉन्टैक्ट */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-5">Contact Us</h3>
            <ul className="space-y-3">
              <li className="flex items-center gap-3 text-gray-400 text-sm">
                <span className="text-blue-400"><MailIcon /></span>
                <a href="mailto:info@webclause.com" className="hover:text-blue-400 transition">info@webclause.com</a>
              </li>
              <li className="flex items-center gap-3 text-gray-400 text-sm">
                <span className="text-blue-400"><PhoneIcon /></span>
                <a href="tel:+917061571706" className="hover:text-blue-400 transition">+91 70615 71706</a>
              </li>
              <li className="flex items-start gap-3 text-gray-400 text-sm">
                <span className="text-blue-400 mt-0.5"><MapPinIcon /></span>
                <span>Daltonganj, Palamu<br />Jharkhand, India</span>
              </li>
            </ul>
          </div>
        </div>

        {/* डिवाइडर और कॉपीराइट */}
        <div className="border-t border-gray-800 mt-12 pt-8 text-center">
          <p className="text-gray-500 text-sm">
            &copy; {new Date().getFullYear()} WebClause. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}