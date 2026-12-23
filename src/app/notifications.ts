import type { IntlShape } from 'react-intl';

import type { INotification } from '../interfaces/INotification';
import type { INotificationClickMessage } from '../interfaces/INotificationClickMessage';
import { getNotificationDescription } from '../utils/notification.utils';

const MAX_NOTIFICATION_AGE = 10 * 60 * 1000;

/** Last shown message by notification id, to only notify once per change */
const shownMessages = new Map<string, string>();
/** Notifications that were created without service worker */
const pageNotifications = new Map<string, Notification>();

/**
 * Browsers only show the permission prompt in response to a user interaction,
 * so this needs to be called directly from an event handler.
 */
export function requestNotificationPermission(): void {
    if ('Notification' in window && Notification.permission === 'default') {
        void Notification.requestPermission();
    }
}

/** Show system notifications for new entries and close those that have been read */
export async function updateSystemNotifications(
    intl: IntlShape,
    notifications: readonly INotification[],
    onClick: (postId: string) => void,
): Promise<void> {
    if (!('Notification' in window) || Notification.permission !== 'granted') {
        return;
    }

    const readIds = new Set(notifications.filter(n => n.read).map(n => n.notification_id));
    const newNotifications = notifications.filter(
        n =>
            !n.read &&
            Date.now() - new Date(n.last_interaction).getTime() < MAX_NOTIFICATION_AGE &&
            shownMessages.get(n.notification_id) !== n.message,
    );
    readIds.forEach(id => shownMessages.delete(id));
    newNotifications.forEach(n => shownMessages.set(n.notification_id, n.message));

    // Chrome on Android only supports notifications that are shown by a service worker
    const registration =
        'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistration() : undefined;

    if (registration?.active) {
        const visibleNotifications = await registration.getNotifications();
        visibleNotifications.filter(n => readIds.has(n.tag)).forEach(n => n.close());

        await Promise.all(
            newNotifications.map(n =>
                registration.showNotification(getNotificationDescription(intl, n), {
                    body: n.message,
                    data: { postId: n.post_id },
                    tag: n.notification_id,
                }),
            ),
        );
        return;
    }

    readIds.forEach(id => {
        pageNotifications.get(id)?.close();
        pageNotifications.delete(id);
    });
    newNotifications.forEach(n => {
        const notification = new Notification(getNotificationDescription(intl, n), {
            body: n.message,
            tag: n.notification_id,
        });
        notification.addEventListener('click', () => onClick(n.post_id));
        pageNotifications.set(n.notification_id, notification);
    });
}

/** Listen for clicks on notifications that were shown by the service worker */
export function listenForNotificationClicks(onClick: (postId: string) => void): void {
    if (!('serviceWorker' in navigator)) {
        return;
    }
    navigator.serviceWorker.addEventListener('message', event => {
        const message = event.data as INotificationClickMessage | undefined;
        if (message?.type === 'notificationClick') {
            onClick(message.postId);
        }
    });
}
