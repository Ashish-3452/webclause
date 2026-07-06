const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');
const expressApp = require('./backend/index'); // Express ऐप को इम्पोर्ट किया

const dev = process.env.NODE_ENV !== 'production';
const nextApp = next({ dev });
const handle = nextApp.getRequestHandler();

nextApp.prepare().then(() => {
  createServer((req, res) => {
    const parsedUrl = parse(req.url, true);
    const { pathname } = parsedUrl;
    // अगर URL /api से शुरू होता है, तो एक्सप्रेस हैंडल करेगा
    if (pathname.startsWith('/api')) {
      expressApp(req, res);
    } else {
      // बाकी सब Next.js हैंडल करेगा
      handle(req, res, parsedUrl);
    }
  }).listen(process.env.PORT || 3000, () => {
    console.log('Server running on port ' + (process.env.PORT || 3000));
  });
});