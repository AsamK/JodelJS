import type { FC } from 'react';
import { useState } from 'react';
import { FormattedMessage } from 'react-intl';

import type { FirebaseTokenResponse } from '../app/mailAuth';
import { generateFirebaseToken, requestEmailVerification } from '../app/mailAuth';

export const EmailVerification: FC<{ onToken: (token: FirebaseTokenResponse) => void }> = ({
    onToken,
}) => {
    const [email, setEmail] = useState('');
    const [emailLink, setEmailLink] = useState('');
    const [verificationRequested, setVerificationRequested] = useState(false);
    return (
        <div>
            <label>
                <FormattedMessage id="email" defaultMessage="Email" />:
                <input type="text" value={email} onChange={e => setEmail(e.target.value)} />
            </label>
            <button
                onClick={() =>
                    requestEmailVerification(email).then(() => setVerificationRequested(true))
                }
            >
                <FormattedMessage id="email.request" defaultMessage="Request verification" />
            </button>
            {verificationRequested && (
                <>
                    <label>
                        <FormattedMessage
                            id="email.link"
                            defaultMessage="Link from verification email"
                        />
                        :
                        <input
                            type="text"
                            value={emailLink}
                            onChange={e => setEmailLink(e.target.value)}
                        />
                    </label>
                    <button onClick={() => generateFirebaseToken(email, emailLink).then(onToken)}>
                        <FormattedMessage id="email.confirm" defaultMessage="Confirm email" />
                    </button>
                </>
            )}
        </div>
    );
};
