import { useLayoutEffect, useRef, useState } from 'react';
import { FormattedMessage } from 'react-intl';
import { connect } from 'react-redux';

import type { IChannel } from '../interfaces/IChannel';
import type { JodelThunkDispatch } from '../interfaces/JodelThunkAction';
import { switchPostSection } from '../redux/actions';
import type { IJodelAppStore } from '../redux/reducers';
import {
    countryChannelsSelector,
    followedChannelsSelector,
    localChannelsSelector,
    recommendedChannelsSelector,
} from '../redux/selectors/channels';

import './ChannelList.scss';
import { ChannelFilter } from './ChannelFilter';
import { ChannelListItem } from './ChannelListItem';

interface IChannelListComponentProps {
    channels: IChannel[];
    recommendedChannels: IChannel[];
    localChannels: IChannel[];
    countryChannels: IChannel[];
    onChannelClick: (channelName: string) => void;
}

let lastScrollPosition = 0;

function ChannelListComponent({
    channels,
    recommendedChannels,
    localChannels,
    countryChannels,
    onChannelClick,
}: IChannelListComponentProps) {
    const [channelFilter, setChannelFilter] = useState('');
    const [showLocalChannels, setShowLocalChannels] = useState(false);
    const [showCountryChannels, setShowCountryChannels] = useState(false);
    const scrollable = useRef<HTMLDivElement>(null);

    useLayoutEffect(() => {
        const element = scrollable.current;
        if (!element) {
            return undefined;
        }
        element.scrollTop = lastScrollPosition;
        return () => {
            lastScrollPosition = element.scrollTop;
        };
    }, []);

    const renderChannels = (channelsToRender: IChannel[], showImage: boolean) =>
        channelsToRender
            .filter(({ channel }) => channel.toLowerCase().includes(channelFilter.toLowerCase()))
            .map(channel => (
                <ChannelListItem
                    key={channel.channel}
                    channel={channel}
                    onChannelClick={onChannelClick}
                    showImage={showImage}
                />
            ));

    return (
        <div className="channel-list" ref={scrollable}>
            <div className="channel-list_header">
                <FormattedMessage id="channels" defaultMessage="Channels" />
            </div>
            <div className="channel-list_filter">
                <ChannelFilter value={channelFilter} onChange={setChannelFilter} />
                {!channelFilter ? null : (
                    <ChannelListItem
                        key={channelFilter}
                        channel={{ unread: false, channel: channelFilter }}
                        onChannelClick={onChannelClick}
                        showImage={false}
                    />
                )}
            </div>
            {renderChannels(channels, true)}
            {recommendedChannels.length === 0 ? null : (
                <div className="channel-list_recommended">
                    <FormattedMessage id="channels.recommended" defaultMessage="Recommended" />
                    <div className="channel-count">{recommendedChannels.length}</div>
                </div>
            )}
            {renderChannels(recommendedChannels, true)}
            {localChannels.length === 0 ? null : (
                <div
                    className="channel-list_local"
                    onClick={() => setShowLocalChannels(!showLocalChannels)}
                >
                    <FormattedMessage id="channels.local" defaultMessage="Local" />
                    <div className="channel-count">{localChannels.length}</div>
                </div>
            )}
            {showLocalChannels ? renderChannels(localChannels, false) : null}
            {countryChannels.length === 0 ? null : (
                <div
                    className="channel-list_country"
                    onClick={() => setShowCountryChannels(!showCountryChannels)}
                >
                    <FormattedMessage id="channels.country" defaultMessage="Countrywide" />
                    <div className="channel-count">{countryChannels.length}</div>
                </div>
            )}
            {showCountryChannels ? renderChannels(countryChannels, false) : null}
        </div>
    );
}

const mapStateToProps = (state: IJodelAppStore) => {
    return {
        channels: followedChannelsSelector(state),
        countryChannels: countryChannelsSelector(state),
        localChannels: localChannelsSelector(state),
        recommendedChannels: recommendedChannelsSelector(state),
    };
};

const mapDispatchToProps = (dispatch: JodelThunkDispatch) => {
    return {
        onChannelClick(channelName: string): void {
            dispatch(switchPostSection('channel:' + channelName));
        },
    };
};

export default connect(mapStateToProps, mapDispatchToProps)(ChannelListComponent);
