import type { MouseEvent, PointerEvent, TouchEvent } from 'react';
import { useEffect, useRef } from 'react';

const MOUSE_DELAY = 300;
// Longer than the browsers usually need to send the contextmenu event for a long touch. So this is
// only used by browsers that don't send it, e.g. Safari on iOS.
const TOUCH_DELAY = 600;

/**
 * Calls onLongPress, when the user holds the element or opens its context menu.
 * Moving away from the element or scrolling cancels it.
 *
 * @returns The event handlers for the element
 */
export function useLongPress(onLongPress: () => void) {
    const timer = useRef<number>(undefined);
    const wasLongPress = useRef(false);

    useEffect(() => () => clearTimeout(timer.current), []);

    const cancel = () => clearTimeout(timer.current);
    const trigger = () => {
        cancel();
        wasLongPress.current = true;
        onLongPress();
    };

    return {
        onContextMenu: (event: MouseEvent) => {
            event.preventDefault();
            trigger();
        },
        onPointerCancel: cancel,
        onPointerDown: (event: PointerEvent) => {
            cancel();
            wasLongPress.current = false;
            if (event.isPrimary && event.button === 0) {
                const delay = event.pointerType === 'mouse' ? MOUSE_DELAY : TOUCH_DELAY;
                timer.current = window.setTimeout(trigger, delay);
            }
        },
        onPointerLeave: cancel,
        onPointerUp: cancel,
        onTouchEnd: (event: TouchEvent) => {
            if (wasLongPress.current) {
                // Otherwise the browser also sends a click to whatever is shown now
                event.preventDefault();
            }
        },
    };
}
