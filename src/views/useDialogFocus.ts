import type { RefObject } from 'react';
import { useEffect } from 'react';

/** Focus an element of a dialog, when it opens, and return to the previous one, when it closes */
export function useDialogFocus(ref: RefObject<HTMLElement | null>): void {
    useEffect(() => {
        const previousFocus = document.activeElement;
        ref.current?.focus();
        return () => {
            if (previousFocus instanceof HTMLElement) {
                previousFocus.focus();
            }
        };
    }, [ref]);
}
