import { useCallback, useLayoutEffect, useRef } from 'react';
import { useIntl } from 'react-intl';

import { PostListSortType } from '../enums/PostListSortType';
import { SectionEnum } from '../enums/Section';
import type { IPost } from '../interfaces/IPost';
import { fetchMorePosts, selectPost } from '../redux/actions';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { isLocationKnownSelector } from '../redux/selectors/app';
import {
    selectedSectionLastUpdatedSelector,
    selectedSectionSortPostsSelector,
} from '../redux/selectors/posts';
import { selectedSectionSelector, selectedSortTypeSelector } from '../redux/selectors/view';
import { setAddPostVisible } from '../redux/slices/viewState';

import AddButton from './AddButton';
import PostList from './PostList';
import { SortTypeLink } from './SortTypeLink';
import { StickyList } from './StickyList';

let lastScrollPosition = 0;
let lastScrollSection: string | undefined;

export function PostListContainer() {
    const dispatch = useAppDispatch();
    const intl = useIntl();
    const posts = useAppSelector(selectedSectionSortPostsSelector);
    const section = useAppSelector(selectedSectionSelector);
    const sortType = useAppSelector(selectedSortTypeSelector);
    const lastUpdated = useAppSelector(selectedSectionLastUpdatedSelector) ?? undefined;
    const locationKnown = useAppSelector(isLocationKnownSelector);
    const scrollable = useRef<HTMLDivElement>(null);
    const scrollSection = section + sortType;

    // Keep the scroll position, when the user returns to the same list
    useLayoutEffect(() => {
        const element = scrollable.current;
        if (!element) {
            return undefined;
        }
        element.scrollTop = lastScrollSection === scrollSection ? lastScrollPosition : 0;
        return () => {
            lastScrollPosition = element.scrollTop;
            lastScrollSection = scrollSection;
        };
    }, [scrollSection]);

    // Scroll to the top, when the posts have been refreshed
    const previousLastUpdated = useRef(lastUpdated);
    useLayoutEffect(() => {
        if (previousLastUpdated.current !== lastUpdated && scrollable.current) {
            scrollable.current.scrollTop = 0;
        }
        previousLastUpdated.current = lastUpdated;
    }, [lastUpdated]);

    const onPostClick = useCallback(
        (post: IPost) => dispatch(selectPost(post.post_id)),
        [dispatch],
    );

    return (
        <div className="postListContainer">
            {section !== SectionEnum.LOCATION ? null : <StickyList />}
            <PostList
                posts={posts}
                onPostClick={onPostClick}
                onLoadMore={() => dispatch(fetchMorePosts())}
                ref={scrollable}
            />
            {locationKnown ? (
                <AddButton
                    label={intl.formatMessage({
                        defaultMessage: 'Write a new Jodel',
                        id: 'add_post.new',
                    })}
                    onClick={() => dispatch(setAddPostVisible(true))}
                />
            ) : (
                ''
            )}
            <div className="sortTypes">
                <SortTypeLink sortType={PostListSortType.RECENT} />
                <SortTypeLink sortType={PostListSortType.DISCUSSED} />
                <SortTypeLink sortType={PostListSortType.POPULAR} />
            </div>
        </div>
    );
}
