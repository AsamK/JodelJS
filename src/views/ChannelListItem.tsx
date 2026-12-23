import classnames from 'classnames';
import { memo } from 'react';
import { FormattedMessage } from 'react-intl';

import type { IChannel } from '../interfaces/IChannel';

import { PlainButton } from './PlainButton';
import './ChannelListItem.scss';

interface IChannelListItemProps {
    channel: IChannel;
    onChannelClick: (channel: string) => void;
    showImage: boolean;
}

export const ChannelListItem = memo(function ChannelListItem({
    channel,
    onChannelClick,
    showImage,
}: IChannelListItemProps) {
    return (
        <PlainButton
            className={classnames('channel-list-item', { unread: channel.unread })}
            onClick={() => onChannelClick(channel.channel)}
        >
            {showImage && channel.image_url ? (
                <img
                    className="channel-list-item_picture"
                    alt=""
                    loading="lazy"
                    src={'https:' + channel.image_url}
                />
            ) : undefined}
            <span className="channel-list-item_title">@{channel.channel}</span>
            <span className="channel-list-item_info">
                {channel.sponsored ? (
                    <span className="channel-list-item_info-sponsored">
                        {' '}
                        (<FormattedMessage id="channel.sponsored" defaultMessage="Sponsored" />)
                    </span>
                ) : undefined}
                {channel.followers ? (
                    <span className="channel-list-item_info-followers">
                        <FormattedMessage
                            id="channel.followers"
                            defaultMessage="{count, plural, one {# follower} other {# followers}}"
                            values={{ count: channel.followers }}
                        />
                    </span>
                ) : undefined}
                {channel.country_followers ? (
                    <span className="channel-list-item_info-country-followers">
                        <FormattedMessage
                            id="channel.country_followers"
                            defaultMessage="{count, number} countrywide"
                            values={{ count: channel.country_followers }}
                        />
                    </span>
                ) : undefined}
            </span>
        </PlainButton>
    );
});
