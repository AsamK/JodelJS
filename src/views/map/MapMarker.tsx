import { divIcon, marker } from 'leaflet';
import { useEffect, useState } from 'react';

import type { IGeoCoordinates } from '../../interfaces/ILocation';

import { useLeafletLayer } from './map-utils';
import './MapMarker.scss';

interface IMapMarkerProps {
    location: IGeoCoordinates;
    onMarkerMoved: (location: IGeoCoordinates) => void;
}

export default function MapMarker({ location, onMarkerMoved }: IMapMarkerProps): null {
    const { latitude, longitude } = location;
    const [locationMarker] = useState(() =>
        marker([latitude, longitude], {
            draggable: true,
            // Can't be moved by keyboard, the location inputs are used instead
            keyboard: false,
            icon: divIcon({
                className: 'map-marker-icon',
                iconAnchor: [12, 41],
                iconSize: [25, 41],
                popupAnchor: [1, -34],
                shadowSize: [41, 41],
                tooltipAnchor: [16, -28],
            }),
        }),
    );
    useLeafletLayer(locationMarker);

    useEffect(() => {
        locationMarker.setLatLng([latitude, longitude]);
    }, [locationMarker, latitude, longitude]);

    useEffect(() => {
        const onDragEnd = () => {
            const { lat, lng } = locationMarker.getLatLng();
            onMarkerMoved({ latitude: lat, longitude: lng });
        };
        locationMarker.on('dragend', onDragEnd);
        return () => {
            locationMarker.off('dragend', onDragEnd);
        };
    }, [locationMarker, onMarkerMoved]);

    return null;
}
