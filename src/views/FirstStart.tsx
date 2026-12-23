import { useState } from 'react';
import { FormattedMessage } from 'react-intl';

import type { FirebaseTokenResponse } from '../app/mailAuth';
import Settings from '../app/settings';
import { createNewAccount, setDeviceUid, updateLocation } from '../redux/actions';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { deviceUidSelector, locationSelector } from '../redux/selectors/app';
import { setUseBrowserLocation, storeLocation } from '../redux/slices/settings';

import { EmailVerification } from './EmailVerification';
import { PlainButton } from './PlainButton';
import { SelectDeviceUid } from './SelectDeviceUid';
import { SelectLocation } from './SelectLocation';

export default function FirstStart() {
    const dispatch = useAppDispatch();
    const initialDeviceUid = useAppSelector(deviceUidSelector);
    const location = useAppSelector(locationSelector);
    const useBrowserLocation = useAppSelector(state => state.settings.useBrowserLocation);

    const [deviceUid, setInputDeviceUid] = useState(initialDeviceUid);
    const [firebaseToken, setFirebaseToken] = useState<FirebaseTokenResponse | null>(null);

    const triggerUpdateLocation = () => {
        dispatch(updateLocation());
    };

    return (
        <main className="firstStart">
            <h1>
                <FormattedMessage
                    id="welcome_title"
                    defaultMessage="Welcome to the unofficial Jodel web app"
                />
            </h1>
            {firebaseToken ? (
                <span>
                    <FormattedMessage
                        id="email.verified"
                        defaultMessage="Successfully verified an email address for registration."
                    />
                </span>
            ) : (
                <EmailVerification onToken={setFirebaseToken} />
            )}
            <form
                onSubmit={e => {
                    e.preventDefault();
                    if (!deviceUid) {
                        dispatch(
                            createNewAccount(firebaseToken?.user_id, firebaseToken?.access_token),
                        );
                    } else {
                        dispatch(
                            setDeviceUid(
                                deviceUid,
                                firebaseToken?.user_id,
                                firebaseToken?.access_token,
                            ),
                        );
                    }
                }}
            >
                <h3>
                    <FormattedMessage id="account" defaultMessage="Account" />
                </h3>
                <div className="block">
                    <SelectDeviceUid deviceUid={deviceUid} setDeviceUid={setInputDeviceUid} />
                </div>
                <h3>
                    <FormattedMessage id="location" defaultMessage="Location" />
                </h3>
                <div className="block">
                    <SelectLocation
                        useBrowserLocation={useBrowserLocation}
                        location={location}
                        onChange={(newUseBrowserLocation, newLocation) => {
                            dispatch(setUseBrowserLocation(newUseBrowserLocation));
                            if (!newLocation) {
                                if (newUseBrowserLocation || !Settings.DEFAULT_LOCATION) {
                                    return;
                                }
                                newLocation = {
                                    latitude: Settings.DEFAULT_LOCATION.latitude,
                                    longitude: Settings.DEFAULT_LOCATION.longitude,
                                };
                            }
                            dispatch(storeLocation(newLocation.latitude, newLocation.longitude));
                        }}
                        onLocationRequested={triggerUpdateLocation}
                    />
                    {!location ? (
                        <div className="locationError formError">
                            <div>
                                <FormattedMessage
                                    id="location_error"
                                    defaultMessage={
                                        'The current Location must be known for the first registration.\n' +
                                        'However the location request was unsuccessful.'
                                    }
                                />
                            </div>
                            <PlainButton className="link-button" onClick={triggerUpdateLocation}>
                                <FormattedMessage
                                    id="location_error_retry"
                                    defaultMessage="Retry location request"
                                />
                            </PlainButton>
                        </div>
                    ) : (
                        ''
                    )}
                </div>
                <button type="submit" disabled={!location}>
                    <FormattedMessage id="jodel_register" defaultMessage="Start Jodeling" />
                </button>
            </form>
        </main>
    );
}
