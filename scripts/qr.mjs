import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import QRCode from 'qrcode';

const DEFAULT_APP_URL = 'https://wizzcode1.github.io/space-quiz/';

const positionalUrl = process.argv[2];
if (process.argv.length > 3) {
  throw new Error('Usage: pnpm qr [https://example.com]');
}

const appUrl = positionalUrl ?? process.env.APP_URL ?? DEFAULT_APP_URL;
const parsedUrl = URL.parse(appUrl);

if (!parsedUrl || !['http:', 'https:'].includes(parsedUrl.protocol) || !parsedUrl.hostname) {
  throw new Error(`Invalid app URL: ${appUrl}`);
}

const svg = await QRCode.toString(parsedUrl.href, {
  type: 'svg',
  errorCorrectionLevel: 'M',
  margin: 2,
  width: 512
});
const outputPath = fileURLToPath(new URL('../qr.svg', import.meta.url));

await writeFile(outputPath, svg, 'utf8');
console.log(`Generated ${outputPath} for ${parsedUrl.href}`);
