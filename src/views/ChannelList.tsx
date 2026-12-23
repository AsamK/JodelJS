import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { FormattedMessage } from 'react-intl';

import type { IChannel } from '../interfaces/IChannel';
import { switchPostSection } from '../redux/actions';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import {
    countryChannelsSelector,
    followedChannelsSelector,
    localChannelsSelector,
    recommendedChannelsSelector,
} from '../redux/selectors/channels';

import { ChannelFilter } from './ChannelFilter';
import './ChannelList.scss';
import { ChannelListItem } from './ChannelListItem';
import { PlainButton } from './PlainButton';

let lastScrollPosition = 0;

export default function ChannelList() {
    const dispatch = useAppDispatch();
    const channels = useAppSelector(followedChannelsSelector);
    const recommendedChannels = useAppSelector(recommendedChannelsSelector);
    const localChannels = useAppSelector(localChannelsSelector);
    const countryChannels = useAppSelector(countryChannelsSelector);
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

    const onChannelClick = useCallback(
        (channel: string) => dispatch(switchPostSection(`channel:${channel}`)),
        [dispatch],
    );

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
        <main className="channel-list" ref={scrollable}>
            <h1 className="channel-list_header">
                <FormattedMessage id="channels" defaultMessage="Channels" />
            </h1>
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
                <h2 className="channel-list_recommended">
                    <FormattedMessage id="channels.recommended" defaultMessage="Recommended" />
                    <span className="channel-count">{recommendedChannels.length}</span>
                </h2>
            )}
            {renderChannels(recommendedChannels, true)}
            {localChannels.length === 0 ? null : (
                <h2 className="channel-list_section">
                    <PlainButton
                        className="channel-list_local"
                        aria-expanded={showLocalChannels}
                        onClick={() => setShowLocalChannels(!showLocalChannels)}
                    >
                        <FormattedMessage id="channels.local" defaultMessage="Local" />
                        <span className="channel-count">{localChannels.length}</span>
                    </PlainButton>
                </h2>
            )}
            {showLocalChannels ? renderChannels(localChannels, false) : null}
            {countryChannels.length === 0 ? null : (
                <h2 className="channel-list_section">
                    <PlainButton
                        className="channel-list_country"
                        aria-expanded={showCountryChannels}
                        onClick={() => setShowCountryChannels(!showCountryChannels)}
                    >
                        <FormattedMessage id="channels.country" defaultMessage="Countrywide" />
                        <span className="channel-count">{countryChannels.length}</span>
                    </PlainButton>
                </h2>
            )}
            {showCountryChannels ? renderChannels(countryChannels, false) : null}
        </main>
    );
}
