import { FormattedMessage } from 'react-intl';

import { selectPostFromNotification } from '../redux/actions';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { notificationsSelector } from '../redux/selectors/notifications';

import './NotificationList.scss';
import { NotificationListItem } from './NotificationListItem';

export default function NotificationList() {
    const dispatch = useAppDispatch();
    const notifications = useAppSelector(notificationsSelector);
    return (
        <main className="notification-list">
            <h1 className="visually-hidden">
                <FormattedMessage id="notifications" defaultMessage="Notifications" />
            </h1>
            {notifications.length === 0 ? (
                <FormattedMessage id="notifications.empty" defaultMessage="No notifications yet" />
            ) : (
                notifications.map(n => (
                    <NotificationListItem
                        key={n.notification_id}
                        notification={n}
                        selectPost={postId => dispatch(selectPostFromNotification(postId))}
                    ></NotificationListItem>
                ))
            )}
        </main>
    );
}
