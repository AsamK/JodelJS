/// <reference lib="webworker" />

import type { PrecacheEntry } from 'workbox-precaching';
import { createHandlerBoundToURL, precacheAndRoute } from 'workbox-precaching';
import { NavigationRoute, registerRoute } from 'workbox-routing';

import type { INotificationClickMessage } from './interfaces/INotificationClickMessage';
import type { ISkipWaitingMessage } from './interfaces/ISkipWaitingMessage';

declare const self: ServiceWorkerGlobalScope & {
    /** Replaced with the list of assets by the build */
    readonly __WB_MANIFEST: PrecacheEntry[];
};

/** Used by previous versions, that didn't use workbox */
const LEGACY_CACHE_NAME = 'jodel-cache-v1';

// The installation fails, if one of the assets can't be loaded. Then the previous version is still
// used and the browser tries again with the next update check.
precacheAndRoute(self.__WB_MANIFEST);
registerRoute(new NavigationRoute(createHandlerBoundToURL('index.html')));

self.addEventListener('install', event => {
    event.waitUntil(skipWaitingForLegacyPages());
});

self.addEventListener('activate', event => {
    event.waitUntil(caches.delete(LEGACY_CACHE_NAME).then(() => self.clients.claim()));
});

// The assets of the previous version are deleted during the activation, so the new version waits
// until the page doesn't need them anymore, see src/app/serviceWorker.ts
self.addEventListener('message', event => {
    const message = event.data as ISkipWaitingMessage | undefined;
    if (message?.type === 'skipWaiting') {
        event.waitUntil(self.skipWaiting());
    }
});

self.addEventListener('notificationclick', event => {
    event.notification.close();
    const { postId } = event.notification.data as { postId: string };
    event.waitUntil(openPost(postId));
});

/** The pages of those versions reload without asking a waiting service worker to take over */
async function skipWaitingForLegacyPages(): Promise<void> {
    if (await caches.has(LEGACY_CACHE_NAME)) {
        await self.skipWaiting();
    }
}

async function openPost(postId: string): Promise<void> {
    const [openClient] = await self.clients.matchAll({ type: 'window' });
    const client = openClient ? await openClient.focus() : await self.clients.openWindow('.');
    const message: INotificationClickMessage = { type: 'notificationClick', postId };
    client?.postMessage(message);
}
