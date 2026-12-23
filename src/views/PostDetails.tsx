import { useLayoutEffect, useRef } from 'react';

import { fetchMoreComments } from '../redux/actions';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { isLocationKnownSelector } from '../redux/selectors/app';
import { selectedPostChildrenSelector, selectedPostSelector } from '../redux/selectors/posts';
import { setAddPostVisible } from '../redux/slices/viewState';

import AddButton from './AddButton';
import { Post } from './Post';
import PostList from './PostList';
import ScrollToBottomButton from './ScrollToBottomButton';
import { useLoadMoreOnScroll } from './useLoadMoreOnScroll';

const onPostClick = () => {
    // Do nothing
};

export default function PostDetails() {
    const dispatch = useAppDispatch();
    const post = useAppSelector(selectedPostSelector);
    const postChildren = useAppSelector(selectedPostChildrenSelector);
    const locationKnown = useAppSelector(isLocationKnownSelector);
    const scrollable = useRef<HTMLDivElement>(null);
    const onScroll = useLoadMoreOnScroll(() => dispatch(fetchMoreComments()), post);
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
            {locationKnown ? <AddButton onClick={() => dispatch(setAddPostVisible(true))} /> : ''}
            <ScrollToBottomButton onClick={scrollToBottom} />
        </div>
    );
}
