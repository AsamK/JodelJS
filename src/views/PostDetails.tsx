import { useLayoutEffect, useRef } from 'react';
import { useIntl } from 'react-intl';

import { fetchMoreComments } from '../redux/actions';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { isLocationKnownSelector } from '../redux/selectors/app';
import { selectedPostChildrenSelector, selectedPostSelector } from '../redux/selectors/posts';
import { setAddPostVisible } from '../redux/slices/viewState';

import AddButton from './AddButton';
import { LoadMoreTrigger } from './LoadMoreTrigger';
import { Post } from './Post';
import PostList from './PostList';
import ScrollToBottomButton from './ScrollToBottomButton';

export default function PostDetails() {
    const dispatch = useAppDispatch();
    const intl = useIntl();
    const post = useAppSelector(selectedPostSelector);
    const postChildren = useAppSelector(selectedPostChildrenSelector);
    const locationKnown = useAppSelector(isLocationKnownSelector);
    const scrollable = useRef<HTMLDivElement>(null);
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
        <div className="postDetails" ref={scrollable}>
            <Post post={post} />
            <PostList parentPost={post} posts={childPosts} />
            {locationKnown ? (
                <AddButton
                    label={intl.formatMessage({
                        defaultMessage: 'Write a comment',
                        id: 'add_post.comment',
                    })}
                    onClick={() => dispatch(setAddPostVisible(true))}
                />
            ) : (
                ''
            )}
            <ScrollToBottomButton onClick={scrollToBottom} />
            <LoadMoreTrigger
                lastItemId={childPosts.at(-1)?.post_id ?? post.post_id}
                onLoadMore={() => dispatch(fetchMoreComments())}
            />
        </div>
    );
}
