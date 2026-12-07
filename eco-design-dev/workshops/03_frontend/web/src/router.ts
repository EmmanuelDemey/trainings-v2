import { createRouter } from 'vue-router';
import type { RouteRecordRaw, RouterHistory } from 'vue-router';
import HomePage from './pages/HomePage.vue';
import TrailPage from './pages/TrailPage.vue';
import AboutPage from './pages/AboutPage.vue';
import NearMePage from './pages/NearMePage.vue';

export const routes: RouteRecordRaw[] = [
  { path: '/', name: 'home', component: HomePage },
  { path: '/trails/:id', name: 'trail', component: TrailPage, props: true },
  { path: '/near-me', name: 'near-me', component: NearMePage },
  { path: '/about', name: 'about', component: AboutPage },
];

export function createAppRouter(history: RouterHistory) {
  return createRouter({
    history,
    routes,
    scrollBehavior: () => ({ top: 0 }),
  });
}
