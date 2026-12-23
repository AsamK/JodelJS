import { useRef } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';

import { useAppSelector } from '../redux/hooks';
import { shareLinkSelector } from '../redux/selectors/view';

import './ShareLink.scss';
import { useDialogFocus } from './useDialogFocus';

function shareLink(link: string): void {
    navigator.share({
        url: link,
    });
}

function onClose(): void {
    window.history.back();
}

function ShareLinkDialog({ link }: { link: string }) {
    const intl = useIntl();
    const inputRef = useRef<HTMLInputElement>(null);
    useDialogFocus(inputRef);
    return (
        <div
            className="shareLink"
            role="dialog"
            aria-label={intl.formatMessage({ defaultMessage: 'Share', id: 'share' })}
            onKeyDown={event => {
                if (event.key === 'Escape') {
                    onClose();
                }
            }}
        >
            <div className="link">
                <input
                    className="linkDisplay"
                    aria-label={intl.formatMessage({
                        defaultMessage: 'Link to the Jodel',
                        id: 'share.link',
                    })}
                    readOnly
                    ref={inputRef}
                    value={link}
                />
                {!('share' in navigator) ? null : (
                    <button className="shareButton" onClick={() => shareLink(link)}>
                        <FormattedMessage id="share" defaultMessage="Share" />
                    </button>
                )}
            </div>
            <button onClick={onClose}>
                <FormattedMessage id="close" defaultMessage="Close" />
            </button>
        </div>
    );
}

export function ShareLink() {
    const link = useAppSelector(shareLinkSelector);
    return !link ? null : <ShareLinkDialog link={link} />;
}
