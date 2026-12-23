import type { RefObject } from 'react';
import { useEffect, useRef } from 'react';

/**
 * Shows a dialog above the page, as long as the component is mounted.
 *
 * The dialogs are part of the view state in the browser history, so closing the dialog, e.g. with
 * the escape key, goes back in the history.
 */
export function useModalDialog(): RefObject<HTMLDialogElement | null> {
    const dialogRef = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) {
            return undefined;
        }
        const previousFocus = document.activeElement;
        const onClose = () => window.history.back();
        dialog.addEventListener('close', onClose);
        dialog.showModal();
        return () => {
            dialog.removeEventListener('close', onClose);
            // The browser only does this, if the dialog was closed without going back in the
            // history and didn't contain a fullscreen element
            if (previousFocus instanceof HTMLElement) {
                previousFocus.focus();
            }
        };
    }, []);

    return dialogRef;
}
