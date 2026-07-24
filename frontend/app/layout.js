import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Providers from './providers';
import Script from 'next/script';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: {
    default: 'WebClause - Professional Web Development Agency',
    template: '%s | WebClause'
  },
  description: 'WebClause is a professional web development agency offering custom web design, development, SEO, and e-commerce solutions. Get your dream website today.',
  keywords: ['web development', 'web design', 'SEO', 'e-commerce', 'Next.js', 'React'],
  openGraph: {
    title: 'WebClause - Professional Web Development Agency',
    description: 'Custom web solutions for your business',
    url: 'https://webclause.com/',
    siteName: 'WebClause',
    type: 'website',
    images: [
      {
        url: 'https://webclause.com/logo.png',
        width: 512,
        height: 512,
        alt: 'WebClause Logo',
      },
    ],
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" type="image/png" sizes="32x32" href="/logo.png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/logo.png" />
      
      
  {/* ... पहले से मौजूद लिंक ... */}

  {/* Google Analytics */}
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>
  <script dangerouslySetInnerHTML={{
    __html: `
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', 'G-HW3V7DBMRQ');
    `,
  }} />

  


      </head>
      <body>
        {/* Meta Pixel Code - body में, next/script के साथ */}
        <Script id="meta-pixel" strategy="afterInteractive">
          {`
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '1555747509325473');
            fbq('track', 'PageView');
          `}
        </Script>
        <noscript>
          <img height="1" width="1" style="display:none"
            src="https://www.facebook.com/tr?id=1555747509325473&ev=PageView&noscript=1" />
        </noscript>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}