// Redraws public/og/*.png. Run from the root: node web/scripts/share-images.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const pages = {
  home: 'You bring the crowd. We run the gate.',
  plans: 'Who’s selling, your people or ours?',
  report: 'What your event report tells you.',
  proposal: 'Tell us about your event.',
  privacy: 'What we do with your details.',
};
const icon = readFileSync(new URL('../public/icon.svg', import.meta.url)).toString('base64');

const hands = readFileSync(new URL('../public/art/hands.svg', import.meta.url)).toString('base64');

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const [name, title] of Object.entries(pages)) {
  await page.setContent(
    `<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@800&display=block" rel="stylesheet">
     <body style="margin:0;width:1200px;height:630px;box-sizing:border-box;padding:64px;background:#111111;color:#FFFFFF;font-family:Poppins;font-weight:800;display:flex;flex-direction:column;justify-content:space-between">
       <div style="display:flex;align-items:center;gap:20px;font-size:56px"><img src="data:image/svg+xml;base64,${icon}" width="96" height="96">One</div>
       <div style="font-size:${name === 'home' ? 68 : 84}px;line-height:1.1;letter-spacing:-2px;max-width:${name === 'home' ? 640 : 1000}px">${title}</div>
       ${name === 'home' ? `<img src="data:image/svg+xml;base64,${hands}" style="position:absolute;right:64px;bottom:0;height:540px">` : ''}
     </body>`,
    { waitUntil: 'networkidle' },
  );
  await page.screenshot({ path: fileURLToPath(new URL(`../public/og/${name}.png`, import.meta.url)) });
}
await browser.close();
