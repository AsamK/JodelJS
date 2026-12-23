import { circle } from 'leaflet';
import { useEffect, useState } from 'react';

import type { IGeoCoordinates } from '../../interfaces/ILocation';

import { useLeafletLayer } from './map-utils';

interface IMapCircleProps {
    location: IGeoCoordinates;
    radius: number;
}

export default function MapCircle({ location, radius }: IMapCircleProps): null {
    const { latitude, longitude } = location;
    const [circleShape] = useState(() => circle([latitude, longitude], { radius }));
    useLeafletLayer(circleShape);

    useEffect(() => {
        circleShape.setLatLng([latitude, longitude]);
        circleShape.setRadius(radius);
    }, [circleShape, latitude, longitude, radius]);

    return null;
}
