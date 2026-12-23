import NProgress from 'nprogress';
import { useEffect } from 'react';
import 'nprogress/nprogress.css';

import { useAppSelector } from '../redux/hooks';
import { isSelectedSectionFetchingSelector } from '../redux/selectors/posts';

export function Progress(): null {
    const isFetching = useAppSelector(isSelectedSectionFetchingSelector);

    useEffect(() => {
        if (!isFetching) {
            return undefined;
        }
        const timer = setTimeout(() => NProgress.start(), 150);
        return () => {
            clearTimeout(timer);
            if (NProgress.isStarted()) {
                NProgress.done();
            }
        };
    }, [isFetching]);

    return null;
}
