export type ServiceWorkerHost = { serviceWorker?: Pick<ServiceWorkerContainer, 'register'> };

export function registerServiceWorker(options: { navigator: ServiceWorkerHost; production: boolean; url?: string }): void {
  const { navigator, production, url = '/sw.js' } = options;
  if (!production || !navigator.serviceWorker) return;
  navigator.serviceWorker.register(url).catch(() => undefined);
}
