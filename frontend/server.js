const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');

// ✅ यह लाइन जोड़ें – कार्यशील डायरेक्टरी frontend/ पर सेट करें
process.chdir(__dirname);

console.log('Current working directory:', process.cwd());
console.log('1. server.js started');

let expressApp;
try {
  expressApp = require('./backend/index');
  console.log('2. Express app loaded successfully');
} catch (err) {
  console.error('FATAL ERROR: Could not load Express app:', err.message);
  process.exit(1);
}

// `npm start` always serves the production build; set NODE_ENV=development to run in dev mode.
const dev = process.env.NODE_ENV === 'development';
const nextApp = next({ dev });
const handle = nextApp.getRequestHandler();

console.log('3. Starting Next.js preparation...');

nextApp.prepare().then(() => {
  console.log('4. Next.js prepared, starting combined server...');

  createServer((req, res) => {
    const parsedUrl = parse(req.url, true);
    try {
      if (parsedUrl.pathname.startsWith('/api')) {
        expressApp(req, res);
      } else {
        handle(req, res, parsedUrl);
      }
    } catch (err) {
      console.error('Request handling error:', err.message);
      res.statusCode = 500;
      res.end('Internal Server Error');
    }
  }).listen(process.env.PORT || 3000, () => {
    console.log(`5. Combined server running on port ${process.env.PORT || 3000}`);
  }).on('error', (err) => {
    console.error('Server startup error:', err.message);
    process.exit(1);
  });
}).catch((err) => {
  console.error('Next.js preparation failed:', err.message);
  process.exit(1);
});