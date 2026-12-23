import { useAppSelector } from '../redux/hooks';
import { selectedSearchTextSelector } from '../redux/selectors/view';

import BackButton from './BackButton';

export const SearchTopBar = () => {
    const searchText = useAppSelector(selectedSearchTextSelector);
    return !searchText ? null : (
        <div className="searchTopBar">
            <BackButton onClick={() => window.history.back()} />
            <div className="title">{searchText}</div>
        </div>
    );
};
