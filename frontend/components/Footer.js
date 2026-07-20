import Link from 'next/link';
import { Facebook, Instagram, Linkedin, Twitter, Mail, Phone, MapPin } from 'lucide-react';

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
                className="p-2 bg-gray-800 hover:bg-blue-600 rounded-lg transition-colors" aria-label="Facebook">
                <Facebook className="h-4 w-4 text-gray-400 hover:text-white" />
              </a>
              <a href="https://www.instagram.com/web_clause?igsh=NGFudGQycmRwaGF3" target="_blank" rel="noopener noreferrer"
                className="p-2 bg-gray-800 hover:bg-pink-600 rounded-lg transition-colors" aria-label="Instagram">
                <Instagram className="h-4 w-4 text-gray-400 hover:text-white" />
              </a>
              <a href="https://www.linkedin.com/in/ashish-yadav-7280242a4/" target="_blank" rel="noopener noreferrer"
                className="p-2 bg-gray-800 hover:bg-blue-700 rounded-lg transition-colors" aria-label="LinkedIn">
                <Linkedin className="h-4 w-4 text-gray-400 hover:text-white" />
              </a>
              <a href="https://twitter.com/yourhandle" target="_blank" rel="noopener noreferrer"
                className="p-2 bg-gray-800 hover:bg-blue-400 rounded-lg transition-colors" aria-label="Twitter">
                <Twitter className="h-4 w-4 text-gray-400 hover:text-white" />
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
                <Mail className="h-4 w-4 text-blue-400" />
                <a href="mailto:info@webclause.com" className="hover:text-blue-400 transition">info@webclause.com</a>
              </li>
              <li className="flex items-center gap-3 text-gray-400 text-sm">
                <Phone className="h-4 w-4 text-blue-400" />
                <a href="tel:+917061571706" className="hover:text-blue-400 transition">+91 70615 71706</a>
              </li>
              <li className="flex items-start gap-3 text-gray-400 text-sm">
                <MapPin className="h-4 w-4 text-blue-400 mt-0.5" />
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