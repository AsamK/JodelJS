import type { Map as LeafletMap } from 'leaflet';
import { map, tileLayer } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { PropsWithChildren } from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';

import type { IGeoCoordinates } from '../../interfaces/ILocation';

import { LeafletMapContext } from './map-utils';
import './Map.scss';

const INITIAL_ZOOM = 13;

interface IMapProps extends PropsWithChildren {
    location: IGeoCoordinates;
}

export default function Map({ location, children }: IMapProps) {
    const { latitude, longitude } = location;
    const [leafletMap, setLeafletMap] = useState<LeafletMap>();
    const centeredMap = useRef<LeafletMap>(undefined);

    const mapElement = useCallback((element: HTMLDivElement) => {
        const newMap = map(element);
        tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution:
                '\xa9 <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a>' +
                ' contributors',
            maxZoom: 18,
        }).addTo(newMap);
        setLeafletMap(newMap);
        return () => {
            newMap.remove();
        };
    }, []);

    useEffect(() => {
        if (!leafletMap) {
            return;
        }
        if (centeredMap.current === leafletMap) {
            leafletMap.panTo([latitude, longitude]);
        } else {
            leafletMap.setView([latitude, longitude], INITIAL_ZOOM);
            centeredMap.current = leafletMap;
        }
    }, [leafletMap, latitude, longitude]);

    return (
        <div className="map-root" ref={mapElement}>
            <LeafletMapContext.Provider value={leafletMap}>{children}</LeafletMapContext.Provider>
        </div>
    );
}
