/* eslint-disable @next/next/no-img-element */
// Company logo. Plain <img> (not next/image) so it always prints in PDFs.
//   variant="dark"  → dark lettering, for white / light backgrounds (documents, emails)
//   variant="light" → white lettering, for dark backgrounds (admin, portal, auth pages)

export const LOGO = { dark: '/logo.png', light: '/logo-light.png', icon: '/logo-icon.png' };

export default function Logo({ variant = 'dark', className = 'h-10 w-auto', alt = 'WebClause' }) {
  return <img src={variant === 'light' ? LOGO.light : LOGO.dark} alt={alt} className={className} draggable={false} />;
}

/** Round brand mark only (no lettering), for small spaces */
export function LogoMark({ className = 'w-8 h-8', alt = '' }) {
  return <img src={LOGO.icon} alt={alt} aria-hidden={alt ? undefined : true} className={className} draggable={false} />;
}
