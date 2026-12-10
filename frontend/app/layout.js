import "./globals.css";
import { Geist, Geist_Mono } from "next/font/google";
import Providers from './providers';
import FloatingButtons from '../components/FloatingButtons';
import ExitPopup from '../components/ExitPopup';
import { SITE_URL } from '../lib/site';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'WebClause - Professional Web Development Agency',
    template: '%s | WebClause'
  },
  description: 'WebClause is a professional web development agency offering custom web design, development, SEO, and e-commerce solutions. Get your dream website today.',
  keywords: ['web development', 'web design', 'SEO', 'e-commerce', 'Next.js', 'React'],
  openGraph: {
    title: 'WebClause - Professional Web Development Agency',
    description: 'Custom web solutions for your business',
    url: '/',
    siteName: 'WebClause',
    type: 'website',
    images: [
      {
        url: '/logo.png',
        width: 977,
        height: 255,
        alt: 'WebClause Logo',
      },
    ],
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" type="image/png" sizes="256x256" href="/logo-icon.png" />
        <link rel="apple-touch-icon" sizes="256x256" href="/logo-icon.png" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              "name": "WebClause",
              "url": SITE_URL,
              "logo": `${SITE_URL}/logo.png`,
              "description": "Professional web development agency offering custom web design, development, SEO, and e-commerce solutions.",
              "email": "info@webclause.com",
              "telephone": "+917061571706",
              "address": {
                "@type": "PostalAddress",
                "addressLocality": "Daltonganj",
                "addressRegion": "Jharkhand",
                "addressCountry": "IN"
              },
              "sameAs": [
                "https://www.facebook.com/share/19DPTTF4nZ/",
                "https://www.instagram.com/web_clause",
                "https://www.linkedin.com/in/ashish-yadav-7280242a4/",
                "https://x.com/AshishYadav3452"
              ]
            })
          }}
        />
      </head>
      <body>
        <Providers>
          {children}
          <FloatingButtons />
          <ExitPopup />
        </Providers>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              var Tawk_API=Tawk_API||{}, Tawk_LoadStart=new Date();
              (function(){
                var s1=document.createElement("script"),s0=document.getElementsByTagName("script")[0];
                s1.async=true;
                s1.src='https://embed.tawk.to/6a638f56d8248a1d50592227/1juaefr1t';
                s1.charset='UTF-8';
                s1.setAttribute('crossorigin','*');
                s0.parentNode.insertBefore(s1,s0);
              })();
            `,
          }}
        />
      </body>
    </html>
  );
}