import classnames from 'classnames';

import { PostListSortType } from '../enums/PostListSortType';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { selectedSortTypeSelector } from '../redux/selectors/view';
import { setPostListSortType } from '../redux/slices/viewState';

interface ISortTypeLinkProps {
    sortType: PostListSortType;
}

export const SortTypeLink = ({ sortType }: ISortTypeLinkProps) => {
    const dispatch = useAppDispatch();
    const active = sortType === useAppSelector(selectedSortTypeSelector);
    return (
        <div
            className={classnames('sortType', sortType.toLowerCase(), { active })}
            onClick={() => dispatch(setPostListSortType(sortType))}
            title={
                sortType === PostListSortType.RECENT
                    ? 'Neueste'
                    : sortType === PostListSortType.DISCUSSED
                      ? 'Meist kommentierte'
                      : 'Lauteste'
            }
        />
    );
};
