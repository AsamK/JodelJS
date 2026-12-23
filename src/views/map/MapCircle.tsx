import type { Circle, Map as LeafletMap } from 'leaflet';
import { circle } from 'leaflet';
import type { ReactElement } from 'react';
import { PureComponent } from 'react';

import type { IGeoCoordinates } from '../../interfaces/ILocation';

import { withLeafletMap } from './map-utils';

interface IMapCircleProps {
    map: LeafletMap;
    location: IGeoCoordinates;
    radius: number;
}

class MapCircleComponent extends PureComponent<IMapCircleProps> {
    private circleShape: Circle | undefined;

    public componentDidMount(): void {
        const { location, radius } = this.props;
        this.circleShape = circle(
            {
                lat: location.latitude,
                lng: location.longitude,
            },
            {
                radius,
            },
        );
        this.circleShape.addTo(this.props.map);
    }

    public componentDidUpdate(): void {
        const { location, radius } = this.props;
        this.circleShape!.setLatLng({
            lat: location.latitude,
            lng: location.longitude,
        });
        this.circleShape!.setRadius(radius);
    }

    public componentWillUnmount(): void {
        this.circleShape!.remove();
    }

    public render(): ReactElement | null {
        return null;
    }
}

export default withLeafletMap()(MapCircleComponent);
