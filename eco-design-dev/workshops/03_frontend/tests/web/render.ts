import { render } from '@testing-library/vue';
import { createMemoryHistory } from 'vue-router';
import type { Component } from 'vue';
import { createAppRouter } from '../../web/src/router.ts';

export async function renderPage(component: Component, props: Record<string, unknown> = {}) {
  const router = createAppRouter(createMemoryHistory());
  await router.push('/');
  await router.isReady();
  return render(component, { props, global: { plugins: [router] } });
}
