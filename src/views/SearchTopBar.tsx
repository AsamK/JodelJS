import { useAppSelector } from '../redux/hooks';
import { selectedSearchTextSelector } from '../redux/selectors/view';

import BackButton from './BackButton';

export const SearchTopBar = () => {
    const searchText = useAppSelector(selectedSearchTextSelector);
    return !searchText ? null : (
        <div className="searchTopBar">
            <BackButton onClick={() => window.history.back()} />
            <h1 className="title">{searchText}</h1>
        </div>
    );
};
