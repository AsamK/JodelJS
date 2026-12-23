import '../style/reset.scss';
import '../style/main.scss';
import './app/main';
import { requestReload } from './app/reload';

if (import.meta.env.PROD) {
    let serviceWorkerRegistered = false;
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker
                .register('sw.js')
                .then(reg => {
                    serviceWorkerRegistered = true;
                    reg.addEventListener('updatefound', () => {
                        if (!navigator.serviceWorker.controller) {
                            // First install, the page already uses the latest version
                            return;
                        }
                        console.info('[SW] Update found');
                        const newSW = reg.installing;
                        newSW?.addEventListener('statechange', () => {
                            if (newSW?.state === 'installed') {
                                console.info('[SW] Reloading to update');
                                requestReload();
                            }
                        });
                    });
                })
                .catch(() => {
                    // Failed to register service worker, maybe blocked by user agent
                    serviceWorkerRegistered = false;
                });
        });

        document.addEventListener('visibilitychange', async () => {
            if (serviceWorkerRegistered && !document.hidden) {
                (await navigator.serviceWorker.getRegistration())?.update();
            }
        });
    }
}
