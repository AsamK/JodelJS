import type { FC } from 'react';
import { useSelector } from 'react-redux';

import { selectedSearchTextSelector } from '../redux/selectors/view';

import BackButton from './BackButton';

export const SearchTopBar: FC = () => {
    const searchText = useSelector(selectedSearchTextSelector);
    return !searchText ? null : (
        <div className="searchTopBar">
            <BackButton onClick={() => window.history.back()} />
            <div className="title">{searchText}</div>
        </div>
    );
};
