export type ServiceWorkerHost = { serviceWorker?: Pick<ServiceWorkerContainer, 'register'> };

export function registerServiceWorker(options: { navigator: ServiceWorkerHost; production: boolean; url?: string }): void {
  throw new Error('TODO workshop 05');
}
