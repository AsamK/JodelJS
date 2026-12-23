/** Sent from the page to a waiting service worker, when it may replace the active one */
export interface ISkipWaitingMessage {
    type: 'skipWaiting';
}
