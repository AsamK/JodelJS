import classnames from 'classnames';
import { FormattedMessage } from 'react-intl';

export interface ILocationProps {
    distance: number;
    location: string;
    fromHome: boolean;
}

export default function Location({ distance, location, fromHome }: ILocationProps) {
    return (
        <div className="location">
            <div className="distance">
                <FormattedMessage
                    id="distance"
                    defaultMessage="{distance} km away"
                    values={{ distance }}
                />
            </div>
            <div className={classnames('locationName', { fromHome })}>{location}</div>
        </div>
    );
}
