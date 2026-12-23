import type { MouseEvent } from 'react';
import { useLayoutEffect, useRef } from 'react';
import { connect } from 'react-redux';

import type { IPost } from '../interfaces/IPost';
import type { JodelThunkDispatch } from '../interfaces/JodelThunkAction';
import { fetchMoreComments, showAddPost } from '../redux/actions';
import type { IJodelAppStore } from '../redux/reducers';
import { isLocationKnownSelector } from '../redux/selectors/app';
import { selectedPostChildrenSelector, selectedPostSelector } from '../redux/selectors/posts';

import AddButton from './AddButton';
import { Post } from './Post';
import PostList from './PostList';
import ScrollToBottomButton from './ScrollToBottomButton';
import { useLoadMoreOnScroll } from './useLoadMoreOnScroll';

interface IPostDetailsPropsComponent {
    post: IPost | null;
    postChildren: IPost[] | null;
    locationKnown: boolean;
    onAddClick: (e: MouseEvent<HTMLElement>) => void;
    onLoadMore: () => void;
}

const onPostClick = () => {
    // Do nothing
};

function PostDetailsComponent({
    post,
    postChildren,
    locationKnown,
    onAddClick,
    onLoadMore,
}: IPostDetailsPropsComponent) {
    const scrollable = useRef<HTMLDivElement>(null);
    const onScroll = useLoadMoreOnScroll(onLoadMore, post);
    const postId = post?.post_id;

    useLayoutEffect(() => {
        if (scrollable.current) {
            scrollable.current.scrollTop = 0;
        }
    }, [postId]);

    const scrollToBottom = () => {
        if (scrollable.current) {
            scrollable.current.scrollTop = scrollable.current.scrollHeight;
        }
    };

    if (!post) {
        return null;
    }
    const childPosts = postChildren ? postChildren : [];

    return (
        <div className="postDetails" ref={scrollable} onScroll={onScroll}>
            <Post post={post} onPostClick={onPostClick} />
            <PostList parentPost={post} posts={childPosts} onPostClick={onPostClick} />
            {locationKnown ? <AddButton onClick={onAddClick} /> : ''}
            <ScrollToBottomButton onClick={scrollToBottom} />
        </div>
    );
}

const mapStateToProps = (state: IJodelAppStore) => {
    return {
        locationKnown: isLocationKnownSelector(state),
        post: selectedPostSelector(state),
        postChildren: selectedPostChildrenSelector(state),
    };
};

const mapDispatchToProps = (dispatch: JodelThunkDispatch) => {
    return {
        onAddClick(): void {
            dispatch(showAddPost(true));
        },
        onLoadMore(): void {
            dispatch(fetchMoreComments());
        },
    };
};

export default connect(mapStateToProps, mapDispatchToProps)(PostDetailsComponent);
