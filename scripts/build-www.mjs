// scripts/build-www.mjs: builds the offline app bundle in www/ for Capacitor (iOS / Android).
//
// The GitHub Pages site keeps using index.html at the repo root, with CDN scripts.
// This script copies that site into www/ and swaps every CDN dependency for a local copy,
// so the phone and tablet apps start and work with no internet connection.
//
//   npm run build      -> writes www/
//   npm run sync       -> build + `npx cap sync` (copies www/ into ios/ and android/)

import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const www = join(root, 'www');
const vendor = join(www, 'vendor');
const nm = (p) => join(root, 'node_modules', p);

rmSync(www, { recursive: true, force: true });
mkdirSync(vendor, { recursive: true });

// 1. App code
cpSync(join(root, 'js'), join(www, 'js'), { recursive: true });
for (const f of ['LICENSE', 'THIRD_PARTY_NOTICES.md']) {
  if (existsSync(join(root, f))) cpSync(join(root, f), join(www, f));
}

// 2. Third-party libraries (same versions the website loads from CDNs)
const libs = [
  ['chart.js/dist/chart.umd.js', 'chart.umd.js'],
  ['html5-qrcode/html5-qrcode.min.js', 'html5-qrcode.min.js'],
  ['qrcode-generator/qrcode.js', 'qrcode.js'],
  ['@supabase/supabase-js/dist/umd/supabase.js', 'supabase.js'],
];
for (const [src, dest] of libs) cpSync(nm(src), join(vendor, dest));

// 3. Inter font, served locally instead of from Google Fonts
const fontDir = join(vendor, 'inter');
mkdirSync(join(fontDir, 'files'), { recursive: true });
let fontCss = '';
for (const w of [400, 500, 600, 700, 800, 900]) {
  fontCss += readFileSync(nm(`@fontsource/inter/latin-${w}.css`), 'utf8') + '\n';
}
cpSync(nm('@fontsource/inter/files'), join(fontDir, 'files'), {
  recursive: true,
  filter: (p) => !/\.woff$/.test(p) && (!/\.woff2$/.test(p) || /inter-latin-\d+-normal\.woff2$/.test(p)),
});
writeFileSync(join(fontDir, 'inter.css'), fontCss);

// 4. Tailwind: compile the CSS ahead of time instead of the in-browser Play CDN
execFileSync(process.execPath, [
  nm('tailwindcss/lib/cli.js'),
  '-c', join(root, 'tailwind.config.cjs'),
  '-i', join(root, 'scripts', 'tailwind.input.css'),
  '-o', join(vendor, 'tailwind.css'),
  '--minify',
], { stdio: 'inherit', cwd: root });

// 5. index.html with local paths
let html = readFileSync(join(root, 'index.html'), 'utf8');
const swaps = [
  [/<script src="https:\/\/cdn\.tailwindcss\.com\/[^"]*"><\/script>\s*<script id="kms-tw-config">[\s\S]*?<\/script>/,
    '<link rel="stylesheet" href="./vendor/tailwind.css">'],
  [/<script src="https:\/\/cdn\.jsdelivr\.net\/npm\/chart\.js[^"]*"><\/script>/, '<script src="./vendor/chart.umd.js"></script>'],
  [/<script src="https:\/\/unpkg\.com\/html5-qrcode[^"]*"><\/script>/, '<script src="./vendor/html5-qrcode.min.js"></script>'],
  [/<script src="https:\/\/cdn\.jsdelivr\.net\/npm\/qrcode-generator[^"]*"><\/script>/, '<script src="./vendor/qrcode.js"></script>'],
  [/<script src="https:\/\/cdn\.jsdelivr\.net\/npm\/@supabase\/supabase-js[^"]*"><\/script>/, '<script src="./vendor/supabase.js"></script>'],
  [/<link rel="preconnect" href="https:\/\/fonts\.googleapis\.com">\s*<link rel="preconnect" href="https:\/\/fonts\.gstatic\.com" crossorigin>\s*<link href="https:\/\/fonts\.googleapis\.com\/css2[^"]*" rel="stylesheet">/,
    '<link rel="stylesheet" href="./vendor/inter/inter.css">'],
];
for (const [re, rep] of swaps) {
  if (!re.test(html)) throw new Error('build-www: index.html no longer matches ' + re + ' (update scripts/build-www.mjs)');
  html = html.replace(re, rep);
}
// Start-up error banner (see scripts/boot-guard.js)
const bootGuard = '<script>\n' + readFileSync(join(root, 'scripts', 'boot-guard.js'), 'utf8') + '</script>';
html = html.replace(/<head>/, '<head>\n' + bootGuard);

const leftover = html.match(/<(?:script|link)[^>]+(?:src|href)="https?:\/\/[^"]+"/g);
if (leftover) throw new Error('build-www: index.html still loads from the internet:\n' + leftover.join('\n'));
writeFileSync(join(www, 'index.html'), html);

console.log('build-www: wrote ' + www);
