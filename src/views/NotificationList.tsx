import { FormattedMessage } from 'react-intl';
import { connect } from 'react-redux';

import type { INotification } from '../interfaces/INotification';
import type { JodelThunkDispatch } from '../interfaces/JodelThunkAction';
import { selectPostFromNotification } from '../redux/actions';
import type { IJodelAppStore } from '../redux/reducers';
import { notificationsSelector } from '../redux/selectors/notifications';

import './NotificationList.scss';
import { NotificationListItem } from './NotificationListItem';

export interface INotificationListComponentProps {
    notifications: readonly INotification[];
    selectPost: (postId: string) => void;
}

function NotificationListComponent({ notifications, selectPost }: INotificationListComponentProps) {
    return (
        <div className="notification-list">
            {notifications.length === 0 ? (
                <FormattedMessage id="notifications.empty" defaultMessage="No notifications yet" />
            ) : (
                notifications.map(n => (
                    <NotificationListItem
                        key={n.notification_id}
                        notification={n}
                        selectPost={selectPost}
                    ></NotificationListItem>
                ))
            )}
        </div>
    );
}

const mapStateToProps = (state: IJodelAppStore) => {
    return {
        notifications: notificationsSelector(state),
    };
};

const mapDispatchToProps = (dispatch: JodelThunkDispatch) => {
    return {
        selectPost: (postId: string) => dispatch(selectPostFromNotification(postId)),
    };
};

export default connect(mapStateToProps, mapDispatchToProps)(NotificationListComponent);
