import classnames from 'classnames';
import { useState } from 'react';
import { FormattedMessage, FormattedNumber } from 'react-intl';

import { requestNotificationPermission } from '../app/notifications';
import { openSearch } from '../redux/actions';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { unreadNotificationsCountSelector } from '../redux/selectors/notifications';
import { setNotificationsVisible, setSettingsVisible } from '../redux/slices/viewState';

import './Menu.scss';
import { SectionLink } from './SectionLink';

export function Menu() {
    const dispatch = useAppDispatch();
    const unreadNotifications = useAppSelector(unreadNotificationsCountSelector);
    const [menuOpen, setMenuOpen] = useState(false);
    return (
        <div
            className={classnames('menu', {
                'menu_new-notifications': unreadNotifications > 0,
            })}
            tabIndex={99999999}
            onClick={() => setMenuOpen(!menuOpen)}
        >
            {!menuOpen ? (
                ''
            ) : (
                <ul className="menu_content">
                    <li className="menu_entry">
                        <SectionLink section="mine" />
                    </li>
                    <li className="menu_entry">
                        <SectionLink section="mineReplies" />
                    </li>
                    <li className="menu_entry">
                        <SectionLink section="mineVotes" />
                    </li>
                    <li className="menu_entry">
                        <SectionLink section="minePinned" />
                    </li>
                    <li className="menu_entry">
                        <div
                            onClick={() => {
                                requestNotificationPermission();
                                dispatch(setNotificationsVisible(true));
                            }}
                        >
                            <FormattedMessage id="notifications" defaultMessage="Notifications" />
                            {unreadNotifications === 0 ? (
                                ''
                            ) : (
                                <>
                                    &nbsp;(
                                    <FormattedNumber value={unreadNotifications} />)
                                </>
                            )}
                        </div>
                    </li>
                    <li className="menu_entry">
                        <div onClick={() => dispatch(openSearch())}>
                            <FormattedMessage id="search" defaultMessage="Search" />
                        </div>
                    </li>
                    <li className="menu_entry">
                        <div onClick={() => dispatch(setSettingsVisible(true))}>
                            <FormattedMessage id="settings" defaultMessage="Settings" />
                        </div>
                    </li>
                </ul>
            )}
        </div>
    );
}
