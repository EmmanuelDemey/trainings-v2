import { createRouter } from 'vue-router';
import type { RouteRecordRaw, RouterHistory } from 'vue-router';
import HomePage from './pages/HomePage.vue';

export const routes: RouteRecordRaw[] = [
  { path: '/', name: 'home', component: HomePage },
  { path: '/trails/:id', name: 'trail', component: () => import('./pages/TrailPage.vue'), props: true },
  { path: '/near-me', name: 'near-me', component: () => import('./pages/NearMePage.vue') },
  { path: '/about', name: 'about', component: () => import('./pages/AboutPage.vue') },
];

export function createAppRouter(history: RouterHistory) {
  return createRouter({
    history,
    routes,
    scrollBehavior: () => ({ top: 0 }),
  });
}
