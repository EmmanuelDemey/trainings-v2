// Functional check of the accessibility workshops — the CI runs it, so can you.
//
//   pnpm run verify                  # the solutions: every check must pass
//   pnpm run verify --dir workshops  # YOUR work (the starters fail, until done)
//   pnpm run verify --tp 05          # one workshop
//
// Each workshop folder is served over http:// and driven by a real Chromium,
// the way a keyboard or a screen reader user meets it: elements are found by
// their ROLE and ACCESSIBLE NAME, never by a CSS class. Workshop 12 also runs
// axe-core, the engine behind Lighthouse and axe DevTools.
//
// Needs a Chromium: `pnpm exec playwright install chromium`, or point PW_CHROME
// at an existing binary (PW_CHROME=/path/to/chrome pnpm run verify).
import { chromium } from 'playwright-chromium';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const readArg = (name) => {
  const index = args.indexOf(name);
  return index === -1 ? undefined : args[index + 1];
};

const dir = readArg('--dir');
const only = readArg('--tp'); // '05', or any folder-name prefix
const rootDir = dir ? resolve(process.cwd(), dir) : fileURLToPath(new URL('../solutions/', import.meta.url));
const axeSource = createRequire(import.meta.url).resolve('axe-core/axe.min.js');

console.log(`Verifying ${rootDir}${only ? ` (workshop ${only} only)` : ''}\n`);

// --- A static server over the workshops -------------------------------------
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
};
const server = createServer(async (request, response) => {
  const path = join(rootDir, decodeURIComponent(new URL(request.url, 'http://x').pathname));
  try {
    const body = await readFile(path);
    response.writeHead(200, { 'Content-Type': MIME[extname(path)] ?? 'application/octet-stream' });
    response.end(body);
  } catch {
    response.writeHead(404, { 'Content-Type': 'text/plain' });
    response.end('not found');
  }
});
await new Promise((listening) => server.listen(0, '127.0.0.1', listening));
const origin = `http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch(process.env.PW_CHROME ? { executablePath: process.env.PW_CHROME } : {});
let pass = 0;
let fail = 0;

const ok = (label, cond, extra = '') => {
  if (cond) {
    pass++;
    console.log('  OK  ' + label);
  } else {
    fail++;
    console.log('  KO  ' + label + (extra ? ' -> ' + extra : ''));
  }
};

const skip = (folder) => (only !== undefined && !folder.startsWith(only)) || !existsSync(join(rootDir, folder));

async function open(folder, file = 'index.html', options = {}) {
  const page = await browser.newPage(options);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(`${origin}/${folder}/${file}`);
  return { page, errors };
}

/** Never throws, never waits: whether the locator matches a visible element. */
const visible = (locator) => locator.first().isVisible().catch(() => false);
const count = (locator) => locator.count().catch(() => 0);
const attr = (locator, name) => locator.first().getAttribute(name, { timeout: 500 }).catch(() => null);
const isFocused = (locator) =>
  locator
    .first()
    .evaluate((element) => element === document.activeElement, null, { timeout: 500 })
    .catch(() => false);
const focusInside = (page, selector) => page.evaluate((s) => document.activeElement?.closest(s) != null, selector);

/** What has the focus, as a short description, for the KO messages. */
const focused = (page) =>
  page.evaluate(() => {
    const element = document.activeElement;
    if (!element || element === document.body) return 'nothing (body)';
    const name = element.getAttribute('aria-label') ?? element.textContent ?? '';
    return `<${element.tagName.toLowerCase()}> "${name.trim().slice(0, 40)}"`;
  });

/** The text of the elements an element's aria-describedby points to. */
const description = (locator) =>
  locator
    .first()
    .evaluate(
      (element) =>
        (element.getAttribute('aria-describedby') ?? '')
          .split(/\s+/)
          .filter(Boolean)
          .map((id) => document.getElementById(id)?.textContent ?? '')
          .join(' '),
      null,
      { timeout: 500 },
    )
    .catch(() => '');

/** The outline drawn on the element that has the focus. */
const focusOutline = (page) =>
  page.evaluate(() => {
    const style = getComputedStyle(document.activeElement);
    return { style: style.outlineStyle, width: parseFloat(style.outlineWidth), color: style.outlineColor };
  });
/** A focus indicator of our own: neither none nor the browser's `auto` ring. */
const ownOutline = ({ style, width }) => style !== 'none' && style !== 'auto' && width >= 2;

/** WCAG contrast ratio between the text colour of an element and the first opaque background behind it. */
const contrastOf = (locator) =>
  locator
    .first()
    .evaluate(
      (element) => {
        const parse = (color) => color.match(/[\d.]+/g).map(Number);
        const background = (node) => {
          for (let current = node; current; current = current.parentElement) {
            const [r, g, b, a = 1] = parse(getComputedStyle(current).backgroundColor);
            if (a > 0) return [r, g, b];
          }
          return [255, 255, 255];
        };
        const luminance = ([r, g, b]) => {
          const [R, G, B] = [r, g, b].map((v) => {
            const c = v / 255;
            return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
          });
          return 0.2126 * R + 0.7152 * G + 0.0722 * B;
        };
        const l1 = luminance(parse(getComputedStyle(element).color));
        const l2 = luminance(background(element));
        return Math.round(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)) * 100) / 100;
      },
      null,
      { timeout: 500 },
    )
    .catch(() => 0);

/** The axe-core violations of the page, as `rule-id (n)` strings. */
async function axeViolations(page) {
  await page.addScriptTag({ path: axeSource });
  const { violations } = await page.evaluate(() => window.axe.run(document));
  return violations.map((violation) => `${violation.id} (${violation.nodes.length})`);
}

const PAGES = [
  ['index.html', 'My tickets', /^my tickets - encore$/i],
  ['create.html', 'Book a ticket', /^book a ticket - encore$/i],
];

// --- Workshop 3: page structure ----------------------------------------------
async function checkStructure(folder) {
  for (const [file, current, title] of PAGES) {
    const { page } = await open(folder, file);
    const lang = await page.getAttribute('html', 'lang');
    ok(`${file}: <html lang="en">`, lang === 'en', String(lang));
    ok(`${file}: a title that names the page, then the site`, title.test(await page.title()), await page.title());
    ok(`${file}: a banner landmark (<header>)`, (await count(page.getByRole('banner'))) === 1);
    ok(`${file}: one main landmark (<main>)`, (await count(page.getByRole('main'))) === 1);
    ok(`${file}: a contentinfo landmark (<footer>)`, (await count(page.getByRole('contentinfo'))) === 1);
    const nav = page.getByRole('navigation', { name: /main/i });
    ok(`${file}: a navigation landmark named "Main …"`, await visible(nav));
    ok(`${file}: its 2 links are list items`, (await count(nav.getByRole('listitem'))) === 2, String(await count(nav.getByRole('listitem'))));
    const currentLinks = await page.locator('[aria-current="page"]').allTextContents().catch(() => []);
    ok(`${file}: "${current}" is marked aria-current="page", and only it`, currentLinks.length === 1 && currentLinks[0].trim() === current, currentLinks.join('|'));
    ok(`${file}: one <h1>`, (await count(page.getByRole('heading', { level: 1 }))) === 1, String(await count(page.getByRole('heading', { level: 1 }))));
    await page.close();
  }
  const { page } = await open(folder);
  const levels = await page.evaluate(() =>
    [...document.querySelectorAll('h1, h2, h3, h4, h5, h6')].map((heading) => Number(heading.tagName[1])),
  );
  ok('index.html: the headings skip no level', levels.every((level, i) => i === 0 || level <= levels[i - 1] + 1), levels.join(' '));
  ok('index.html: "Bookings" and "Statistics" are <h2>', (await count(page.locator('h2', { hasText: /^Bookings$/ }))) === 1 && (await count(page.locator('h2', { hasText: /^Statistics$/ }))) === 1);
  await page.close();
}

// --- Workshop 4: images, links and buttons -----------------------------------
async function checkImagesLinks(folder) {
  const { page, errors } = await open(folder);
  const logo = page.getByRole('banner').getByRole('link', { name: /encore.*home/i });
  ok('the logo link is named by its image: "Encore - home"', (await count(logo)) === 1);
  const withoutAlt = await page.locator('img:not([alt])').count();
  ok('every <img> has an alt attribute', withoutAlt === 0, `${withoutAlt} without`);
  ok('"Book a ticket" in the content is a link to create.html', (await attr(page.getByRole('main').getByRole('link', { name: 'Book a ticket' }), 'href')) === 'create.html');
  ok('no clickable <div> left (onclick)', (await count(page.locator('[onclick]'))) === 0);
  ok('the "Read more" link says what about: mobile tickets', (await count(page.getByRole('link', { name: /mobile tickets/i }))) === 1);
  ok('5 buttons "View details of <event>"', (await count(page.getByRole('button', { name: /^view details of /i }))) === 5);
  ok('5 buttons "Cancel <event>"', (await count(page.getByRole('button', { name: /^cancel /i }))) === 5);
  const icons = await page.locator('#bookings img').evaluateAll((images) => images.map((image) => image.getAttribute('alt')));
  ok('the cancel icons are decorative (alt="")', icons.length === 5 && icons.every((alt) => alt === ''), icons.join(','));

  await page.getByRole('button', { name: /^view details of jazz on the docks/i }).click({ timeout: 500 }).catch(() => {});
  await page.waitForTimeout(50);
  ok('the details have a real "Close" button', await visible(page.getByRole('button', { name: /^close$/i })));
  await page.reload();
  await page.getByRole('button', { name: /^cancel jazz on the docks/i }).click({ timeout: 500 }).catch(() => {});
  ok('"Cancel Jazz on the Docks" removes that booking', (await count(page.getByRole('button', { name: /^cancel /i }))) === 4 && !(await visible(page.getByText('Jazz on the Docks'))));
  ok('no error in the page', errors.length === 0, errors.join('|'));
  await page.close();
}

// --- Workshop 5: data tables -------------------------------------------------
async function checkTables(folder) {
  const { page } = await open(folder);
  const table = page.getByRole('table', { name: /your bookings/i });
  ok('a table, named by its <caption>: "Your bookings"', await visible(table));
  ok('4 column headers, th scope="col"', (await count(table.locator('thead th[scope="col"]'))) === 4, String(await count(table.locator('thead th[scope="col"]'))));
  ok('5 rows of data', (await count(table.locator('tbody tr'))) === 5, String(await count(table.locator('tbody tr'))));
  ok('each event is a row header: "Jazz on the Docks"', (await count(table.getByRole('rowheader', { name: 'Jazz on the Docks' }))) === 1);
  ok('the date is a cell', (await count(table.getByRole('cell', { name: '2027-02-12' }))) === 1);
  ok('no grid of <div>s left', (await count(page.locator('.bookings-grid'))) === 0);

  // The statistics table may sit in a hidden tab panel (workshop 10): read the DOM
  const stats = await page.evaluate(() => {
    const table = document.querySelector('table.stats');
    return {
      caption: table?.querySelector('caption')?.textContent.trim() ?? '',
      cols: table?.querySelectorAll('thead th[scope="col"]').length ?? 0,
      rows: table?.querySelectorAll('tbody th[scope="row"]').length ?? 0,
    };
  });
  ok('the statistics table has a caption', /month/i.test(stats.caption), stats.caption);
  ok('… 3 column headers, th scope="col"', stats.cols === 3, String(stats.cols));
  ok('… and a row header per month, th scope="row"', stats.rows >= 3, String(stats.rows));
  await page.close();
}

// --- Workshop 6: colours, contrast and CSS -----------------------------------
async function checkDesign(folder) {
  {
    const { page } = await open(folder);
    const footer = await contrastOf(page.locator('footer p'));
    ok('the footer text reaches 4.5:1', footer >= 4.5, `${footer}:1`);
    const count_ = await contrastOf(page.locator('#results-count'));
    ok('the result count reaches 4.5:1', count_ >= 4.5, `${count_}:1`);
    const nav = await contrastOf(page.locator('.site-nav a'));
    ok('the header links reach 4.5:1 on the blue header', nav >= 4.5, `${nav}:1`);
    const row = (await page.locator('#bookings > *').first().textContent({ timeout: 500 }).catch(() => '')) ?? '';
    ok('the status is written, not only shown by a coloured dot', /confirmed|waiting/i.test(row), row.trim().replace(/\s+/g, ' ').slice(0, 60));
    const fontSize = await page.evaluate(() => getComputedStyle(document.body).fontSize);
    ok('the text follows the browser font size (rem, not px)', fontSize === '16px', `body is ${fontSize} with the default 16px`);
    await page.close();
  }
  {
    const { page } = await open(folder, 'index.html', { viewport: { width: 320, height: 640 } });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    ok('at 320px wide, no horizontal scroll (reflow)', overflow <= 1, `${overflow}px too wide`);
    await page.close();
  }
  {
    const { page } = await open(folder, 'index.html', { reducedMotion: 'reduce' });
    const animation = await page.locator('.banner').evaluate((element) => getComputedStyle(element).animationName);
    ok('with prefers-reduced-motion: reduce, the banner does not move', animation === 'none', animation);
    await page.close();
  }
}

// --- Workshop 7: keyboard and focus ------------------------------------------
async function checkKeyboard(folder) {
  for (const [file] of PAGES) {
    const { page } = await open(folder, file);
    await page.keyboard.press('Tab');
    const first = await page.evaluate(() => ({
      tag: document.activeElement.tagName,
      href: document.activeElement.getAttribute('href'),
    }));
    const isSkipLink = first.tag === 'A' && first.href === '#main';
    ok(`${file}: the first Tab lands on a skip link to #main`, isSkipLink, await focused(page));
    if (isSkipLink) {
      const box = await page.evaluate(() => document.activeElement.getBoundingClientRect().toJSON());
      ok(`${file}: the focused skip link is on screen`, box.top >= 0 && box.height > 0, JSON.stringify(box));
      await page.keyboard.press('Enter');
      ok(`${file}: activating it moves the focus to <main>`, await focusInside(page, 'main'), await focused(page));
    }
    await page.close();
  }

  const { page, errors } = await open(folder);
  const positive = await page.evaluate(() => [...document.querySelectorAll('[tabindex]')].filter((element) => element.tabIndex > 0).length);
  ok('no positive tabindex', positive === 0, `${positive} found`);

  // The header, in tab order: what the eyes see — the logo, My tickets, Book a ticket
  await page.keyboard.press('Tab'); // the skip link, if any
  const order = [];
  for (let i = 0; i < 3; i++) {
    await page.keyboard.press('Tab');
    order.push(await page.evaluate(() => document.activeElement.textContent.trim() || document.activeElement.querySelector('img')?.alt || '?'));
  }
  ok('Tab follows the visual order: logo, My tickets, Book a ticket', order.slice(1).join(' | ') === 'My tickets | Book a ticket', order.join(' | '));
  const outline = await focusOutline(page);
  ok('a focused link shows our own outline (≥ 2px)', ownOutline(outline), `${await focused(page)} ${JSON.stringify(outline)}`);
  ok('in the blue header, the outline is not blue', !/rgb\(29, 78, 216\)/.test(outline.color), outline.color);

  await page.locator('#bookings .btn-cancel').first().focus().catch(() => {});
  await page.keyboard.press('Enter');
  await page.waitForTimeout(50);
  const where = await focused(page);
  ok('cancelling a booking moves the focus somewhere useful, not to <body>', where !== 'nothing (body)', where);
  ok('no error in the page', errors.length === 0, errors.join('|'));
  await page.close();
}

// --- Workshop 8: forms -------------------------------------------------------
async function checkForm(folder) {
  {
    const { page } = await open(folder);
    ok('index.html: the search field has a visible label "Search by event"', (await count(page.getByRole('searchbox', { name: /search by event/i }))) === 1 && (await count(page.locator('label[for="search"]'))) === 1);
    await page.close();
  }
  const { page, errors } = await open(folder, 'create.html');
  const lastName = page.getByLabel(/^last name/i);
  const firstName = page.getByLabel(/^first name/i);
  const submit = page.getByRole('button', { name: /^book$/i });
  const hasFields = (await count(lastName)) === 1 && (await count(firstName)) === 1;
  ok('"Last name" and "First name" are labelled fields', hasFields);
  ok('they are required', hasFields && (await attr(lastName, 'required')) !== null && (await attr(firstName, 'required')) !== null);
  ok('… they declare their purpose: autocomplete family-name and given-name (WCAG 1.3.5)', (await attr(lastName, 'autocomplete')) === 'family-name' && (await attr(firstName, 'autocomplete')) === 'given-name');
  ok('a labelled "Event" select', (await count(page.getByRole('combobox', { name: /^event/i }))) === 1);
  ok('a labelled "Number of tickets" field, type="number"', (await attr(page.getByLabel(/^number of tickets/i), 'type')) === 'number');
  ok('a fieldset "Event"', await visible(page.getByRole('group', { name: /^event/i })));
  ok('a fieldset "Ticket type" with 2 labelled radios', (await count(page.getByRole('group', { name: /ticket type/i }).getByRole('radio'))) === 2 && (await count(page.getByRole('radio', { name: /^reduced/i }))) === 1);
  ok('a fieldset "Your details"', await visible(page.getByRole('group', { name: /your details/i })));
  const email = page.getByRole('textbox', { name: /^email/i });
  ok('a labelled "Email" field, type="email"', (await attr(email, 'type')) === 'email');
  ok('… autocomplete="email"', (await attr(email, 'autocomplete')) === 'email');
  ok('… its hint is tied with aria-describedby', /send your tickets/i.test(await description(email)), await description(email));

  if (hasFields && (await count(submit)) === 1) {
    await submit.click();
    await page.waitForTimeout(100);
    ok('an empty submit does not leave the page', page.url().endsWith('create.html'), page.url());
    ok('both fields are aria-invalid="true"', (await attr(lastName, 'aria-invalid')) === 'true' && (await attr(firstName, 'aria-invalid')) === 'true');
    ok('the error message of "Last name" is tied to it (aria-describedby)', /last name/i.test(await description(lastName)), await description(lastName));
    const summary = page.getByRole('alert');
    ok('an error summary, role="alert"', await visible(summary));
    const links = await summary.getByRole('link').evaluateAll((items) => items.map((link) => link.getAttribute('href'))).catch(() => []);
    ok('it links to each field in error', links.includes('#last-name') && links.includes('#first-name'), links.join(','));
    ok('the focus is on the first field in error', await isFocused(lastName), await focused(page));
    const border = await lastName.evaluate((input) => getComputedStyle(input).borderTopWidth);
    ok('a field in error has a thicker border, not just another colour', parseFloat(border) >= 2, border);

    await lastName.fill('Lovelace');
    await submit.click();
    await page.waitForTimeout(100);
    ok('a fixed field loses aria-invalid', (await attr(lastName, 'aria-invalid')) !== 'true');
    ok('the summary only lists what is left', (await count(page.getByRole('alert').getByRole('link'))) === 1);

    await firstName.fill('Ada');
    await submit.click();
    await page.waitForTimeout(100);
    ok('a valid submit removes the summary', (await count(page.getByRole('alert'))) === 0);
    const status = await page.getByRole('status').first().textContent({ timeout: 500 }).catch(() => '');
    ok('… and announces the success in a role="status" region', /ada lovelace/i.test(status ?? '') && /booked/i.test(status ?? ''), status ?? '');
  } else {
    ok('a submit button "Book"', false);
  }
  ok('no error in the page', errors.length === 0, errors.join('|'));
  await page.close();
}

// --- Workshop 9: ARIA — a disclosure and a live region -----------------------
async function checkAria(folder) {
  const { page, errors } = await open(folder);
  const toggle = page.getByRole('button', { name: /^filters$/i });
  const confirmed = page.getByRole('checkbox', { name: /^confirmed$/i });
  ok('"Filters" is a button with aria-expanded="false"', (await attr(toggle, 'aria-expanded')) === 'false', String(await attr(toggle, 'aria-expanded')));
  const controls = await attr(toggle, 'aria-controls');
  const target = controls ? await page.evaluate((id) => document.getElementById(id)?.querySelector('input') != null, controls) : false;
  ok('aria-controls points to the panel of filters', target, String(controls));
  await toggle.focus().catch(() => {});
  await page.keyboard.press('Enter');
  ok('Enter expands it: aria-expanded="true", the filters are shown', (await attr(toggle, 'aria-expanded')) === 'true' && (await visible(confirmed)));
  await page.keyboard.press('Space');
  ok('Space collapses it: aria-expanded="false", the filters are hidden', (await attr(toggle, 'aria-expanded')) === 'false' && !(await visible(confirmed)));

  const status = page.getByRole('status');
  ok('the result count is a role="status" region, in the page from the start', (await count(status)) === 1 && /5 bookings/.test((await status.textContent().catch(() => '')) ?? ''));
  await page.getByRole('searchbox').first().fill('jazz').catch(() => {});
  ok('typing a search updates it: "1 booking shown"', /1 booking/.test((await status.textContent().catch(() => '')) ?? ''));
  ok('no error in the page', errors.length === 0, errors.join('|'));
  await page.close();
}

// --- Workshop 10: a dialog and tabs ------------------------------------------
async function checkDialog(folder) {
  const { page, errors } = await open(folder);
  const trigger = page.getByRole('button', { name: /^view details of the little prince/i });
  const dialog = page.getByRole('dialog');
  ok('no dialog shown at start', !(await visible(dialog)));
  if ((await count(trigger)) === 1) {
    await trigger.focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(100);
    ok('Enter on "View details of The Little Prince" opens a dialog', await visible(dialog));
    ok('it is modal: a <dialog> opened with showModal()', await page.evaluate(() => document.querySelector('dialog:modal') !== null));
    ok('it is named after the event (aria-labelledby on its heading)', (await count(page.getByRole('dialog', { name: /the little prince/i }))) === 1);
    ok('the focus moved into it', await focusInside(page, 'dialog'), await focused(page));
    // A modal <dialog> lets Tab go out to the browser's own UI, never to the page behind
    let behind = false;
    for (let i = 0; i < 4; i++) {
      await page.keyboard.press('Tab');
      behind ||= await focusInside(page, 'header, main, footer, .skip-link');
    }
    ok('Tab never reaches the page behind (inert)', !behind, await focused(page));
    await page.keyboard.press('Escape');
    await page.waitForTimeout(100);
    ok('Escape closes it', !(await visible(dialog)));
    ok('the focus is back on the button that opened it', await isFocused(trigger), await focused(page));
    await trigger.click({ timeout: 500 }).catch(() => {});
    await page.getByRole('dialog').getByRole('button', { name: /^close$/i }).click({ timeout: 500 }).catch(() => {});
    await page.waitForTimeout(100);
    ok('the Close button closes it', !(await visible(dialog)));
    ok('… and the focus is back on the button', await isFocused(trigger), await focused(page));
  } else {
    ok('a button "View details of The Little Prince"', false);
  }
  ok('no error in the page', errors.length === 0, errors.join('|'));
  await page.close();
}

async function checkTabs(folder) {
  const { page, errors } = await open(folder);
  const bookings = page.getByRole('tab', { name: 'Bookings' });
  const stats = page.getByRole('tab', { name: 'Statistics' });
  ok('a tablist with 2 tabs: Bookings, Statistics', (await count(page.getByRole('tablist'))) === 1 && (await count(page.getByRole('tab'))) === 2);
  ok('Bookings is selected, Statistics is not', (await attr(bookings, 'aria-selected')) === 'true' && (await attr(stats, 'aria-selected')) === 'false');
  ok('one tab stop: the unselected tab has tabindex="-1"', (await attr(stats, 'tabindex')) === '-1');
  ok('a tabpanel named "Bookings" (aria-labelledby)', (await count(page.getByRole('tabpanel', { name: 'Bookings' }))) === 1);
  if ((await count(bookings)) === 1 && (await count(stats)) === 1) {
    await bookings.focus();
    await page.keyboard.press('ArrowRight');
    ok('ArrowRight selects and focuses Statistics', (await attr(stats, 'aria-selected')) === 'true' && (await isFocused(stats)), await focused(page));
    ok('… shows its panel, hides the other', (await visible(page.getByRole('tabpanel', { name: 'Statistics' }))) && !(await visible(page.getByRole('tabpanel', { name: 'Bookings' }))));
    ok('… and swaps the tab stops', (await attr(bookings, 'tabindex')) === '-1' && (await attr(stats, 'tabindex')) !== '-1');
    await page.keyboard.press('ArrowRight');
    ok('ArrowRight on the last tab wraps to the first', (await attr(bookings, 'aria-selected')) === 'true' && (await isFocused(bookings)));
    await page.keyboard.press('ArrowLeft');
    ok('ArrowLeft on the first tab wraps to the last', await isFocused(stats));
    await page.keyboard.press('Home');
    ok('Home goes to the first tab', await isFocused(bookings));
    await page.keyboard.press('End');
    ok('End goes to the last tab', await isFocused(stats));
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    ok('Tab leaves the tablist', !(await focusInside(page, '[role="tablist"]')), await focused(page));
  }
  ok('no error in the page', errors.length === 0, errors.join('|'));
  await page.close();
}

// --- Workshop 12: axe-core finds nothing, in every state of the app -----------
async function checkAxe(folder) {
  for (const [file] of PAGES) {
    const { page } = await open(folder, file);
    const violations = await axeViolations(page);
    ok(`${file}: no axe violation`, violations.length === 0, violations.join(', '));
    await page.close();
  }
  {
    const { page } = await open(folder, 'create.html');
    await page.getByRole('button', { name: /^book$/i }).click({ timeout: 500 }).catch(() => {});
    await page.waitForTimeout(100);
    const violations = await axeViolations(page);
    ok('create.html, form in error: no axe violation', violations.length === 0, violations.join(', '));
    await page.close();
  }
  {
    const { page } = await open(folder);
    await page.getByRole('button', { name: /^filters$/i }).click({ timeout: 500 }).catch(() => {});
    await page.getByRole('tab', { name: 'Statistics' }).click({ timeout: 500 }).catch(() => {});
    const violations = await axeViolations(page);
    ok('index.html, filters open, Statistics tab: no axe violation', violations.length === 0, violations.join(', '));
    await page.close();
  }
  {
    const { page } = await open(folder);
    await page.getByRole('button', { name: /^view details/i }).first().click({ timeout: 500 }).catch(() => {});
    await page.waitForTimeout(100);
    const violations = await axeViolations(page);
    ok('index.html, dialog open: no axe violation', violations.length === 0, violations.join(', '));
    await page.close();
  }
  // What axe cannot judge on its own: the keyboard
  const { page } = await open(folder);
  await page.getByRole('button', { name: /^view details/i }).first().focus().catch(() => {});
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  ok('a "View details" button focused from the keyboard shows an outline', ownOutline(await focusOutline(page)), JSON.stringify(await focusOutline(page)));
  await page.close();
}

// --- The workshops -----------------------------------------------------------
// Each one starts from the solution of the previous one. Its check replays the
// checks of the workshops before it: nothing done earlier gets broken.
// Workshops 1 and 2 (a screen reader, an audit) have nothing to run.
const ALL = [checkStructure, checkImagesLinks, checkTables, checkDesign, checkKeyboard, checkForm, checkAria];
const WORKSHOPS = [
  ['03_structure', ALL.slice(0, 1)],
  ['04_images_links', ALL.slice(0, 2)],
  ['05_tables', ALL.slice(0, 3)],
  ['06_design', ALL.slice(0, 4)],
  ['07_keyboard_focus', ALL.slice(0, 5)],
  ['08_forms', ALL.slice(0, 6)],
  ['09_aria', ALL],
  ['10_components', [...ALL, checkDialog, checkTabs]],
  ['12_automated_audit', [...ALL, checkDialog, checkTabs, checkAxe]],
];

for (const [folder, checks] of WORKSHOPS) {
  if (skip(folder)) continue;
  console.log(`Workshop ${folder}`);
  for (const check of checks) await check(folder);
}

await browser.close();
server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail === 0 && pass > 0 ? 0 : 1);
