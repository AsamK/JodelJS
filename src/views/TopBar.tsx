import { FormattedMessage, FormattedNumber } from 'react-intl';

import { SectionEnum } from '../enums/Section';
import { openChannelList } from '../redux/actions';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { karmaSelector } from '../redux/selectors/app';
import { setSettingsVisible } from '../redux/slices/viewState';

import { Menu } from './Menu';
import { PlainButton } from './PlainButton';
import { SectionLink } from './SectionLink';

export function TopBar() {
    const dispatch = useAppDispatch();
    const karma = useAppSelector(karmaSelector);
    return (
        <header className="topBar">
            <Menu />
            <div className="barEntries">
                <SectionLink section={SectionEnum.LOCATION} />
                <PlainButton
                    className="sectionLink channelListLink"
                    onClick={() => dispatch(openChannelList())}
                >
                    <FormattedMessage id="channels" defaultMessage="Channels" />
                </PlainButton>
            </div>
            <PlainButton className="karma" onClick={() => dispatch(setSettingsVisible(true))}>
                {karma > 0 ? '+' : ''}
                <FormattedNumber value={karma} />
                <span className="subText">
                    <FormattedMessage id="my_karma" defaultMessage="My karma" />
                </span>
            </PlainButton>
        </header>
    );
}
