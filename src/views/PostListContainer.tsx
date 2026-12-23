import type { MouseEvent } from 'react';
import { useLayoutEffect, useRef } from 'react';
import { connect } from 'react-redux';

import { PostListSortType } from '../enums/PostListSortType';
import type { IPost } from '../interfaces/IPost';
import type { JodelThunkDispatch } from '../interfaces/JodelThunkAction';
import { fetchMorePosts, selectPost, showAddPost, updatePosts } from '../redux/actions';
import type { IJodelAppStore } from '../redux/reducers';
import { isLocationKnownSelector } from '../redux/selectors/app';
import {
    selectedSectionLastUpdatedSelector,
    selectedSectionSortPostsSelector,
} from '../redux/selectors/posts';
import { selectedSectionSelector, selectedSortTypeSelector } from '../redux/selectors/view';

import AddButton from './AddButton';
import PostList from './PostList';
import { SortTypeLink } from './SortTypeLink';
import { StickyList } from './StickyList';

export interface IPostListContainerProps {}

export interface IPostListContainerComponentProps extends IPostListContainerProps {
    section: string;
    sortType: PostListSortType;
    lastUpdated?: number;
    posts: IPost[];
    locationKnown: boolean;
    onPostClick: (post: IPost) => void;
    onLoadMore?: () => void;
    onAddClick: (e: MouseEvent<HTMLElement>) => void;
    onRefresh: () => void; // TODO implement
}

let lastScrollPosition = 0;
let lastScrollSection: string | undefined;

function PostListContainerComponent({
    posts,
    section,
    sortType,
    lastUpdated,
    locationKnown,
    onPostClick,
    onAddClick,
    onLoadMore,
}: IPostListContainerComponentProps) {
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

    return (
        <div className="postListContainer">
            {section !== 'location' ? null : <StickyList />}
            <PostList
                posts={posts}
                onPostClick={onPostClick}
                onLoadMore={onLoadMore}
                ref={scrollable}
            />
            {locationKnown ? <AddButton onClick={onAddClick} /> : ''}
            <div className="sortTypes">
                <SortTypeLink sortType={PostListSortType.RECENT} />
                <SortTypeLink sortType={PostListSortType.DISCUSSED} />
                <SortTypeLink sortType={PostListSortType.POPULAR} />
            </div>
        </div>
    );
}

const mapStateToProps = (state: IJodelAppStore) => {
    return {
        lastUpdated: selectedSectionLastUpdatedSelector(state) || undefined,
        locationKnown: isLocationKnownSelector(state),
        posts: selectedSectionSortPostsSelector(state),
        section: selectedSectionSelector(state),
        sortType: selectedSortTypeSelector(state),
    };
};

const mapDispatchToProps = (dispatch: JodelThunkDispatch) => {
    return {
        onAddClick(): void {
            dispatch(showAddPost(true));
        },
        onLoadMore(): void {
            dispatch(fetchMorePosts());
        },
        onPostClick(post: IPost): void {
            dispatch(selectPost(post != null ? post.post_id : null));
        },
        onRefresh(): void {
            dispatch(updatePosts());
        },
    };
};

export const PostListContainer = connect(
    mapStateToProps,
    mapDispatchToProps,
)(PostListContainerComponent);
