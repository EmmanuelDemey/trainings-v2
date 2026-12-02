// Generates every stage of the Encore app for the a11y training.
//   node scripts/generate-app.mjs .   (from the training folder)
// Stage s: starter of workshop N = N - 0.5, solution of workshop N = N.
// has(n): the fixes of workshop n are applied. todo(n): this is the starter of workshop n.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.argv[2];
if (!root) throw new Error('usage: node scripts/generate-app.mjs <training folder>');

const LOGO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32"><path d="M4 9h24v5a3 3 0 0 0 0 6v5H4v-5a3 3 0 0 0 0-6z" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><path d="M20 9v16" stroke="#fff" stroke-width="2" stroke-dasharray="2 2"/></svg>
`;
const CANCEL = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#b91c1c" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/></svg>
`;
const WALLET = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#1e3a8a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>\n`;

function stage(s, { todos = true } = {}) {
  const has = (n) => s >= n;
  const todo = (n) => todos && s === n - 0.5;
  const T = (n, indent, text) => (todo(n) ? `${indent}<!-- TODO workshop ${n}: ${text} -->\n` : '');
  const TJ = (n, indent, text) => (todo(n) ? `${indent}// TODO workshop ${n}: ${text}\n` : '');
  const TC = (n, indent, text) => (todo(n) ? `${indent}/* TODO workshop ${n}: ${text} */\n` : '');
  const tabs = s >= 9.5;
  const regress = s === 11.5;
  return { s, has, todo, T, TJ, TC, tabs, regress };
}

// ---------------------------------------------------------------- shared parts
function head(st, title, { lang = true } = {}) {
  const { has, T } = st;
  return `<!DOCTYPE html>
${T(3, '', 'the language of the page, and a title that says which page this is')}<html${has(3) && lang ? ' lang="en"' : ''}>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${has(3) ? `${title} - Encore` : 'Encore'}</title>
    <link rel="stylesheet" href="style.css" />
  </head>
  <body>
`;
}

function header(st, current) {
  const { has, T } = st;
  const mark = (page) => (current === page ? (has(3) ? ' aria-current="page"' : ' class="active"') : '');
  const home = `<a href="index.html"${mark('home')}>My tickets</a>`;
  const add = `<a href="create.html"${mark('add')}>Book a ticket</a>`;
  // Until workshop 7, the HTML order is reversed, and CSS row-reverse puts Home first on screen
  const links = has(7) ? [home, add] : [add, home];
  let out = '';
  out += T(7, '    ', 'a skip link, first in the page, to #main');
  if (has(7)) out += `    <a class="skip-link" href="#main">Skip to main content</a>\n\n`;
  out += T(3, '    ', 'this is the banner of the page');
  out += has(3) ? `    <header class="site-header">\n` : `    <div class="site-header">\n`;
  out += T(4, '      ', 'the logo is the only content of this link: what is its name?');
  out += `      <a class="brand" href="index.html"><img src="logo.svg" width="32" height="32"${has(4) ? ' alt="Encore - home"' : ''} /></a>\n`;
  out += T(3, '      ', 'a navigation landmark, named, with a list, and the current page marked');
  out += T(7, '      ', 'the order of these links on screen is not their order in the HTML');
  if (has(3)) {
    out += `      <nav class="site-nav" aria-label="Main menu">\n        <ul>\n`;
    for (const link of links) out += `          <li>${link}</li>\n`;
    out += `        </ul>\n      </nav>\n`;
  } else {
    out += `      <div class="site-nav">\n`;
    for (const link of links) out += `        ${link}\n`;
    out += `      </div>\n`;
  }
  out += has(3) ? `    </header>\n` : `    </div>\n`;
  return out;
}

function mainOpen(st) {
  if (!st.has(3)) return `\n    <div class="content" id="main">\n`;
  return `\n    <main id="main"${st.has(7) ? ' tabindex="-1"' : ''}>\n`;
}
const mainClose = (st) => (st.has(3) ? `    </main>\n` : `    </div>\n`);

function footer(st) {
  const { has, T } = st;
  return `\n${T(3, '    ', 'the content information of the page')}${has(3) ? '    <footer>' : '    <div class="footer">'}
      <p>Encore - Digital Accessibility training</p>
${has(3) ? '    </footer>' : '    </div>'}
`;
}

const heading = (st, level, text, attrs = '') =>
  st.has(3)
    ? `<h${level}${attrs}>${text}</h${level}>`
    : `<div class="${level === 1 ? 'page-title' : 'section-title'}"${attrs}>${text}</div>`;

// ---------------------------------------------------------------- index.html
function indexHtml(st) {
  const { has, T, tabs, regress } = st;
  let out = head(st, 'My tickets') + header(st, 'home') + mainOpen(st);
  out += T(3, '      ', 'the heading of the page');
  out += `      ${heading(st, 1, 'My tickets')}\n\n`;

  out += `      <p class="banner">\n`;
  if (st.s >= 11.5) out += `        <img class="banner-icon" src="wallet.svg" width="24" height="24"${regress ? '' : ' alt=""'} />\n`;
  out += T(4, '        ', '"Read more" about what? Out of context, this link says nothing');
  out += `        New: add your tickets to your phone wallet.\n`;
  out += has(4)
    ? `        <a href="https://en.wikipedia.org/wiki/Mobile_ticketing">Read more about mobile tickets</a>\n`
    : `        <a href="https://en.wikipedia.org/wiki/Mobile_ticketing">Read more</a>\n`;
  out += `      </p>\n\n`;

  out += T(4, '      ', 'this goes to another page: a link, not a clickable <div>');
  out += has(4)
    ? `      <a class="button" href="create.html">Book a ticket</a>\n\n`
    : `      <div class="button" onclick="location.href = 'create.html'">Book a ticket</div>\n\n`;

  if (tabs) {
    out += T(10, '      ', 'the tabs pattern: tablist, tab, tabpanel, aria-selected, the arrow keys');
    if (has(10)) {
      out += `      <div class="tabs" role="tablist" aria-label="Views">
        <button type="button" role="tab" id="tab-bookings" aria-selected="true" aria-controls="panel-bookings">Bookings</button>
        <button type="button" role="tab" id="tab-stats" aria-selected="false" aria-controls="panel-stats" tabindex="-1">Statistics</button>
      </div>\n\n`;
    } else {
      out += `      <div class="tabs">
        <div class="tab active" data-panel="panel-bookings">Bookings</div>
        <div class="tab" data-panel="panel-stats">Statistics</div>
      </div>\n\n`;
    }
  }

  // --- Bookings panel
  const bookingsOpen = has(10)
    ? `<section class="panel" id="panel-bookings" role="tabpanel" aria-labelledby="tab-bookings">`
    : has(3)
      ? `<section class="panel" id="panel-bookings" aria-labelledby="bookings-heading">`
      : `<div class="panel" id="panel-bookings">`;
  out += `      ${bookingsOpen}\n`;
  out += `        ${heading(st, 2, 'Bookings', ' id="bookings-heading"')}\n\n`;
  out += `        <div class="toolbar">\n`;
  out += T(8, '          ', 'a placeholder is not a label');
  out += T(7, '          ', 'this field jumps the queue in the tab order');
  if (has(8)) {
    out += `          <div>\n            <label for="search">Search by event</label>\n            <input type="search" id="search" />\n          </div>\n`;
  } else {
    out += `          <input type="text" id="search" placeholder="Search by event…"${has(7) ? '' : ' tabindex="3"'} />\n`;
  }
  out += T(9, '          ', 'a disclosure button: say whether it is expanded, and what it controls');
  out += `          <button type="button" id="filters-toggle"${has(9) ? ` aria-expanded="false" aria-controls="${regress ? 'filter-panel' : 'filters'}"` : ''}>Filters</button>\n`;
  out += `        </div>\n\n`;
  out += `        <div class="filters" id="filters" hidden>
          <fieldset>
            <legend>Status</legend>
            <input type="checkbox" id="filter-confirmed" checked />
            <label for="filter-confirmed">Confirmed</label>
            <input type="checkbox" id="filter-waiting" checked />
            <label for="filter-waiting">Waiting list</label>
          </fieldset>
        </div>\n\n`;
  out += T(9, '        ', 'screen reader users never hear this number change');
  out += `        <p class="results-count" id="results-count"${has(9) ? ' role="status"' : ''}></p>\n\n`;

  if (has(5)) {
    out += `        <div class="table-scroll">
          <table class="bookings">
            <caption>Your bookings</caption>
            <thead>
              <tr>
                <th scope="col">Event</th>
                <th scope="col">Date</th>
                <th scope="col">Status</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody id="bookings">
              <!-- Rows rendered by script.js -->
            </tbody>
          </table>
        </div>\n`;
  } else {
    out += T(5, '        ', 'this grid of <div>s is a table, without the semantics of one');
    out += `        <div class="bookings-grid">
          <div class="row header-row">
            <div>Event</div>
            <div>Date</div>
            <div>Status</div>
            <div>Actions</div>
          </div>
          <div id="bookings">
            <!-- Rows rendered by script.js -->
          </div>
        </div>\n`;
  }
  out += has(3) ? `      </section>\n\n` : `      </div>\n\n`;

  // --- Statistics panel
  const statsOpen = has(10)
    ? `<section class="panel" id="panel-stats" role="tabpanel" aria-labelledby="tab-stats" tabindex="0" hidden>`
    : has(3)
      ? `<section class="panel" id="panel-stats" aria-labelledby="stats-heading"${tabs ? ' hidden' : ''}>`
      : `<div class="panel" id="panel-stats">`;
  out += `      ${statsOpen}\n`;
  out += T(3, '        ', 'a heading of the right level');
  out += `        ${has(3) ? '<h2 id="stats-heading">Statistics</h2>' : '<h4>Statistics</h4>'}\n`;
  out += T(5, '        ', 'a caption, and header cells for the columns and for the rows');
  if (has(5)) {
    out += `        <div class="table-scroll">
          <table class="stats">
            <caption>Bookings by month</caption>
            <thead>
              <tr>
                <th scope="col">Month</th>
                <th scope="col">Confirmed</th>
                <th scope="col">Waiting list</th>
              </tr>
            </thead>
            <tbody id="stats"></tbody>
          </table>
        </div>\n`;
  } else {
    out += `        <table class="stats">
          <tbody>
            <tr class="stats-head">
              <td>Month</td>
              <td>Confirmed</td>
              <td>Waiting list</td>
            </tr>
          </tbody>
          <tbody id="stats"></tbody>
        </table>\n`;
  }
  out += has(3) ? `      </section>\n` : `      </div>\n`;
  out += mainClose(st) + footer(st);

  // --- Details
  out += '\n';
  out += T(10, '    ', 'a modal dialog: native <dialog> and showModal()');
  if (has(10)) {
    out += `    <dialog class="details" id="details" aria-labelledby="details-title">
      <h2 id="details-title">Details</h2>
      <dl id="details-content"></dl>
      <form method="dialog">
        <button type="submit">Close</button>
      </form>
    </dialog>\n`;
  } else {
    out += `    <div class="modal-overlay" id="modal-overlay"></div>
    <div class="modal" id="details">
${T(4, '      ', 'a clickable <div> is not a button')}      ${has(4) ? '<button type="button" class="modal-close" id="details-close">Close</button>' : '<div class="modal-close" id="details-close">Close</div>'}
      ${heading(st, 2, 'Details', ' id="details-title"')}
      <dl id="details-content"></dl>
    </div>\n`;
  }
  out += `\n    <script src="script.js"></script>\n  </body>\n</html>\n`;
  return out;
}

// ---------------------------------------------------------------- create.html
function createHtml(st) {
  const { has, T, regress } = st;
  let out = head(st, 'Book a ticket', { lang: !regress });
  out += header(st, 'add') + mainOpen(st);
  out += `      ${heading(st, 1, 'Book a ticket')}\n\n`;
  out += T(8, '      ', 'the success message must be announced');
  out += `      <p class="status-message" id="form-status"${has(8) ? ' role="status"' : ''}></p>\n\n`;
  out += T(8, '      ', 'labels, groups, required fields, autocomplete: rewrite this form');
  if (has(8)) {
    out += `      <form id="create-form" novalidate>
        <p>Fields marked with <span aria-hidden="true">*</span> are required.</p>

        <fieldset>
          <legend>Event</legend>

          <label for="event">Event</label>
          <select id="event" name="event">
            <option>Jazz on the Docks - 12 February</option>
            <option>The Little Prince - 5 March</option>
            <option>Indie Film Night - 19 March</option>
            <option>Electro Festival - 2 April</option>
            <option>Symphony No. 9 - 23 April</option>
          </select>

          <label for="tickets">Number of tickets</label>
          <input type="number" id="tickets" name="tickets" min="1" max="6" value="1" />
        </fieldset>

        <fieldset>
          <legend>Ticket type</legend>
          <div class="radio">
            <input type="radio" id="type-standard" name="type" value="standard" checked />
            <label for="type-standard">Standard</label>
          </div>
          <div class="radio">
            <input type="radio" id="type-reduced" name="type" value="reduced" />
            <label for="type-reduced">Reduced (students, job seekers)</label>
          </div>
        </fieldset>

        <fieldset>
          <legend>Your details</legend>

          <label for="last-name">Last name <span aria-hidden="true">*</span></label>
          <input type="text" id="last-name" name="lastName" required autocomplete="family-name" />

          <label for="first-name">First name <span aria-hidden="true">*</span></label>
          <input type="text" id="first-name" name="firstName" required autocomplete="given-name" />

          <label for="email">Email <span class="sr-only">(optional)</span></label>
          <p class="hint" id="email-hint">We send your tickets to this address. Leave it empty to collect them at the box office.</p>
          <input type="email" id="email" name="email" autocomplete="email" aria-describedby="email-hint" />
        </fieldset>

        <button type="submit">Book</button>
      </form>\n`;
  } else {
    out += `      <form id="create-form">
        <div class="group">
          <div class="group-title">Event</div>
          <select id="event" name="event">
            <option>Jazz on the Docks - 12 February</option>
            <option>The Little Prince - 5 March</option>
            <option>Indie Film Night - 19 March</option>
            <option>Electro Festival - 2 April</option>
            <option>Symphony No. 9 - 23 April</option>
          </select>
          <span class="hint">Number of tickets</span>
          <input type="text" id="tickets" name="tickets" value="1" />
        </div>

        <div class="group">
          <div class="group-title">Ticket type</div>
          <input type="radio" id="type-standard" name="type" value="standard" checked /> Standard
          <input type="radio" id="type-reduced" name="type" value="reduced" /> Reduced (students, job seekers)
        </div>

        <div class="group">
          <div class="group-title">Your details</div>
          <input type="text" id="last-name" name="lastName" placeholder="Last name *" />
          <input type="text" id="first-name" name="firstName" placeholder="First name *" />
          <span class="hint">We send your tickets to this address. Leave it empty to collect them at the box office.</span>
          <input type="text" id="email" name="email" placeholder="Email" />
        </div>

        <button type="submit">Book</button>
      </form>\n`;
  }
  out += mainClose(st) + footer(st);
  out += `\n    <script src="script.js"></script>\n  </body>\n</html>\n`;
  return out;
}

// ---------------------------------------------------------------- style.css
function styleCss(st) {
  const { has, TC, regress } = st;
  return `/* Encore - Digital Accessibility training */

*,
*::before,
*::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

:root {
  --color-primary: #1d4ed8;
  --color-primary-dark: #1e3a8a;
  --color-text: #1e293b;
${TC(6, '  ', 'this grey on white: measure its contrast')}  --color-text-light: ${has(6) && !regress ? '#52606d' : '#9ca3af'};
${TC(6, '  ', 'this light blue on the blue header: measure its contrast')}  --color-header-link: ${has(6) ? '#ffffff' : '#93c5fd'};
  --color-bg: #ffffff;
  --color-bg-alt: #f1f5f9;
  --color-border: #cbd5e1;
  --color-error: #b91c1c;
  --color-confirmed: #15803d;
  --color-waiting: #b45309;
  --color-focus: #1d4ed8;
  --font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
}

html {
  font-size: 100%;
}

${TC(6, '', 'px ignores the font size the user chose in the browser: use rem')}body {
  font-family: var(--font-family);
  font-size: ${has(6) ? '1rem' : '15px'};
  color: var(--color-text);
  background-color: var(--color-bg);
  line-height: 1.5;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

${TC(7, '', 'the focus indicator is gone, for everybody')}${has(7) ? `a:focus-visible,
button:focus-visible,
input:focus-visible,
[tabindex]:focus-visible {
  outline: 3px solid var(--color-focus);
  outline-offset: 2px;
}

/* On the blue header, a blue outline would not show */
.site-header a:focus-visible,
.skip-link:focus-visible {
  outline-color: #fbbf24;
}
${regress ? `
.btn-details:focus-visible {
  outline: none;
}
` : ''}
/* The target of the skip link takes the focus, but is not a control */
main:focus {
  outline: none;
}

.skip-link {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 200;
  padding: 0.5rem 1rem;
  background-color: var(--color-text);
  color: #ffffff;
  font-weight: 600;
  transform: translateY(-100%);
}

.skip-link:focus {
  transform: none;
}` : `*:focus {
  outline: none;
}`}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
  border: 0;
}

/* --- Header --- */
.site-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem 2rem;
  padding: 0.75rem 1.5rem;
  background-color: var(--color-primary);
}

.brand {
  display: inline-flex;
}

.site-nav,
.site-nav ul {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1.5rem;
  list-style: none;
}

${has(7) ? '' : `${TC(7, '', 'the screen shows My tickets first, the keyboard reaches Book a ticket first')}.site-nav,
.site-nav ul {
  flex-direction: row-reverse;
  justify-content: flex-end;
}

`}.site-nav a {
  color: var(--color-header-link);
  text-decoration: none;
  padding: 0.25rem 0;
}

.site-nav a:hover {
  text-decoration: underline;
}

/* The current page, for the eyes: aria-current already tells assistive tech */
.site-nav .active,
.site-nav [aria-current="page"] {
  font-weight: 700;
  border-bottom: 2px solid currentColor;
}

/* --- Main --- */
${TC(6, '', 'a fixed width: at 320px wide, the page scrolls sideways')}.content,
main {
  flex: 1;
  ${has(6) ? 'width: 100%;\n  max-width: 60rem;' : 'width: 960px;'}
  margin: 0 auto;
  padding: ${has(6) ? '1.5rem 1rem' : '24px 32px'};
}

h1,
.page-title {
  font-size: ${has(6) ? '2rem' : '30px'};
  font-weight: 700;
  margin-bottom: 1rem;
}

h2,
h4,
.section-title {
  font-size: ${has(6) ? '1.5rem' : '22px'};
  font-weight: 700;
  margin: 1.5rem 0 0.75rem;
}

/* --- Banner --- */
.banner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  margin-bottom: 1rem;
  border-left: 4px solid var(--color-primary);
  background-color: #dbeafe;
}

.banner a {
  color: var(--color-primary-dark);
}

${TC(6, '', 'some users get dizzy from motion: respect prefers-reduced-motion')}${has(6) ? `@media (prefers-reduced-motion: no-preference) {
  .banner {
    animation: pulse 1.5s ease-in-out infinite alternate;
  }
}` : `.banner {
  animation: pulse 1.5s ease-in-out infinite alternate;
}`}

@keyframes pulse {
  to {
    transform: scale(1.02);
  }
}

/* --- Buttons, and links that look like buttons --- */
button,
.button {
  display: inline-block;
  min-height: 2.5rem;
  padding: 0.5rem 1rem;
  border: 1px solid var(--color-primary);
  border-radius: 4px;
  background-color: var(--color-primary);
  color: #ffffff;
  font: inherit;
  text-decoration: none;
  cursor: pointer;
}

button:hover,
.button:hover {
  background-color: var(--color-primary-dark);
}

/* --- Toolbar and filters --- */
.toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  gap: 0.5rem 1rem;
  margin: 1rem 0;
}

.toolbar label {
  display: block;
  font-weight: 600;
}

input[type="text"],
input[type="search"],
input[type="email"],
input[type="date"] {
  display: block;
  width: 100%;
  max-width: 24rem;
  padding: 0.5rem 0.75rem;
  border: 1px solid #64748b;
  border-radius: 4px;
  font: inherit;
}

.filters fieldset {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  border: 1px solid var(--color-border);
  border-radius: 4px;
}

.results-count {
  color: var(--color-text-light);
  margin: 0.5rem 0;
}

/* --- Tabs --- */
.tabs {
  display: flex;
  gap: 0.25rem;
  margin-top: 1.5rem;
  border-bottom: 2px solid var(--color-primary);
}

.tab,
[role="tab"] {
  min-height: 2.5rem;
  padding: 0.5rem 1rem;
  border: 1px solid var(--color-border);
  border-bottom: none;
  border-radius: 4px 4px 0 0;
  background-color: var(--color-bg-alt);
  color: var(--color-text);
  cursor: pointer;
}

.tab.active,
[role="tab"][aria-selected="true"] {
  background-color: var(--color-primary);
  border-color: var(--color-primary);
  color: #ffffff;
  font-weight: 700;
}

/* --- Tables --- */
.table-scroll {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
}

caption {
  text-align: left;
  font-weight: 700;
  padding: 0.5rem 0;
}

th,
td,
.bookings-grid .row > div {
  padding: 0.5rem 0.75rem;
  border-bottom: 1px solid var(--color-border);
  text-align: left;
  vertical-align: middle;
}

thead th,
.header-row > div,
.stats-head td {
  background-color: var(--color-bg-alt);
  font-weight: 700;
}

tbody th {
  font-weight: 600;
}

.bookings-grid .row {
  display: grid;
  grid-template-columns: 14rem 9rem 8rem 1fr;
}

.btn-details {
  /* Keeps its .sr-only text inside it: an absolute child of nothing widens the page */
  position: relative;
  min-height: 2rem;
  padding: 0.25rem 0.75rem;
  margin-right: 0.5rem;
}

.btn-cancel {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 2rem;
  min-height: 2rem;
  padding: 0.25rem;
  border: 1px solid var(--color-border);
  border-radius: 4px;
  background-color: var(--color-bg);
  vertical-align: middle;
  cursor: pointer;
}

.btn-cancel:hover {
  background-color: #fee2e2;
}

.status-dot {
  display: inline-block;
  width: 0.75rem;
  height: 0.75rem;
  border-radius: 50%;
  margin-right: 0.375rem;
}

.status-dot.confirmed {
  background-color: var(--color-confirmed);
}

.status-dot.waiting {
  background-color: var(--color-waiting);
}

/* --- Forms --- */
form {
  max-width: 36rem;
}

fieldset,
.group {
  border: 1px solid var(--color-border);
  border-radius: 8px;
  padding: 1rem 1.5rem 1.5rem;
  margin-bottom: 1.5rem;
}

legend,
.group-title {
  font-weight: 700;
  padding: 0 0.5rem;
}

form label {
  display: block;
  font-weight: 600;
  margin-top: 1rem;
}

.hint {
  display: block;
  margin-top: 0.5rem;
  color: var(--color-text-light);
}

.group input[type="text"] {
  margin-top: 1rem;
}

.radio {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.radio label {
  margin-top: 0.5rem;
  font-weight: 400;
}

form > button {
  margin-top: 0.5rem;
}

${TC(8, '', 'an error shown by a red border only: colour is not enough')}${has(8) ? `/* Not colour alone: the border gets thicker too, and a message says why (WCAG 1.4.1) */
input[aria-invalid="true"] {
  border: 2px solid var(--color-error);
}

.error-message {
  color: var(--color-error);
  font-weight: 600;
  margin-top: 0.25rem;
}

.error-summary {
  padding: 1rem;
  margin-bottom: 1.5rem;
  border: 2px solid var(--color-error);
  border-radius: 4px;
  background-color: #fef2f2;
}

.error-summary h2 {
  margin-top: 0;
  font-size: 1.25rem;
  color: var(--color-error);
}

.error-summary a {
  color: var(--color-error);
}` : `.invalid {
  border-color: #ef4444;
}`}

.status-message:not(:empty) {
  padding: 0.75rem 1rem;
  margin-bottom: 1.5rem;
  border: 1px solid var(--color-confirmed);
  border-radius: 4px;
}

/* --- Footer --- */
.footer,
footer {
  padding: 1rem;
  border-top: 1px solid var(--color-border);
  background-color: var(--color-bg-alt);
  color: var(--color-text-light);
  text-align: center;
}

/* --- Details: the custom modal (until workshop 10), then the native <dialog> --- */
.modal-overlay {
  display: none;
  position: fixed;
  inset: 0;
  background-color: rgb(0 0 0 / 0.5);
  z-index: 100;
}

.modal {
  display: none;
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 101;
}

.modal.is-open,
.modal-overlay.is-open {
  display: block;
}

.modal,
.details {
  width: min(26rem, 90vw);
  padding: 1.5rem;
  border: none;
  border-radius: 8px;
  background-color: var(--color-bg);
  color: var(--color-text);
  box-shadow: 0 20px 60px rgb(0 0 0 / 0.3);
}

.details {
  margin: auto;
}

.details::backdrop {
  background-color: rgb(0 0 0 / 0.5);
}

.modal h2,
.modal .section-title,
.details h2 {
  margin-top: 0;
}

.modal-close {
  float: right;
  min-height: 2rem;
  padding: 0.25rem 0.75rem;
  border-radius: 4px;
  background-color: var(--color-primary);
  color: #ffffff;
  cursor: pointer;
}

.modal dl,
.details dl {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 0.25rem 1rem;
  margin-bottom: 1rem;
}

.modal dt,
.details dt {
  font-weight: 700;
}
`;
}

// ---------------------------------------------------------------- script.js
function scriptJs(st) {
  const { has, TJ, tabs, regress } = st;
  let out = `/**
 * Encore - the script shared by index.html and create.html.
 */

const bookings = [
  { id: 1, event: 'Jazz on the Docks', date: '2027-02-12', venue: 'Le Hangar, Nantes', tickets: 2, status: 'confirmed' },
  { id: 2, event: 'The Little Prince', date: '2027-03-05', venue: 'Théâtre Graslin', tickets: 3, status: 'waiting' },
  { id: 3, event: 'Indie Film Night', date: '2027-03-19', venue: 'Cinéma Katorza', tickets: 1, status: 'confirmed' },
  { id: 4, event: 'Electro Festival', date: '2027-04-02', venue: 'Stereolux', tickets: 2, status: 'waiting' },
  { id: 5, event: 'Symphony No. 9', date: '2027-04-23', venue: 'La Cité des Congrès', tickets: 4, status: 'confirmed' },
];

const STATUS = { confirmed: 'Confirmed', waiting: 'Waiting list' };

/** Creates an element: el('td', { className: 'x', 'aria-label': 'y' }, 'text', child) */
function el(tag, props = {}, ...children) {
  const element = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key.includes('-') || key === 'scope' || key === 'role') element.setAttribute(key, value);
    else element[key] = value;
  }
  element.append(...children);
  return element;
}

document.addEventListener('DOMContentLoaded', () => {
  initTicketsPage();
  initCreateForm();
});

// --- The tickets page (index.html) ------------------------------------------

function initTicketsPage() {
  if (!document.querySelector('#bookings')) return; // not on this page

  render();
  document.querySelector('#search').addEventListener('input', render);
  for (const box of document.querySelectorAll('#filters input')) box.addEventListener('change', render);
  initFilters();
  initRows();
  initDetails();
${tabs ? '  initTabs();\n' : ''}}

function visibleBookings() {
  const query = document.querySelector('#search').value.trim().toLowerCase();
  const shown = {
    confirmed: document.querySelector('#filter-confirmed').checked,
    waiting: document.querySelector('#filter-waiting').checked,
  };
  return bookings.filter((booking) => booking.event.toLowerCase().includes(query) && shown[booking.status]);
}

function render() {
  const shown = visibleBookings();
  document.querySelector('#bookings').replaceChildren(...shown.map(bookingRow));
  renderStats();
  document.querySelector('#results-count').textContent = \`\${shown.length} \${shown.length === 1 ? 'booking' : 'bookings'} shown\`;
}

`;
  out += TJ(5, '', 'render a <tr>: a row header <th scope="row"> for the event, then <td>s');
  out += `function bookingRow(booking) {\n`;
  if (has(5)) {
    out += `  return el(
    'tr',
    {},
    el('th', { scope: 'row' }, booking.event),
    el('td', {}, el('time', { dateTime: booking.date }, booking.date)),
    el('td', {}, ...statusContent(booking)),
    el('td', {}, detailsButton(booking), cancelButton(booking)),
  );
}\n\n`;
  } else {
    out += `  return el(
    'div',
    { className: 'row' },
    el('div', {}, booking.event),
    el('div', {}, el('time', { dateTime: booking.date }, booking.date)),
    el('div', {}, ...statusContent(booking)),
    el('div', {}, detailsButton(booking), cancelButton(booking)),
  );
}\n\n`;
  }
  out += TJ(6, '', 'the status is a coloured dot only: say it with words too');
  out += `function statusContent(booking) {
${has(6) ? `  return [el('span', { className: \`status-dot \${booking.status}\`, 'aria-hidden': 'true' }), STATUS[booking.status]];` : `  return [el('span', { className: \`status-dot \${booking.status}\` })];`}
}

`;
  out += TJ(4, '', 'five buttons named "View details": the details of what?');
  out += `function detailsButton(booking) {
  const button = el('button', { type: 'button', className: 'btn-details', 'data-id': String(booking.id) }, 'View details');
${has(4) ? `  // Seen: "View details". Heard: "View details of Jazz on the Docks"
  button.append(el('span', { className: 'sr-only' }, \` of \${booking.event}\`));
` : ''}  return button;
}

`;
  out += TJ(4, '', 'a clickable <div> with an image: a <button>, with a name, and a decorative image');
  out += `function cancelButton(booking) {\n`;
  if (has(4)) {
    out += `  return el(
    'button',
    { type: 'button', className: 'btn-cancel', 'data-id': String(booking.id)${regress ? '' : ", 'aria-label': `Cancel ${booking.event}`"} },
    el('img', { src: 'cancel.svg', alt: '', width: 20, height: 20 }),
  );
}\n\n`;
  } else {
    out += `  return el(
    'div',
    { className: 'btn-cancel', 'data-id': String(booking.id) },
    el('img', { src: 'cancel.svg', width: 20, height: 20 }),
  );
}\n\n`;
  }
  out += TJ(5, '', 'the first cell of each row is a row header');
  out += `const MONTHS = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' });

function renderStats() {
  const counts = new Map();
  for (const booking of bookings) {
    const month = booking.date.slice(0, 7);
    const count = counts.get(month) ?? { confirmed: 0, waiting: 0 };
    count[booking.status] += 1;
    counts.set(month, count);
  }
  const rows = [...counts]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, count]) =>
      el(
        'tr',
        {},
        el(${has(5) ? "'th', { scope: 'row' }" : "'td', {}"}, MONTHS.format(new Date(\`\${month}-01T12:00\`))),
        el('td', {}, String(count.confirmed)),
        el('td', {}, String(count.waiting)),
      ),
    );
  document.querySelector('#stats').replaceChildren(...rows);
}

function initRows() {
  document.querySelector('#bookings').addEventListener('click', (event) => {
    const cancel = event.target.closest('.btn-cancel');
    if (cancel) cancelBooking(Number(cancel.dataset.id));
    const details = event.target.closest('.btn-details');
    if (details) openDetails(bookings.find((booking) => String(booking.id) === details.dataset.id), details);
  });
}

`;
  out += TJ(7, '', 'the button that had the focus is gone: where does the focus go now?');
  out += `function cancelBooking(id) {
${has(7) ? `  const position = [...document.querySelectorAll('.btn-cancel')].findIndex((button) => button.dataset.id === String(id));
` : ''}  bookings.splice(
    bookings.findIndex((booking) => booking.id === id),
    1,
  );
  render();
${has(7) ? `
  // The focused button is gone: move the focus to the next row's, or to the heading
  const buttons = document.querySelectorAll('.btn-cancel');
  const next = buttons[Math.min(position, buttons.length - 1)];
  if (next) {
    next.focus();
  } else {
    const title = document.querySelector('h1');
    title.tabIndex = -1;
    title.focus();
  }
` : ''}}

`;
  out += TJ(9, '', 'keep aria-expanded in sync with the panel');
  out += `function initFilters() {
  const toggle = document.querySelector('#filters-toggle');
  const panel = document.querySelector('#filters');
  toggle.addEventListener('click', () => {
${has(9) ? `    const expanded = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!expanded));
    panel.hidden = expanded;` : `    panel.hidden = !panel.hidden;`}
  });
}

function fillDetails(booking) {
  document.querySelector('#details-title').textContent = booking.event;
  const rows = [
    ['Date', booking.date],
    ['Venue', booking.venue],
    ['Tickets', String(booking.tickets)],
    ['Status', STATUS[booking.status]],
  ];
  document
    .querySelector('#details-content')
    .replaceChildren(...rows.flatMap(([term, value]) => [el('dt', {}, term), el('dd', {}, value)]));
}

`;
  if (has(10)) {
    out += `// The native <dialog>: showModal() moves the focus in, makes the page behind
// inert, and closes on Escape.
let detailsOpener = null;

function initDetails() {
  const dialog = document.querySelector('#details');
  // Give the focus back to the button that opened it
  dialog.addEventListener('close', () => {
    detailsOpener?.focus();
    detailsOpener = null;
  });
  // A click on the backdrop lands on the <dialog> itself
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
}

function openDetails(booking, opener) {
  fillDetails(booking);
  detailsOpener = opener;
  document.querySelector('#details').showModal();
}

function initTabs() {
  const tabs = [...document.querySelectorAll('[role="tab"]')];

  const select = (tab) => {
    for (const other of tabs) {
      const selected = other === tab;
      other.setAttribute('aria-selected', String(selected));
      other.tabIndex = selected ? 0 : -1;
      document.getElementById(other.getAttribute('aria-controls')).hidden = !selected;
    }
    tab.focus();
  };

  for (const tab of tabs) tab.addEventListener('click', () => select(tab));

  // One tab stop for the whole tablist: the arrows move inside it
  document.querySelector('[role="tablist"]').addEventListener('keydown', (event) => {
    const index = tabs.indexOf(document.activeElement);
    if (index === -1) return;
    const target = {
      ArrowRight: tabs[(index + 1) % tabs.length],
      ArrowLeft: tabs[(index - 1 + tabs.length) % tabs.length],
      Home: tabs[0],
      End: tabs.at(-1),
    }[event.key];
    if (!target) return;
    event.preventDefault();
    select(target);
  });
}
`;
  } else {
    out += TJ(10, '', 'replace this custom modal with a native <dialog> and showModal()');
    out += `function initDetails() {
  document.querySelector('#details-close').addEventListener('click', closeDetails);
  document.querySelector('#modal-overlay').addEventListener('click', closeDetails);
}

function openDetails(booking) {
  fillDetails(booking);
  document.querySelector('#modal-overlay').classList.add('is-open');
  document.querySelector('#details').classList.add('is-open');
}

function closeDetails() {
  document.querySelector('#modal-overlay').classList.remove('is-open');
  document.querySelector('#details').classList.remove('is-open');
}
`;
    if (tabs) {
      out += `
${TJ(10, '', 'roles, aria-selected, one tab stop, and the arrow keys')}function initTabs() {
  const tabs = [...document.querySelectorAll('.tab')];
  for (const tab of tabs) {
    tab.addEventListener('click', () => {
      for (const other of tabs) {
        other.classList.toggle('active', other === tab);
        document.getElementById(other.dataset.panel).hidden = other !== tab;
      }
    });
  }
}
`;
    }
  }

  out += `
// --- The form (create.html) -------------------------------------------------
`;
  if (has(8)) {
    out += `const REQUIRED_FIELDS = [
  { id: 'last-name', message: 'Enter your last name' },
  { id: 'first-name', message: 'Enter your first name' },
];

function initCreateForm() {
  const form = document.querySelector('#create-form');
  if (!form) return; // not on this page

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const errors = REQUIRED_FIELDS.filter(({ id }) => document.getElementById(id).value.trim() === '');
    for (const { id, message } of REQUIRED_FIELDS) {
      setFieldError(document.getElementById(id), errors.some((error) => error.id === id) ? message : null);
    }
    renderErrorSummary(form, errors);

    const status = document.querySelector('#form-status');
    if (errors.length > 0) {
      status.textContent = '';
      // The user lands where to act
      document.getElementById(errors[0].id).focus();
      return;
    }
    const lastName = document.getElementById('last-name').value.trim();
    const firstName = document.getElementById('first-name').value.trim();
    status.textContent = \`Thank you \${firstName} \${lastName}, your tickets are booked.\`;
    form.reset();
  });
}

/** Marks a field invalid and ties its message to it - or clears both. */
function setFieldError(input, message) {
  const errorId = \`\${input.id}-error\`;
  document.getElementById(errorId)?.remove();
  if (!message) {
    input.removeAttribute('aria-invalid');
    input.removeAttribute('aria-describedby');
    return;
  }
  input.after(el('p', { className: 'error-message', id: errorId }, message));
  input.setAttribute('aria-invalid', 'true');
  input.setAttribute('aria-describedby', errorId);
}

/** The summary at the top of the form: role="alert", one link per field in error. */
function renderErrorSummary(form, errors) {
  form.querySelector('.error-summary')?.remove();
  if (errors.length === 0) return;
  const title = \`The form has \${errors.length} error\${errors.length > 1 ? 's' : ''}\`;
  const items = errors.map(({ id, message }) => el('li', {}, el('a', { href: \`#\${id}\` }, message)));
  form.prepend(el('div', { className: 'error-summary', role: 'alert' }, el('h2', {}, title), el('ul', {}, ...items)));
}
`;
  } else {
    out += TJ(8, '', 'errors a screen reader can hear: aria-invalid, aria-describedby, a summary, the focus');
    out += `function initCreateForm() {
  const form = document.querySelector('#create-form');
  if (!form) return; // not on this page

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    let valid = true;
    for (const id of ['last-name', 'first-name']) {
      const input = document.getElementById(id);
      const empty = input.value.trim() === '';
      input.classList.toggle('invalid', empty);
      if (empty) valid = false;
    }
    const status = document.querySelector('#form-status');
    if (!valid) {
      status.textContent = '';
      return;
    }
    const lastName = document.getElementById('last-name').value.trim();
    const firstName = document.getElementById('first-name').value.trim();
    status.textContent = \`Thank you \${firstName} \${lastName}, your tickets are booked.\`;
    form.reset();
  });
}
`;
  }
  return out;
}

// ---------------------------------------------------------------- write
function write(dir, st) {
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), indexHtml(st));
  writeFileSync(join(dir, 'create.html'), createHtml(st));
  writeFileSync(join(dir, 'style.css'), styleCss(st));
  writeFileSync(join(dir, 'script.js'), scriptJs(st));
  writeFileSync(join(dir, 'logo.svg'), LOGO);
  writeFileSync(join(dir, 'cancel.svg'), CANCEL);
  if (st.s >= 11.5) writeFileSync(join(dir, 'wallet.svg'), WALLET);
}

const WORKSHOPS = {
  2: '02_rgaa_audit',
  3: '03_structure',
  4: '04_images_links',
  5: '05_tables',
  6: '06_design',
  7: '07_keyboard_focus',
  8: '08_forms',
  9: '09_aria',
  10: '10_components',
  12: '12_automated_audit',
};

// Workshop 2 audits the starter of workshop 3: the same app.
write(join(root, 'workshops', WORKSHOPS[2]), stage(2.5, { todos: false }));
for (const n of [3, 4, 5, 6, 7, 8, 9, 10, 12]) {
  write(join(root, 'workshops', WORKSHOPS[n]), stage(n - 0.5));
  write(join(root, 'solutions', WORKSHOPS[n]), stage(n));
}
console.log('generated');
