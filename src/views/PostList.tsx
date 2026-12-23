import type { Ref } from 'react';

import type { IPost } from '../interfaces/IPost';

import { PostListItem } from './PostListItem';
import { useLoadMoreOnScroll } from './useLoadMoreOnScroll';

export interface IPostListProps {
    posts: IPost[];
    parentPost?: IPost;
    onPostClick?: (post: IPost) => void;
    onLoadMore?: () => void;
    ref?: Ref<HTMLDivElement>;
}

export default function PostList({
    posts,
    parentPost,
    onPostClick,
    onLoadMore,
    ref,
}: IPostListProps) {
    const onScroll = useLoadMoreOnScroll(onLoadMore);
    return (
        <div className="postList" ref={ref} onScroll={onScroll}>
            {posts.map(post => (
                <PostListItem
                    key={post.post_id}
                    parentPostId={parentPost?.post_id}
                    onPostClick={onPostClick}
                    post={post}
                />
            ))}
        </div>
    );
}
