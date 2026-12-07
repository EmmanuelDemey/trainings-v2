import { describe, expect, it } from 'vitest';
import AboutPage from '../../web/src/pages/AboutPage.vue';
import { renderPage } from './render.ts';

describe('AboutPage FAQ', () => {
  it('puts every question in a native <summary>, inside a <details>', async () => {
    const { container } = await renderPage(AboutPage);

    expect(container.querySelectorAll('details > summary')).toHaveLength(6);
  });

  it('keeps every answer in the page, readable without JavaScript', async () => {
    const { getByText } = await renderPage(AboutPage);

    expect(getByText(/checked on the ground at least once a year/)).toBeTruthy();
  });
});
