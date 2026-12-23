import type { UIEvent } from 'react';
import { useEffect, useRef } from 'react';

const LOAD_MORE_DISTANCE = 500;

/**
 * Returns a scroll handler that calls onLoadMore once, when the user gets close to the bottom.
 * When the optional content changes, onLoadMore can be called again, even if the user didn't
 * leave the bottom in the meantime.
 */
export function useLoadMoreOnScroll(
    onLoadMore: (() => void) | undefined,
    content?: unknown,
): (event: UIEvent<HTMLElement>) => void {
    const wasNearBottom = useRef(false);

    useEffect(() => {
        wasNearBottom.current = false;
    }, [content]);

    return event => {
        const element = event.currentTarget;
        const isNearBottom =
            element.scrollTop > 0 &&
            element.scrollTop + element.clientHeight >= element.scrollHeight - LOAD_MORE_DISTANCE;
        if (isNearBottom && !wasNearBottom.current) {
            onLoadMore?.();
        }
        wasNearBottom.current = isNearBottom;
    };
}
