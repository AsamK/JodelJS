import { useEffect, useEffectEvent, useRef } from 'react';

const LOAD_MORE_DISTANCE = 500;

interface ILoadMoreTriggerProps {
    /** Id of the last loaded item, more can only be loaded again after it has changed */
    lastItemId: string;
    onLoadMore: () => void;
}

/**
 * Calls onLoadMore, when the user gets close to the end of a list.
 * Must be the last child of the element that scrolls.
 */
export function LoadMoreTrigger({ lastItemId, onLoadMore }: ILoadMoreTriggerProps) {
    const ref = useRef<HTMLDivElement>(null);
    const onNearEnd = useEffectEvent(onLoadMore);

    useEffect(() => {
        const element = ref.current;
        if (!element) {
            return undefined;
        }
        // A new observer always reports the current state, so this also loads more, if the end is
        // still visible with the new items
        const observer = new IntersectionObserver(
            entries => {
                if (entries.at(-1)?.isIntersecting) {
                    onNearEnd();
                }
            },
            { root: element.parentElement, rootMargin: `0px 0px ${LOAD_MORE_DISTANCE}px` },
        );
        observer.observe(element);
        return () => observer.disconnect();
    }, [lastItemId]);

    return <div ref={ref} />;
}
