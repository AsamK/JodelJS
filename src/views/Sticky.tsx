import { FormattedMessage, useIntl } from 'react-intl';

import Settings from '../app/settings';
import type { IApiSticky } from '../interfaces/IApiSticky';
import { getReadableBackground } from '../utils/color.utils';

import Message from './Message';
import { PlainButton } from './PlainButton';

export interface IStickyProps {
    sticky: IApiSticky;
    onCloseClick: () => void;
    onLinkClick: (link: string) => void;
    onButtonClick: (index: number) => void;
    switchToHashtag: (hashtag: string) => void;
    switchToChannel: (channel: string) => void;
}

export function Sticky({
    sticky,
    onCloseClick,
    onLinkClick,
    onButtonClick,
    switchToChannel,
    switchToHashtag,
}: IStickyProps) {
    const intl = useIntl();
    const stickyLink = sticky.link;
    const stickyButtons = sticky.buttons;
    const color = sticky.linked_post_color?.replace(/^#/, '') || Settings.POST_COLORS[0];
    return (
        <div className="sticky" style={{ backgroundColor: getReadableBackground(color) }}>
            <button
                type="button"
                className="stickyClose"
                aria-label={intl.formatMessage({
                    defaultMessage: 'Close',
                    id: 'close',
                })}
                onClick={onCloseClick}
            >
                X
            </button>
            <Message
                message={sticky.message}
                onAtClick={(e, channel) => {
                    e.stopPropagation();
                    switchToChannel(channel);
                }}
                onHashtagClick={(e, hashtag) => {
                    e.stopPropagation();
                    switchToHashtag(hashtag);
                }}
            />
            {stickyLink ? (
                <PlainButton className="stickLink" onClick={() => onLinkClick(stickyLink)}>
                    <FormattedMessage id="sticky.linked_post" defaultMessage="Linked post" />
                </PlainButton>
            ) : undefined}
            {stickyButtons ? (
                <div className="stickButtons">
                    {stickyButtons.map((button, index) => (
                        <button key={index} type="button" onClick={() => onButtonClick(index)}>
                            {button.title}
                        </button>
                    ))}
                </div>
            ) : undefined}
            <div className="location">{sticky.location_name}</div>
        </div>
    );
}
