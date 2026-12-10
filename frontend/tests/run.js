#!/usr/bin/env node
/*
 * API test runner:  npm test            (all suites)
 *                   npm test -- booking (only suites whose name contains "booking")
 *
 * Each suite starts the real Express app against its own throwaway MongoDB database
 * (name ends in "_test") on 127.0.0.1:27017 and drops it at the end.
 * Your real database, emails and Razorpay account are never touched:
 * email and payment settings from .env are blanked for the test processes.
 */
const { spawnSync } = require('child_process');
const fs = require('fs');
const net = require('net');
const path = require('path');

const dir = __dirname;
const filter = process.argv.slice(2).join(' ').trim().toLowerCase();
const suites = fs
  .readdirSync(dir)
  .filter((f) => f.endsWith('.test.js') && (!filter || f.includes(filter)))
  .sort();

if (!suites.length) {
  console.error(`No test suites match "${filter}".`);
  process.exit(1);
}

// Safety: every suite must point at its own *_test database, never a real one
for (const f of suites) {
  const src = fs.readFileSync(path.join(dir, f), 'utf8');
  const uris = src.match(/mongodb:\/\/[^'"`\s]+/g) || [];
  if (!uris.length || uris.some((u) => !/\/[\w-]+_test$/.test(u))) {
    console.error(`Refusing to run ${f}: it must use a MongoDB database whose name ends in "_test".`);
    process.exit(1);
  }
}

const mongoUp = () =>
  new Promise((resolve) => {
    const s = net.connect(27017, '127.0.0.1');
    s.setTimeout(2000);
    s.on('connect', () => (s.destroy(), resolve(true)));
    s.on('error', () => resolve(false));
    s.on('timeout', () => (s.destroy(), resolve(false)));
  });

(async () => {
  if (!(await mongoUp())) {
    console.error('MongoDB is not running on 127.0.0.1:27017. Start it, then run "npm test" again.');
    process.exit(1);
  }

  // Values that must never come from .env during tests (dotenv does not override variables that are already set)
  const env = {
    ...process.env,
    NODE_ENV: 'test',
    EMAIL_USER: '',
    EMAIL_PASS: '',
    RAZORPAY_KEY_ID: '',
    RAZORPAY_KEY_SECRET: '',
    RAZORPAY_WEBHOOK_SECRET: '',
    BOOKING_ADVANCE: '',
    BOOKING_ENABLED: '',
    MONGO_URI: '',
  };
  for (const k of Object.keys(env)) if (k.startsWith('BOOKING_ADVANCE_')) env[k] = '';

  let failed = 0;
  let passed = 0;
  const started = Date.now();
  for (const f of suites) {
    process.stdout.write(`\n▶ ${f.replace('.test.js', '')}\n`);
    const r = spawnSync(process.execPath, [path.join(dir, f)], { env, encoding: 'utf8', timeout: 5 * 60 * 1000 });
    const out = `${r.stdout || ''}${r.stderr || ''}`;
    // Show only the test lines and anything unexpected; hide server noise
    const lines = out.split(/\r?\n/).filter((l) => /^\s+[✓✗]|passed, \d+ failed|Error|error:/i.test(l) && !/\[mailer\]/.test(l));
    process.stdout.write(`${lines.join('\n')}\n`);
    const m = out.match(/(\d+) passed, (\d+) failed/);
    if (m) passed += Number(m[1]);
    if (r.status !== 0 || !m || Number(m[2]) > 0) {
      failed += m ? Number(m[2]) || 1 : 1;
      if (!m) process.stdout.write(`${out.slice(-2000)}\n`);
    }
  }
  console.log(`\n${failed ? '✗' : '✓'} ${passed} checks passed, ${failed} failed (${suites.length} suites, ${Math.round((Date.now() - started) / 1000)}s)`);
  process.exit(failed ? 1 : 0);
})();
