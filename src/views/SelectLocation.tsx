import type { ChangeEvent } from 'react';
import { Suspense, lazy } from 'react';
import { FormattedMessage, FormattedNumber } from 'react-intl';

import type { IGeoCoordinates } from '../interfaces/ILocation';

import { PlainButton } from './PlainButton';
import './SelectLocation.scss';

const USE_BROWSER_LOCATION = 'USE_BROWSER_LOCATION';
const MANUAL = 'MANUAL';

const LazyMapComponent = lazy(() => import('./SelectLocationMap'));

export interface ISelectLocationProps {
    location: IGeoCoordinates | null;
    useBrowserLocation: boolean;
    onChange: (useBrowserLocation: boolean, location: IGeoCoordinates | null) => void;
    onLocationRequested: () => void;
}

export function SelectLocation({
    location,
    useBrowserLocation,
    onChange,
    onLocationRequested,
}: ISelectLocationProps) {
    const handleChangeLocation = (newLocation: IGeoCoordinates) => {
        onChange(useBrowserLocation, newLocation);
    };

    const handleChangeLatitude = (event: ChangeEvent<HTMLInputElement>) => {
        const latitudeNumber = Number.parseFloat(event.target.value);
        if (isNaN(latitudeNumber) || latitudeNumber < -90 || latitudeNumber > 90) {
            return;
        }
        const longitude = location ? location.longitude : 0;
        onChange(useBrowserLocation, { latitude: latitudeNumber, longitude });
    };

    const handleChangeLongitude = (event: ChangeEvent<HTMLInputElement>) => {
        const longitudeNumber = Number.parseFloat(event.target.value.replace(',', '.'));
        if (isNaN(longitudeNumber) || longitudeNumber < -180 || longitudeNumber > 180) {
            return;
        }
        const latitude = location ? location.latitude : 0;
        onChange(useBrowserLocation, {
            latitude,
            longitude: longitudeNumber,
        });
    };

    const handleChangeRadio = (event: ChangeEvent<HTMLInputElement>) => {
        switch (event.target.value) {
            case USE_BROWSER_LOCATION:
                onChange(true, location);
                break;
            case MANUAL:
                onChange(false, location);
                break;
        }
    };

    return (
        <div className="select-location">
            <div className="select-location_type">
                <label>
                    <input
                        type="radio"
                        value={USE_BROWSER_LOCATION}
                        checked={useBrowserLocation}
                        onChange={handleChangeRadio}
                    />
                    <FormattedMessage
                        id="location_use_browser"
                        defaultMessage="Request location from browser"
                    />
                </label>
                <label>
                    <input
                        type="radio"
                        value={MANUAL}
                        checked={!useBrowserLocation}
                        onChange={handleChangeRadio}
                    />
                    <FormattedMessage
                        id="location_manual"
                        defaultMessage="Select location manually"
                    />
                </label>
            </div>
            {useBrowserLocation ? (
                <div className="select-location_browser">
                    <p>
                        <FormattedMessage id="location_current" defaultMessage="Current location" />
                        :{' '}
                        {!location ? (
                            <>
                                (
                                <FormattedMessage id="location_unknown" defaultMessage="Unknown" />)
                            </>
                        ) : (
                            <>
                                <FormattedNumber value={location.latitude}></FormattedNumber>,{' '}
                                <FormattedNumber value={location.longitude}></FormattedNumber>
                            </>
                        )}
                    </p>
                    <PlainButton className="link-button" onClick={onLocationRequested}>
                        <FormattedMessage id="location_refresh" defaultMessage="Refresh location" />
                    </PlainButton>
                </div>
            ) : (
                <div className="select-location_manual">
                    <Suspense fallback={<div>...</div>}>
                        <LazyMapComponent
                            location={location}
                            onLocationChanged={handleChangeLocation}
                        />
                    </Suspense>
                    <label>
                        <FormattedMessage id="location_latitude" defaultMessage="Latitude" />:
                        <input
                            type="number"
                            min="-90"
                            max="90"
                            step="0.001"
                            value={location ? Math.round(location.latitude * 1000) / 1000 : ''}
                            onChange={handleChangeLatitude}
                        />
                    </label>
                    <label>
                        <FormattedMessage id="location_longitude" defaultMessage="Longitude" />:
                        <input
                            type="number"
                            min="-180"
                            max="180"
                            step="0.001"
                            value={location ? Math.round(location.longitude * 1000) / 1000 : ''}
                            onChange={handleChangeLongitude}
                        />
                    </label>
                </div>
            )}
        </div>
    );
}
