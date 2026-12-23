import classnames from 'classnames';
import { useIntl } from 'react-intl';

import type { INotification } from '../interfaces/INotification';
import { getNotificationDescription } from '../utils/notification.utils';

import { PlainButton } from './PlainButton';
import './NotificationListItem.scss';
import { Time } from './Time';

interface INotificationListItemProps {
    notification: INotification;
    selectPost: (postId: string) => void;
}

export const NotificationListItem = ({ notification, selectPost }: INotificationListItemProps) => {
    const intl = useIntl();
    return (
        <PlainButton
            className={classnames('notification-list-item', { unread: !notification.read })}
            onClick={() => {
                selectPost(notification.post_id);
            }}
        >
            <span className="type">{notification.type}</span>
            <span className="details">
                <span className="info-text">{getNotificationDescription(intl, notification)}</span>
                <span className="message">{notification.message}</span>
            </span>
            <Time time={notification.last_interaction} />
        </PlainButton>
    );
};
