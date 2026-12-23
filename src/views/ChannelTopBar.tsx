import { FormattedMessage } from 'react-intl';

import { followChannel } from '../redux/actions';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import {
    isSelectedChannelFollowedSelector,
    selectedChannelFollowersCountSelector,
    selectedChannelNameLikeFollowedSelector,
} from '../redux/selectors/channels';

import BackButton from './BackButton';
import { PlainButton } from './PlainButton';

export const ChannelTopBar = () => {
    const dispatch = useAppDispatch();
    const channel = useAppSelector(selectedChannelNameLikeFollowedSelector);
    const followerCount = useAppSelector(selectedChannelFollowersCountSelector);
    const isFollowing = useAppSelector(isSelectedChannelFollowedSelector);
    return !channel ? null : (
        <div className="channelTopBar">
            <BackButton onClick={() => window.history.back()} />
            <div className="title">@{channel}</div>
            <div className="follow">
                {followerCount > 0 ? followerCount : null}
                <PlainButton
                    className="followButton"
                    onClick={() => dispatch(followChannel(channel, !isFollowing))}
                >
                    {isFollowing ? (
                        <FormattedMessage id="channel.unfollow" defaultMessage="Unfollow" />
                    ) : (
                        <FormattedMessage id="channel.follow" defaultMessage="Follow" />
                    )}
                </PlainButton>
            </div>
        </div>
    );
};
