import type { Layer, Map as LeafletMap } from 'leaflet';
import { createContext, useContext, useEffect } from 'react';

export const LeafletMapContext = createContext<LeafletMap | undefined>(undefined);

/** Shows the layer on the surrounding map, as long as the component is mounted
 */
export function useLeafletLayer(layer: Layer): void {
    const map = useContext(LeafletMapContext);

    useEffect(() => {
        if (!map) {
            return undefined;
        }
        layer.addTo(map);
        return () => {
            layer.remove();
        };
    }, [map, layer]);
}
