// Public site address used for canonical URLs, sitemap, Open Graph and structured data.
// Set SITE_URL in .env if the main domain changes (no trailing slash).
export const SITE_URL = (process.env.SITE_URL || 'https://webclause.com').replace(/\/$/, '');
