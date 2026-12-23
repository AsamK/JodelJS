import { FormattedMessage, useIntl } from 'react-intl';

import { useAppSelector } from '../redux/hooks';
import { shareLinkSelector } from '../redux/selectors/view';

import './ShareLink.scss';
import { useModalDialog } from './useModalDialog';

function shareLink(link: string): void {
    navigator.share({
        url: link,
    });
}

function ShareLinkDialog({ link }: { link: string }) {
    const intl = useIntl();
    const dialogRef = useModalDialog();
    return (
        <dialog
            className="shareLink"
            aria-label={intl.formatMessage({ defaultMessage: 'Share', id: 'share' })}
            ref={dialogRef}
        >
            <div className="link">
                <input
                    className="linkDisplay"
                    aria-label={intl.formatMessage({
                        defaultMessage: 'Link to the Jodel',
                        id: 'share.link',
                    })}
                    readOnly
                    value={link}
                />
                {!('share' in navigator) ? null : (
                    <button className="shareButton" onClick={() => shareLink(link)}>
                        <FormattedMessage id="share" defaultMessage="Share" />
                    </button>
                )}
            </div>
            <button onClick={() => dialogRef.current?.close()}>
                <FormattedMessage id="close" defaultMessage="Close" />
            </button>
        </dialog>
    );
}

export function ShareLink() {
    const link = useAppSelector(shareLinkSelector);
    return !link ? null : <ShareLinkDialog link={link} />;
}
