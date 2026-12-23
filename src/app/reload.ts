import { useEffect } from 'react';

let activeBlockers = 0;
let pendingAction: (() => void) | undefined;

function runPendingAction(): void {
    if (pendingAction && activeBlockers === 0) {
        const action = pendingAction;
        pendingAction = undefined;
        action();
    }
}

/**
 * Run something that reloads the page or prepares that, but wait until nothing blocks it anymore.
 * Replaces an action that is still waiting.
 */
export function runWhenUnblocked(action: () => void): void {
    pendingAction = action;
    runPendingAction();
}

export function reload(): void {
    window.location.reload();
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
        runPendingAction();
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
