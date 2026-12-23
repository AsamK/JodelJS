import { FormattedMessage, FormattedNumber } from 'react-intl';

import { openChannelList } from '../redux/actions';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { karmaSelector } from '../redux/selectors/app';
import { setSettingsVisible } from '../redux/slices/viewState';

import { Menu } from './Menu';
import { SectionLink } from './SectionLink';

export function TopBar() {
    const dispatch = useAppDispatch();
    const karma = useAppSelector(karmaSelector);
    return (
        <div className="topBar">
            <Menu />
            <div className="barEntries">
                <SectionLink section="location" />
                <div
                    className="sectionLink channelListLink"
                    onClick={() => dispatch(openChannelList())}
                >
                    <FormattedMessage id="channels" defaultMessage="Channels" />
                </div>
            </div>
            <div className="karma" onClick={() => dispatch(setSettingsVisible(true))}>
                {karma > 0 ? '+' : ''}
                <FormattedNumber value={karma} />
                <div className="subText">
                    <FormattedMessage id="my_karma" defaultMessage="My karma" />
                </div>
            </div>
        </div>
    );
}
