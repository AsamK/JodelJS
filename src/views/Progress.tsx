import { useAppSelector } from '../redux/hooks';
import { isSelectedSectionFetchingSelector } from '../redux/selectors/posts';

import './Progress.scss';

export function Progress() {
    const isFetching = useAppSelector(isSelectedSectionFetchingSelector);
    return isFetching ? <div className="progress" /> : null;
}
