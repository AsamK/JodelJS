import { FormattedMessage } from 'react-intl';

import { useAppSelector } from '../redux/hooks';
import { shareLinkSelector } from '../redux/selectors/view';

import './ShareLink.scss';

function shareLink(link: string): void {
    navigator.share({
        url: link,
    });
}

function onClose(): void {
    window.history.back();
}

export function ShareLink() {
    const link = useAppSelector(shareLinkSelector);
    if (!link) {
        return null;
    }
    return (
        <div className="shareLink">
            <div className="link">
                <input className="linkDisplay" readOnly value={link} />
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
