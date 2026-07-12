import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Providers from './providers';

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
  icons: {
    icon: '/logo.png',
    shortcut: '/logo.png',
    apple: '/logo.png',
  },
  openGraph: {
    title: 'WebClause - Professional Web Development Agency',
    description: 'Custom web solutions for your business',
    url: 'https://webclause.com/',
    siteName: 'WebClause',
    type: 'website',
    images: [
      {
        url: 'https://webclause.com/logo.png',   // ✅ सही इमेज URL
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
        {/* फ़ेविकॉन के लिए सीधे link टैग */}
        <link rel="icon" href="/web-app-manifest-192x192.png" sizes="192x192" />
        <link rel="icon" type="image/png" sizes="32x32" href="/web-app-manifest-192x192.png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/web-app-manifest-512x512.png" />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
