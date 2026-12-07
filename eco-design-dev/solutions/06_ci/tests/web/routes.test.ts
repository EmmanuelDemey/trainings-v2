import { describe, expect, it } from 'vitest';
import { routes } from '../../web/src/router.ts';

const component = (name: string) => routes.find((route) => route.name === name)?.component;

describe('Routes', () => {
  it('ships the home page with the app', () => {
    expect(typeof component('home')).toBe('object');
  });

  it.each(['trail', 'near-me', 'about'])('loads the %s page only when it is visited', (name) => {
    expect(typeof component(name)).toBe('function');
  });
});
