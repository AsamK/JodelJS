import type { ISkipWaitingMessage } from '../interfaces/ISkipWaitingMessage';

import { reload, runWhenUnblocked } from './reload';

/** Let a new version take over, as soon as the page can be reloaded */
function activateWhenUnblocked(newWorker: ServiceWorker): void {
    console.info('[SW] Update installed');
    runWhenUnblocked(() => {
        const message: ISkipWaitingMessage = { type: 'skipWaiting' };
        newWorker.postMessage(message);
    });
}

function reloadAfterUpdates(): void {
    // Without a controller the page already uses the latest version
    let isControlled = navigator.serviceWorker.controller !== null;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (isControlled) {
            console.info('[SW] Reloading to update');
            // Another tab may have activated the update, while this one is still blocked
            runWhenUnblocked(reload);
        }
        isControlled = true;
    });
}

async function register(): Promise<void> {
    const registration = await navigator.serviceWorker.register('sw.js');

    // The page may have been closed before the update could be activated
    if (registration.waiting && registration.active) {
        activateWhenUnblocked(registration.waiting);
    }
    registration.addEventListener('updatefound', () => {
        const newWorker = registration.installing;
        newWorker?.addEventListener('statechange', () => {
            // The first version doesn't wait
            if (newWorker.state === 'installed' && registration.active) {
                activateWhenUnblocked(newWorker);
            }
        });
    });

    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) {
            registration.update().catch(e => console.warn('[SW] Failed to check for updates', e));
        }
    });
}

export function registerServiceWorker(): void {
    if (!('serviceWorker' in navigator)) {
        return;
    }
    reloadAfterUpdates();
    window.addEventListener('load', () => {
        // Maybe blocked by the browser, the app also works without service worker
        register().catch(e => console.warn('[SW] Failed to register', e));
    });
}
