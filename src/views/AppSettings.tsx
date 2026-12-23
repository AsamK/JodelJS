import type { ReactElement } from 'react';
import { Component } from 'react';
import { FormattedDisplayName, FormattedMessage } from 'react-intl';
import { connect } from 'react-redux';

import Settings from '../app/settings';
import { UserType } from '../enums/UserType';
import type { IApiExperiment } from '../interfaces/IApiConfig';
import type { IGeoCoordinates, ILocation } from '../interfaces/ILocation';
import type { JodelThunkDispatch } from '../interfaces/JodelThunkAction';
import {
    deleteHome,
    setHome,
    setLocation,
    setUseBrowserLocation,
    setUseHomeLocation,
    updateLocation,
} from '../redux/actions';
import { setFeedLanguages, setUserLanguage, updateUserType } from '../redux/actions/api';
import type { IJodelAppStore } from '../redux/reducers';
import {
    availableFeedLanguagesSelector,
    canChangeUserTypeSelector,
    deviceUidSelector,
    feedLanguagesSelector,
    locationSelector,
} from '../redux/selectors/app';

import { SelectLocation } from './SelectLocation';

interface IAppSettingsStateProps {
    canChangeUserType: boolean;
    deviceUid: string | null;
    location: ILocation | null;
    homeSet: boolean;
    homeName: string | null;
    homeClearAllowed: boolean;
    verified: boolean;
    useBrowserLocation: boolean;
    useHomeLocation: boolean;
    experiments: IApiExperiment[];
    user_type: UserType | null;
    moderator: boolean;
    availableFeedLanguages: readonly string[];
    feedLanguages: readonly string[];
    pending_deletion: boolean;
}

interface IAppSettingsDispatchProps {
    updateUserType: (userType: UserType) => void;
    showHome: (useHome: boolean) => void;
    updateLocation: () => void;
    deleteHome: () => void;
    setHome: (location: IGeoCoordinates) => void;
    setLocation: (location: IGeoCoordinates) => void;
    setFeedLanguages: (languages: readonly string[]) => void;
    setUseBrowserLocation: (useBrowserLocation: boolean) => void;
    setUserLanguage: (language: string) => void;
}

type IAppSettingsComponentProps = IAppSettingsDispatchProps & IAppSettingsStateProps;

class AppSettings extends Component<IAppSettingsComponentProps> {
    public state = {
        user_language: '',
    };

    constructor(props: IAppSettingsComponentProps) {
        super(props);
    }

    public render(): ReactElement | null {
        return (
            <div className="appSettings">
                <h2>
                    <FormattedMessage id="settings" defaultMessage="Settings" />
                </h2>
                <h3>Device UID:</h3>
                <div className="block">
                    <div className="deviceUid">{this.props.deviceUid}</div>
                </div>
                <h3>
                    <FormattedMessage id="location" defaultMessage="Location" />:
                </h3>
                <div className="block">
                    <SelectLocation
                        useBrowserLocation={this.props.useBrowserLocation}
                        location={this.props.location}
                        onChange={this.locationChange}
                        onLocationRequested={this.props.updateLocation}
                    />
                    <h4>
                        <FormattedMessage id="home" defaultMessage="Hometown" />
                    </h4>
                    <div>
                        {this.props.homeSet ? (
                            <div>
                                <label>
                                    <input
                                        type="checkbox"
                                        className="homeLink"
                                        onChange={() =>
                                            this.props.showHome(!this.props.useHomeLocation)
                                        }
                                        checked={this.props.useHomeLocation}
                                    ></input>
                                    <FormattedMessage
                                        id="home.use"
                                        defaultMessage="Use hometown ({name})"
                                        values={{ name: this.props.homeName }}
                                    />
                                </label>
                                {this.props.homeClearAllowed ? (
                                    <button onClick={() => this.props.deleteHome()}>
                                        <FormattedMessage
                                            id="home.delete"
                                            defaultMessage="Delete hometown (only possible once)"
                                        />
                                    </button>
                                ) : (
                                    ''
                                )}
                            </div>
                        ) : this.props.location ? (
                            <button
                                onClick={() => {
                                    if (!this.props.location) {
                                        return;
                                    }
                                    this.props.setHome(this.props.location);
                                }}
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
                {this.props.availableFeedLanguages.length === 0 ? null : (
                    <>
                        <h4>
                            <FormattedMessage
                                id="feed_languages"
                                defaultMessage="Languages of the posts in the feed"
                            />
                        </h4>
                        <div className="block">
                            {this.props.availableFeedLanguages.map(language =>
                                this.renderFeedLanguage(language),
                            )}
                        </div>
                    </>
                )}
                <h3>
                    <FormattedMessage id="account" defaultMessage="Account" />
                </h3>
                <div className="block">
                    <div className="accountVerification">
                        {this.props.verified ? (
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
                        Features: {this.props.experiments.flatMap(e => e.features).join(', ')}
                    </div>
                    <div className="userType">
                        <FormattedMessage id="user_type" defaultMessage="User type" />:
                        <select
                            value={this.props.user_type || undefined}
                            disabled={!this.props.canChangeUserType}
                            onChange={e => this.props.updateUserType(e.target.value as UserType)}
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
                        {', '}
                        {this.props.moderator ? (
                            <FormattedMessage id="moderator" defaultMessage="Moderator" />
                        ) : (
                            <FormattedMessage id="moderator.not" defaultMessage="not a moderator" />
                        )}
                    </div>
                    <div className="userLanguage">
                        <FormattedMessage id="user_language" defaultMessage="User language" />:
                        <input
                            value={this.state.user_language || undefined}
                            onChange={e => {
                                this.setState({ user_language: e.target.value });
                                if (e.target.value.length === 5) {
                                    this.props.setUserLanguage(e.target.value);
                                }
                            }}
                        />
                    </div>
                    <div className="pendingDeletion">
                        {this.props.pending_deletion ? (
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
                        if (this.props.location) {
                            this.props.setLocation(this.props.location);
                        }
                        window.history.back();
                    }}
                >
                    <FormattedMessage id="close" defaultMessage="Close" />
                </button>
            </div>
        );
    }

    private renderFeedLanguage(language: string): ReactElement {
        const { feedLanguages } = this.props;
        const selected = feedLanguages.includes(language);
        return (
            <label key={language}>
                <input
                    type="checkbox"
                    checked={selected}
                    disabled={selected && feedLanguages.length === 1}
                    onChange={() =>
                        this.props.setFeedLanguages(
                            selected
                                ? feedLanguages.filter(l => l !== language)
                                : [...feedLanguages, language],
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
    }

    private locationChange = (useBrowserLocation: boolean, location: IGeoCoordinates | null) => {
        this.props.setUseBrowserLocation(useBrowserLocation);
        if (useBrowserLocation && !this.props.useBrowserLocation) {
            this.props.updateLocation();
        }
        if (!location) {
            if (useBrowserLocation || !Settings.DEFAULT_LOCATION) {
                return;
            }
            location = {
                latitude: Settings.DEFAULT_LOCATION.latitude,
                longitude: Settings.DEFAULT_LOCATION.longitude,
            };
        }
        this.props.setLocation(location);
    };
}

const mapStateToProps = (state: IJodelAppStore): IAppSettingsStateProps => {
    return {
        availableFeedLanguages: availableFeedLanguagesSelector(state),
        canChangeUserType: canChangeUserTypeSelector(state),
        deviceUid: deviceUidSelector(state),
        experiments: state.account.config ? state.account.config.experiments : [],
        feedLanguages: feedLanguagesSelector(state),
        homeClearAllowed: state.account.config ? state.account.config.home_clear_allowed : false,
        homeName: state.account.config ? state.account.config.home_name : null,
        homeSet: state.account.config ? state.account.config.home_set : false,
        location: locationSelector(state),
        moderator: state.account.config ? state.account.config.moderator : false,
        pending_deletion: state.account.config ? state.account.config.pending_deletion : false,
        useBrowserLocation: state.settings.useBrowserLocation,
        useHomeLocation: state.settings.useHomeLocation,
        user_type: state.account.config ? state.account.config.user_type : null,
        verified: state.account.config ? state.account.config.verified : false,
    };
};

const mapDispatchToProps = (dispatch: JodelThunkDispatch): IAppSettingsDispatchProps => {
    return {
        deleteHome: () => dispatch(deleteHome()),
        setHome: (location: IGeoCoordinates) =>
            dispatch(setHome(location.latitude, location.longitude)),
        setFeedLanguages: languages => dispatch(setFeedLanguages(languages)),
        setLocation: (location: IGeoCoordinates) =>
            dispatch(setLocation(location.latitude, location.longitude)),
        setUseBrowserLocation: (useBrowserLocation: boolean) =>
            dispatch(setUseBrowserLocation(useBrowserLocation)),
        setUserLanguage: language => dispatch(setUserLanguage(language)),
        showHome: (useHome: boolean) => dispatch(setUseHomeLocation(useHome)),
        updateLocation: () => dispatch(updateLocation()),
        updateUserType: userType => dispatch(updateUserType(userType)),
    };
};

export default connect(mapStateToProps, mapDispatchToProps)(AppSettings);
