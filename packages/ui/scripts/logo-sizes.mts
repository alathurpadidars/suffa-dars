/**
 * Makes every logo size the apps need from the one source file, so a new logo is
 * swapped in one step (issue #26, decision log D-17):
 *
 *   pnpm brand:logo
 *
 * Source: design/brand/demo-logo/Logo.svg. Output: packages/ui/brand/ (the shared
 * folder) and the two browser icons Next.js reads from apps/web/app/.
 * See packages/ui/brand/README.md.
 */
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const source = join(root, 'design', 'brand', 'demo-logo', 'Logo.svg');
const brand = join(root, 'packages', 'ui', 'brand');
const webApp = join(root, 'apps', 'web', 'app');

/** Square PNG sizes, in pixels, and what each one is for (also in the README). */
const sizes = [
  48, // favicon
  96, // email header (shown at 48 px, sharp on high-density screens)
  180, // Apple touch icon (iPhone home screen)
  192, // website icon and Android browsers
  256, // Razorpay checkout
  512, // Android app icon and Google Play listing
  1024, // app icon source for the Flutter launcher-icon tool
] as const;

const svg = readFileSync(source);
mkdirSync(brand, { recursive: true });

// The website shows logo.svg, so it gets a title for screen readers (if the source has none).
const text = svg.toString('utf8');
const titled = text.includes('<title>')
  ? text
  : text.replace(/<svg\b[^>]*>/, (tag) => `${tag}\n  <title>SUFFA Online Dars</title>`);
writeFileSync(join(brand, 'logo.svg'), titled);
console.log('✓ logo.svg');

for (const size of sizes) {
  const file = join(brand, `logo-${size}.png`);
  await sharp(svg, { density: 300 }).resize(size, size).png({ compressionLevel: 9 }).toFile(file);
  console.log(`✓ logo-${size}.png`);
}

// Next.js serves these two as the browser and iPhone icons (app/icon.png, app/apple-icon.png).
copyFileSync(join(brand, 'logo-192.png'), join(webApp, 'icon.png'));
copyFileSync(join(brand, 'logo-180.png'), join(webApp, 'apple-icon.png'));
console.log('✓ apps/web/app/icon.png and apple-icon.png');
