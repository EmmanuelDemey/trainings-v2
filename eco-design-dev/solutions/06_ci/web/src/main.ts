import { createApp } from 'vue';
import { createWebHistory } from 'vue-router';
import App from './App.vue';
import { createAppRouter } from './router.ts';
import { registerServiceWorker } from './offline/register.ts';
import { syncReviewsWhenOnline } from './offline/reviews.ts';
import './style.css';

createApp(App).use(createAppRouter(createWebHistory())).mount('#app');

registerServiceWorker({ navigator, production: import.meta.env.PROD });
syncReviewsWhenOnline(window);
