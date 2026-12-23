import { useState } from 'react';
import { FormattedDisplayName, FormattedMessage } from 'react-intl';

import Settings from '../app/settings';
import { UserType } from '../enums/UserType';
import type { IGeoCoordinates } from '../interfaces/ILocation';
import {
    deleteHome,
    setFeedLanguages,
    setHome,
    setLocation,
    setUserLanguage,
    updateLocation,
    updateUserType,
} from '../redux/actions';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import {
    availableFeedLanguagesSelector,
    configSelector,
    deviceUidSelector,
    feedLanguagesSelector,
    locationSelector,
} from '../redux/selectors/app';
import { setUseBrowserLocation, setUseHomeLocation } from '../redux/slices/settings';

import { SelectLocation } from './SelectLocation';

export default function AppSettings() {
    const dispatch = useAppDispatch();
    const availableFeedLanguages = useAppSelector(availableFeedLanguagesSelector);
    const config = useAppSelector(configSelector);
    const deviceUid = useAppSelector(deviceUidSelector);
    const feedLanguages = useAppSelector(feedLanguagesSelector);
    const location = useAppSelector(locationSelector);
    const useBrowserLocation = useAppSelector(state => state.settings.useBrowserLocation);
    const useHomeLocation = useAppSelector(state => state.settings.useHomeLocation);
    const [userLanguage, setUserLanguageInput] = useState('');

    const renderFeedLanguage = (language: string) => {
        const selected = feedLanguages.includes(language);
        return (
            <label key={language}>
                <input
                    type="checkbox"
                    checked={selected}
                    disabled={selected && feedLanguages.length === 1}
                    onChange={() =>
                        dispatch(
                            setFeedLanguages(
                                selected
                                    ? feedLanguages.filter(l => l !== language)
                                    : [...feedLanguages, language],
                            ),
                        )
                    }
                />
                {language === 'other' ? (
                    <FormattedMessage id="feed_languages.other" defaultMessage="Other" />
                ) : (
                    <FormattedDisplayName type="language" value={language} />
                )}
            </label>
        );
    };

    const locationChange = (
        newUseBrowserLocation: boolean,
        newLocation: IGeoCoordinates | null,
    ) => {
        dispatch(setUseBrowserLocation(newUseBrowserLocation));
        if (newUseBrowserLocation && !useBrowserLocation) {
            dispatch(updateLocation());
        }
        if (!newLocation) {
            if (newUseBrowserLocation || !Settings.DEFAULT_LOCATION) {
                return;
            }
            newLocation = Settings.DEFAULT_LOCATION;
        }
        dispatch(setLocation(newLocation.latitude, newLocation.longitude));
    };

    return (
        <main className="appSettings">
            <h1>
                <FormattedMessage id="settings" defaultMessage="Settings" />
            </h1>
            <h2>
                <FormattedMessage id="device_uid" defaultMessage="Device UID" />:
            </h2>
            <div className="block">
                <div className="deviceUid">{deviceUid}</div>
            </div>
            <h2>
                <FormattedMessage id="location" defaultMessage="Location" />:
            </h2>
            <div className="block">
                <SelectLocation
                    useBrowserLocation={useBrowserLocation}
                    location={location}
                    onChange={locationChange}
                    onLocationRequested={() => dispatch(updateLocation())}
                />
                <h3>
                    <FormattedMessage id="home" defaultMessage="Hometown" />
                </h3>
                <div>
                    {config?.home_set ? (
                        <div>
                            <label>
                                <input
                                    type="checkbox"
                                    className="homeLink"
                                    onChange={() => dispatch(setUseHomeLocation(!useHomeLocation))}
                                    checked={useHomeLocation}
                                ></input>
                                <FormattedMessage
                                    id="home.use"
                                    defaultMessage="Use hometown ({name})"
                                    values={{ name: config.home_name }}
                                />
                            </label>
                            {config.home_clear_allowed ? (
                                <button onClick={() => dispatch(deleteHome())}>
                                    <FormattedMessage
                                        id="home.delete"
                                        defaultMessage="Delete hometown (only possible once)"
                                    />
                                </button>
                            ) : (
                                ''
                            )}
                        </div>
                    ) : location ? (
                        <button
                            onClick={() => dispatch(setHome(location.latitude, location.longitude))}
                        >
                            <FormattedMessage
                                id="home.set"
                                defaultMessage="Set current location as hometown"
                            />
                        </button>
                    ) : (
                        ''
                    )}
                </div>
            </div>
            {availableFeedLanguages.length === 0 ? null : (
                <>
                    <h3>
                        <FormattedMessage
                            id="feed_languages"
                            defaultMessage="Languages of the posts in the feed"
                        />
                    </h3>
                    <div className="block">
                        {availableFeedLanguages.map(language => renderFeedLanguage(language))}
                    </div>
                </>
            )}
            <h2>
                <FormattedMessage id="account" defaultMessage="Account" />
            </h2>
            <div className="block">
                <div className="accountVerification">
                    {config?.verified ? (
                        <FormattedMessage
                            id="account.verified"
                            defaultMessage="Account is verified"
                        />
                    ) : (
                        <FormattedMessage
                            id="account.not_verified"
                            defaultMessage="Account is not verified"
                        />
                    )}
                </div>
                <div className="features">
                    <FormattedMessage id="features" defaultMessage="Features" />:{' '}
                    {config?.experiments.flatMap(e => e.features).join(', ')}
                </div>
                <div className="userType">
                    <label>
                        <FormattedMessage id="user_type" defaultMessage="User type" />:
                        <select
                            value={config?.user_type || undefined}
                            disabled={!config?.can_change_type}
                            onChange={e => dispatch(updateUserType(e.target.value as UserType))}
                        >
                            <option value={undefined}>-</option>
                            <option value={UserType.STUDENT}>
                                <FormattedMessage id="user_type.student" defaultMessage="Student" />
                            </option>
                            <option value={UserType.APPRENTICE}>
                                <FormattedMessage
                                    id="user_type.apprentice"
                                    defaultMessage="Apprentice"
                                />
                            </option>
                            <option value={UserType.EMPLOYEE}>
                                <FormattedMessage
                                    id="user_type.employee"
                                    defaultMessage="Employee"
                                />
                            </option>
                            <option value={UserType.HIGH_SCHOOL}>
                                <FormattedMessage
                                    id="user_type.high_school"
                                    defaultMessage="High school"
                                />
                            </option>
                            <option value={UserType.HIGH_SCHOOL_GRADUATE}>
                                <FormattedMessage
                                    id="user_type.high_school_graduate"
                                    defaultMessage="High school graduate"
                                />
                            </option>
                            <option value={UserType.MID_SCHOOL}>
                                <FormattedMessage
                                    id="user_type.mid_school"
                                    defaultMessage="Middle school"
                                />
                            </option>
                            <option value={UserType.COLLEGE}>
                                <FormattedMessage id="user_type.college" defaultMessage="College" />
                            </option>
                            <option value={UserType.PHD}>
                                <FormattedMessage id="user_type.phd" defaultMessage="PhD" />
                            </option>
                            <option value={UserType.NONE_OF_THE_ABOVE}>
                                <FormattedMessage
                                    id="user_type.none_of_the_above"
                                    defaultMessage="None of the above"
                                />
                            </option>
                        </select>
                    </label>
                    {', '}
                    {config?.moderator ? (
                        <FormattedMessage id="moderator" defaultMessage="Moderator" />
                    ) : (
                        <FormattedMessage id="moderator.not" defaultMessage="not a moderator" />
                    )}
                </div>
                <div className="userLanguage">
                    <label>
                        <FormattedMessage id="user_language" defaultMessage="User language" />:
                        <input
                            value={userLanguage || undefined}
                            onChange={e => {
                                setUserLanguageInput(e.target.value);
                                if (e.target.value.length === 5) {
                                    dispatch(setUserLanguage(e.target.value));
                                }
                            }}
                        />
                    </label>
                </div>
                <div className="pendingDeletion">
                    {config?.pending_deletion ? (
                        <FormattedMessage
                            id="account.pending_deletion"
                            defaultMessage="WARNING: Account is marked for deletion"
                        />
                    ) : null}
                </div>
            </div>
            <button
                className="closeButton"
                onClick={() => {
                    if (location) {
                        dispatch(setLocation(location.latitude, location.longitude));
                    }
                    window.history.back();
                }}
            >
                <FormattedMessage id="close" defaultMessage="Close" />
            </button>
        </main>
    );
}
