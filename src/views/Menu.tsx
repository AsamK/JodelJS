import classnames from 'classnames';
import { useRef, useState } from 'react';
import { FormattedMessage, FormattedNumber, useIntl } from 'react-intl';

import { requestNotificationPermission } from '../app/notifications';
import { SectionEnum } from '../enums/Section';
import { openSearch } from '../redux/actions';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { unreadNotificationsCountSelector } from '../redux/selectors/notifications';
import { setNotificationsVisible, setSettingsVisible } from '../redux/slices/viewState';

import { PlainButton } from './PlainButton';
import './Menu.scss';
import { SectionLink } from './SectionLink';

export function Menu() {
    const dispatch = useAppDispatch();
    const unreadNotifications = useAppSelector(unreadNotificationsCountSelector);
    const intl = useIntl();
    const [menuOpen, setMenuOpen] = useState(false);
    const menuButton = useRef<HTMLButtonElement>(null);

    const closeMenu = () => {
        setMenuOpen(false);
        menuButton.current?.focus();
    };

    return (
        <div
            className="menu"
            onKeyDown={e => {
                if (menuOpen && e.key === 'Escape') {
                    closeMenu();
                }
            }}
        >
            <PlainButton
                className={classnames('menu_button', {
                    'menu_new-notifications': unreadNotifications > 0,
                })}
                aria-expanded={menuOpen}
                aria-label={intl.formatMessage(
                    {
                        defaultMessage:
                            '{unread, plural, =0 {Menu} one {Menu, # unread notification} other {Menu, # unread notifications}}',
                        id: 'menu',
                    },
                    { unread: unreadNotifications },
                )}
                onClick={() => setMenuOpen(!menuOpen)}
                ref={menuButton}
            />
            {!menuOpen ? (
                ''
            ) : (
                // oxlint-disable-next-line jsx-a11y/click-events-have-key-events -- the entries are buttons
                <ul className="menu_content" onClick={closeMenu}>
                    <li className="menu_entry">
                        <SectionLink section={SectionEnum.MINE} />
                    </li>
                    <li className="menu_entry">
                        <SectionLink section={SectionEnum.MINE_REPLIES} />
                    </li>
                    <li className="menu_entry">
                        <SectionLink section={SectionEnum.MINE_VOTES} />
                    </li>
                    <li className="menu_entry">
                        <SectionLink section={SectionEnum.MINE_PINNED} />
                    </li>
                    <li className="menu_entry">
                        <PlainButton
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
                        </PlainButton>
                    </li>
                    <li className="menu_entry">
                        <PlainButton onClick={() => dispatch(openSearch())}>
                            <FormattedMessage id="search" defaultMessage="Search" />
                        </PlainButton>
                    </li>
                    <li className="menu_entry">
                        <PlainButton onClick={() => dispatch(setSettingsVisible(true))}>
                            <FormattedMessage id="settings" defaultMessage="Settings" />
                        </PlainButton>
                    </li>
                </ul>
            )}
        </div>
    );
}
