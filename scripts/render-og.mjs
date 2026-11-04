// Screenshots a card page (src/pages/og/<name>.astro) to a PNG.
//
//   pnpm dev                        # in another terminal
//   pnpm og                         # home   → public/og/home.png   (1200x630)
//   pnpm og banner                  # banner → public/og/banner.png (1344x256)
//
// Commit the output — the site serves it as-is.
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";

const name = process.argv[2] ?? "home";
const baseUrl = process.env.OG_BASE_URL ?? "http://localhost:4321";
const url = `${baseUrl}/og/${name}`;
const file = path.resolve(`public/og/${name}.png`);

const browser = await chromium.launch();
// Big enough for every card; the screenshot crops to [data-og] anyway.
const page = await browser.newPage({ viewport: { width: 1400, height: 700 } });

let response;
try {
  response = await page.goto(url, { waitUntil: "networkidle" });
} catch {
  await browser.close();
  console.error(`can't reach ${baseUrl} — is \`pnpm dev\` running?`);
  process.exit(1);
}

if (!response || !response.ok()) {
  await browser.close();
  console.error(`could not load ${url} (${response?.status() ?? "no response"})`);
  process.exit(1);
}

// Astro's dev toolbar is position:fixed and would land inside the screenshot.
await page.addStyleTag({ content: "astro-dev-toolbar { display: none !important }" });
await page.waitForFunction(() =>
  Array.from(document.images).every((img) => img.complete && img.naturalWidth > 0),
);

await mkdir(path.dirname(file), { recursive: true });
await page.locator("[data-og]").screenshot({ path: file });
await browser.close();
console.log(`  ${path.relative(process.cwd(), file)}`);
