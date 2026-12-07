import { parseArgs } from 'node:util';
import { chromium } from 'playwright-chromium';
import type { Browser } from 'playwright-chromium';
import { ecoIndex } from './ecoindex.ts';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    base: { type: 'string', default: 'http://localhost:3000' },
    min: { type: 'string', default: '75' },
  },
});

const paths = positionals.length ? positionals : ['/'];
const min = Number(values.min);

async function measure(browser: Browser, url: string) {
  const page = await browser.newPage();
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  let requests = 0;
  let bytes = 0;
  cdp.on('Network.loadingFinished', ({ encodedDataLength }) => {
    requests++;
    bytes += encodedDataLength;
  });
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(1000);
  const dom = await page.evaluate(
    () => [...document.getElementsByTagName('*')].filter((element) => !element.closest('svg') || element.tagName === 'svg').length,
  );
  await page.close();
  const sizeKb = Math.round((bytes / 1024) * 10) / 10;
  return { dom, requests, sizeKb, ...ecoIndex({ dom, requests, sizeKb }) };
}

const browser = await chromium.launch();
let failed = 0;
try {
  for (const path of paths) {
    const result = await measure(browser, new URL(path, values.base).href);
    const verdict = result.score >= min ? 'ok' : `FAIL (min ${min})`;
    if (result.score < min) failed++;
    console.log(
      `${path.padEnd(14)} EcoIndex ${String(result.score).padStart(5)} ${result.grade} · DOM ${result.dom} · ${result.requests} requests · ${result.sizeKb} kB · ${result.ghg} gCO2e · ${result.water} cl · ${verdict}`,
    );
  }
} finally {
  await browser.close();
}

if (failed) {
  console.error(`\n${failed} page(s) under the minimum EcoIndex of ${min}.`);
  process.exitCode = 1;
}
