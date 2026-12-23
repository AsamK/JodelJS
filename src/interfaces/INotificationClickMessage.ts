/** Sent by the service worker to the app, when the user clicks on a notification */
export interface INotificationClickMessage {
    type: 'notificationClick';
    postId: string;
}
