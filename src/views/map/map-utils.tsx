/* oxlint-disable @typescript-eslint/no-unsafe-return */
/* oxlint-disable @typescript-eslint/no-unsafe-assignment */
/* oxlint-disable @typescript-eslint/no-explicit-any */
import type { Map as LeafletMap } from 'leaflet';
import type {
    ClassAttributes,
    ComponentType,
    ForwardRefRenderFunction,
    PropsWithoutRef,
} from 'react';
import { createContext, forwardRef } from 'react';

export const LeafletMapContext = createContext<LeafletMap | undefined>(undefined);

interface IWithMapProps {
    map: LeafletMap;
}

/** Exclude from object O all keys that are also in object E
 */
type ObjectExclude<O, E> = { [K in Exclude<keyof O, keyof E>]: O[K] };

type BaseComponentWrappedProps = IWithMapProps & ClassAttributes<any>;
// oxlint-disable-next-line @typescript-eslint/no-unused-vars
type OuterComponentProps<P, C> = ObjectExclude<P, BaseComponentWrappedProps>;

export const withLeafletMap =
    () =>
    <P extends BaseComponentWrappedProps>(
        Component: ComponentType<P>,
    ): ComponentType<
        ClassAttributes<typeof Component> & OuterComponentProps<P, typeof Component>
    > => {
        const renderWithMap: ForwardRefRenderFunction<
            typeof Component,
            PropsWithoutRef<OuterComponentProps<P, typeof Component>>
        > = (innerProps, ref) => {
            const ComponentAny = Component as any;
            return (
                <LeafletMapContext.Consumer>
                    {map =>
                        !map ? null : (
                            <ComponentAny map={map} ref={ref} {...innerProps}></ComponentAny>
                        )
                    }
                </LeafletMapContext.Consumer>
            ) as any;
        };

        const name = Component.displayName || Component.name;
        renderWithMap.displayName = `withLeafletMap(${name})`;

        return forwardRef<typeof Component, OuterComponentProps<P, typeof Component>>(
            renderWithMap,
        ) as any;
    };
