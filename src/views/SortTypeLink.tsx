import classnames from 'classnames';
import { defineMessages, useIntl } from 'react-intl';

import { PostListSortType } from '../enums/PostListSortType';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { selectedSortTypeSelector } from '../redux/selectors/view';
import { setPostListSortType } from '../redux/slices/viewState';

import { PlainButton } from './PlainButton';

const titles = defineMessages({
    [PostListSortType.DISCUSSED]: { defaultMessage: 'Most commented', id: 'sort.discussed' },
    [PostListSortType.POPULAR]: { defaultMessage: 'Loudest', id: 'sort.popular' },
    [PostListSortType.RECENT]: { defaultMessage: 'Newest', id: 'sort.recent' },
});

interface ISortTypeLinkProps {
    sortType: PostListSortType;
}

export const SortTypeLink = ({ sortType }: ISortTypeLinkProps) => {
    const dispatch = useAppDispatch();
    const intl = useIntl();
    const active = sortType === useAppSelector(selectedSortTypeSelector);
    return (
        <PlainButton
            aria-pressed={active}
            className={classnames('sortType', sortType.toLowerCase(), { active })}
            onClick={() => dispatch(setPostListSortType(sortType))}
            title={intl.formatMessage(titles[sortType])}
        />
    );
};
