import { useState, useTransition } from 'react';
import { FormattedMessage } from 'react-intl';

import type { FirebaseTokenResponse } from '../app/mailAuth';
import { generateFirebaseToken, requestEmailVerification } from '../app/mailAuth';

interface IEmailVerificationProps {
    onToken: (token: FirebaseTokenResponse) => void;
}

type Step = 'request' | 'confirm';

export function EmailVerification({ onToken }: IEmailVerificationProps) {
    const [email, setEmail] = useState('');
    const [emailLink, setEmailLink] = useState('');
    const [verificationRequested, setVerificationRequested] = useState(false);
    const [failedStep, setFailedStep] = useState<Step>();
    const [isPending, startTransition] = useTransition();

    const runStep = (step: Step, action: () => Promise<void>) => {
        setFailedStep(undefined);
        startTransition(async () => {
            try {
                await action();
            } catch (e) {
                console.error('Failed to verify the email address', e);
                setFailedStep(step);
            }
        });
    };

    return (
        <div>
            <form
                onSubmit={event => {
                    event.preventDefault();
                    runStep('request', async () => {
                        await requestEmailVerification(email);
                        setVerificationRequested(true);
                    });
                }}
            >
                <label>
                    <FormattedMessage id="email" defaultMessage="Email" />:
                    <input
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                    />
                </label>
                <button type="submit" disabled={isPending}>
                    <FormattedMessage id="email.request" defaultMessage="Request verification" />
                </button>
                {failedStep === 'request' && (
                    <p className="formError" role="alert">
                        <FormattedMessage
                            id="email.request_failed"
                            defaultMessage="The verification email could not be requested. Check the address and try again."
                        />
                    </p>
                )}
            </form>
            {verificationRequested && (
                <form
                    onSubmit={event => {
                        event.preventDefault();
                        runStep('confirm', async () => {
                            onToken(await generateFirebaseToken(email, emailLink));
                        });
                    }}
                >
                    <label>
                        <FormattedMessage
                            id="email.link"
                            defaultMessage="Link from verification email"
                        />
                        :
                        <input
                            type="url"
                            autoComplete="off"
                            required
                            value={emailLink}
                            onChange={e => setEmailLink(e.target.value)}
                        />
                    </label>
                    <button type="submit" disabled={isPending}>
                        <FormattedMessage id="email.confirm" defaultMessage="Confirm email" />
                    </button>
                    {failedStep === 'confirm' && (
                        <p className="formError" role="alert">
                            <FormattedMessage
                                id="email.confirm_failed"
                                defaultMessage="The email address could not be verified. Check the link and try again."
                            />
                        </p>
                    )}
                </form>
            )}
        </div>
    );
}
