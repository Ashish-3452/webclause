import Link from 'next/link';

// SVG Icons (same rahenge)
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
    <footer className="relative bg-gradient-to-br from-gray-900 to-gray-950 dark:from-[#06070A] dark:to-[#0B0C10] text-gray-300 pt-20 pb-10 overflow-hidden border-t border-gray-800/50">
      {/* Background Decoration */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/5 dark:bg-cyan-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-purple-500/5 dark:bg-blue-500/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>

      <div className="relative max-w-7xl mx-auto px-4">
        {/* Top Gradient Line */}
        <div className="h-[2px] w-20 bg-gradient-to-r from-blue-500 to-purple-500 dark:from-cyan-500 dark:to-blue-500 mb-12 mx-auto"></div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          
          {/* Column 1: Brand */}
          <div className="space-y-5">
            <Link href="/" className="inline-block">
              <span className="text-2xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400 dark:from-cyan-400 dark:to-blue-400">
                WebClause
              </span>
            </Link>
            <p className="text-gray-400 dark:text-gray-500 leading-relaxed text-sm">
              Your trusted web development partner. We build modern, scalable, and high-performance digital solutions that grow your business.
            </p>
            {/* Social Media Icons */}
            <div className="flex space-x-3 pt-2">
              <a href="https://www.facebook.com/share/19DPTTF4nZ/" target="_blank" rel="noopener noreferrer" 
                className="p-2.5 bg-gray-800 hover:bg-blue-600 dark:hover:bg-cyan-500 rounded-xl transition-all duration-300 text-gray-400 hover:text-white hover:scale-110 hover:shadow-lg hover:shadow-blue-500/20 dark:hover:shadow-cyan-500/20" aria-label="Facebook">
                <FacebookIcon />
              </a>
              <a href="https://www.instagram.com/web_clause?igsh=NGFudGQycmRwaGF3" target="_blank" rel="noopener noreferrer"
                className="p-2.5 bg-gray-800 hover:bg-pink-600 rounded-xl transition-all duration-300 text-gray-400 hover:text-white hover:scale-110 hover:shadow-lg hover:shadow-pink-500/20" aria-label="Instagram">
                <InstagramIcon />
              </a>
              <a href="https://www.linkedin.com/in/ashish-yadav-7280242a4/" target="_blank" rel="noopener noreferrer"
                className="p-2.5 bg-gray-800 hover:bg-blue-700 rounded-xl transition-all duration-300 text-gray-400 hover:text-white hover:scale-110 hover:shadow-lg hover:shadow-blue-700/20" aria-label="LinkedIn">
                <LinkedinIcon />
              </a>
              <a href="https://x.com/AshishYadav3452" target="_blank" rel="noopener noreferrer"
                className="p-2.5 bg-gray-800 hover:bg-blue-400 rounded-xl transition-all duration-300 text-gray-400 hover:text-white hover:scale-110 hover:shadow-lg hover:shadow-blue-400/20" aria-label="Twitter">
                <TwitterIcon />
              </a>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-6 relative inline-block">
              Quick Links
              <span className="absolute -bottom-1 left-0 w-8 h-[2px] bg-gradient-to-r from-blue-500 to-purple-500 dark:from-cyan-500 dark:to-blue-500 rounded-full"></span>
            </h3>
            <ul className="space-y-3">
              <li><Link href="/services" className="text-gray-400 dark:text-gray-500 hover:text-blue-400 dark:hover:text-cyan-400 transition-colors text-sm flex items-center gap-2 group"><span className="w-0 group-hover:w-2 h-[2px] bg-blue-400 dark:bg-cyan-400 transition-all duration-300"></span>Services</Link></li>
              <li><Link href="/portfolio" className="text-gray-400 dark:text-gray-500 hover:text-blue-400 dark:hover:text-cyan-400 transition-colors text-sm flex items-center gap-2 group"><span className="w-0 group-hover:w-2 h-[2px] bg-blue-400 dark:bg-cyan-400 transition-all duration-300"></span>Portfolio</Link></li>
              <li><Link href="/pricing" className="text-gray-400 dark:text-gray-500 hover:text-blue-400 dark:hover:text-cyan-400 transition-colors text-sm flex items-center gap-2 group"><span className="w-0 group-hover:w-2 h-[2px] bg-blue-400 dark:bg-cyan-400 transition-all duration-300"></span>Pricing</Link></li>
              <li><Link href="/blog" className="text-gray-400 dark:text-gray-500 hover:text-blue-400 dark:hover:text-cyan-400 transition-colors text-sm flex items-center gap-2 group"><span className="w-0 group-hover:w-2 h-[2px] bg-blue-400 dark:bg-cyan-400 transition-all duration-300"></span>Blog</Link></li>
              <li><Link href="/contact" className="text-gray-400 dark:text-gray-500 hover:text-blue-400 dark:hover:text-cyan-400 transition-colors text-sm flex items-center gap-2 group"><span className="w-0 group-hover:w-2 h-[2px] bg-blue-400 dark:bg-cyan-400 transition-all duration-300"></span>Contact</Link></li>
            </ul>
          </div>

          {/* Column 3: Services */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-6 relative inline-block">
              Our Services
              <span className="absolute -bottom-1 left-0 w-8 h-[2px] bg-gradient-to-r from-blue-500 to-purple-500 dark:from-cyan-500 dark:to-blue-500 rounded-full"></span>
            </h3>
            <ul className="space-y-3 text-sm text-gray-400 dark:text-gray-500">
              <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-blue-500 dark:bg-cyan-500"></span>Web Design</li>
              <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-purple-500"></span>Web Development</li>
              <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-pink-500"></span>App Development</li>
              <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>SEO Optimization</li>
              <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-yellow-500"></span>E-Commerce Solutions</li>
            </ul>
          </div>

          {/* Column 4: Contact */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-6 relative inline-block">
              Contact Us
              <span className="absolute -bottom-1 left-0 w-8 h-[2px] bg-gradient-to-r from-blue-500 to-purple-500 dark:from-cyan-500 dark:to-blue-500 rounded-full"></span>
            </h3>
            <ul className="space-y-4">
              <li className="flex items-center gap-3 text-gray-400 dark:text-gray-500 text-sm group">
                <span className="p-2 bg-gray-800 rounded-lg text-blue-400 dark:text-cyan-400 group-hover:bg-blue-500 dark:group-hover:bg-cyan-500 group-hover:text-white transition-all duration-300"><MailIcon /></span>
                <a href="mailto:info@webclause.com" className="hover:text-blue-400 dark:hover:text-cyan-400 transition-colors">info@webclause.com</a>
              </li>
              <li className="flex items-center gap-3 text-gray-400 dark:text-gray-500 text-sm group">
                <span className="p-2 bg-gray-800 rounded-lg text-blue-400 dark:text-cyan-400 group-hover:bg-green-500 group-hover:text-white transition-all duration-300"><PhoneIcon /></span>
                <a href="tel:+917061571706" className="hover:text-blue-400 dark:hover:text-cyan-400 transition-colors">+91 70615 71706</a>
              </li>
              <li className="flex items-start gap-3 text-gray-400 dark:text-gray-500 text-sm group">
                <span className="p-2 bg-gray-800 rounded-lg text-blue-400 dark:text-cyan-400 group-hover:bg-red-500 group-hover:text-white transition-all duration-300 mt-0.5"><MapPinIcon /></span>
                <span>Daltonganj, Palamu<br />Jharkhand, India</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Divider and Copyright */}
        <div className="border-t border-gray-800/50 mt-16 pt-8 text-center">
          <p className="text-gray-500 dark:text-gray-600 text-sm">
            &copy; {new Date().getFullYear()} WebClause. All rights reserved. | Designed & Built with ❤️ by WebClause Team
          </p>
        </div>
      </div>
    </footer>
  );
}