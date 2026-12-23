import { useEffect } from 'react';

let activeBlockers = 0;
let isReloadPending = false;

function reloadIfPossible(): void {
    if (isReloadPending && activeBlockers === 0) {
        window.location.reload();
    }
}

/** Reload the page, but wait until nothing blocks it anymore */
export function requestReload(): void {
    isReloadPending = true;
    reloadIfPossible();
}

/**
 * Postpone requested reloads, until the returned function is called
 *
 * @param confirmLeave Whether the browser also asks the user before leaving the page
 */
export function blockReload(confirmLeave = true): () => void {
    const listener = new AbortController();
    if (confirmLeave) {
        window.addEventListener('beforeunload', event => event.preventDefault(), {
            signal: listener.signal,
        });
    }
    activeBlockers++;
    return () => {
        listener.abort();
        activeBlockers--;
        reloadIfPossible();
    };
}

/**
 * Postpone requested reloads, as long as the component is mounted. With unsaved changes the browser
 * also asks the user before leaving the page.
 */
export function useBlockReload(hasUnsavedChanges: boolean): void {
    useEffect(() => blockReload(false), []);
    useEffect(() => (hasUnsavedChanges ? blockReload() : undefined), [hasUnsavedChanges]);
}
