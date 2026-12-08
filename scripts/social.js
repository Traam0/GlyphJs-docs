// Renders src/social.html to social.png (1200x630) with a locally installed
// Chromium-based browser. Set BROWSER to override the detected one.
//
//   node scripts/social.js
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const candidates = [
  process.env.BROWSER,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
];
const browser = candidates.find(p => p && existsSync(p));
if (!browser) {
  console.error('No Chromium-based browser found. Set BROWSER to its path.');
  process.exit(1);
}

const source = fileURLToPath(new URL('../src/social.html', import.meta.url));
const output = fileURLToPath(new URL('../social.png', import.meta.url));

const profile = mkdtempSync(join(tmpdir(), 'glyph-social-'));

execFileSync(browser, [
  '--headless=new',
  '--disable-gpu',
  '--hide-scrollbars',
  '--force-device-scale-factor=1',
  '--window-size=1200,630',
  '--virtual-time-budget=2000',
  `--user-data-dir=${profile}`,
  `--screenshot=${output}`,
  `file:///${source.replace(/\\/g, '/')}`,
], { stdio: 'ignore' });
rmSync(profile, { recursive: true, force: true });

if (!existsSync(output)) {
  console.error('The browser did not write social.png.');
  process.exit(1);
}

console.log(`Wrote ${output}`);
