/**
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
  initTabs();
}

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
  document.querySelector('#results-count').textContent = `${shown.length} ${shown.length === 1 ? 'booking' : 'bookings'} shown`;
}

function bookingRow(booking) {
  return el(
    'tr',
    {},
    el('th', { scope: 'row' }, booking.event),
    el('td', {}, el('time', { dateTime: booking.date }, booking.date)),
    el('td', {}, ...statusContent(booking)),
    el('td', {}, detailsButton(booking), cancelButton(booking)),
  );
}

function statusContent(booking) {
  return [el('span', { className: `status-dot ${booking.status}`, 'aria-hidden': 'true' }), STATUS[booking.status]];
}

function detailsButton(booking) {
  const button = el('button', { type: 'button', className: 'btn-details', 'data-id': String(booking.id) }, 'View details');
  // Seen: "View details". Heard: "View details of Jazz on the Docks"
  button.append(el('span', { className: 'sr-only' }, ` of ${booking.event}`));
  return button;
}

function cancelButton(booking) {
  return el(
    'button',
    { type: 'button', className: 'btn-cancel', 'data-id': String(booking.id), 'aria-label': `Cancel ${booking.event}` },
    el('img', { src: 'cancel.svg', alt: '', width: 20, height: 20 }),
  );
}

const MONTHS = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' });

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
        el('th', { scope: 'row' }, MONTHS.format(new Date(`${month}-01T12:00`))),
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

function cancelBooking(id) {
  const position = [...document.querySelectorAll('.btn-cancel')].findIndex((button) => button.dataset.id === String(id));
  bookings.splice(
    bookings.findIndex((booking) => booking.id === id),
    1,
  );
  render();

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
}

function initFilters() {
  const toggle = document.querySelector('#filters-toggle');
  const panel = document.querySelector('#filters');
  toggle.addEventListener('click', () => {
    const expanded = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!expanded));
    panel.hidden = expanded;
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

// The native <dialog>: showModal() moves the focus in, makes the page behind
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

// --- The form (create.html) -------------------------------------------------
const REQUIRED_FIELDS = [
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
    status.textContent = `Thank you ${firstName} ${lastName}, your tickets are booked.`;
    form.reset();
  });
}

/** Marks a field invalid and ties its message to it - or clears both. */
function setFieldError(input, message) {
  const errorId = `${input.id}-error`;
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
  const title = `The form has ${errors.length} error${errors.length > 1 ? 's' : ''}`;
  const items = errors.map(({ id, message }) => el('li', {}, el('a', { href: `#${id}` }, message)));
  form.prepend(el('div', { className: 'error-summary', role: 'alert' }, el('h2', {}, title), el('ul', {}, ...items)));
}
