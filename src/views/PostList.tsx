import type { Ref } from 'react';

import type { IPost } from '../interfaces/IPost';

import { LoadMoreTrigger } from './LoadMoreTrigger';
import { PostListItem } from './PostListItem';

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
    const lastPost = posts.at(-1);
    return (
        <div className="postList" ref={ref}>
            {posts.map(post => (
                <PostListItem
                    key={post.post_id}
                    parentPostId={parentPost?.post_id}
                    onPostClick={onPostClick}
                    post={post}
                />
            ))}
            {onLoadMore && lastPost ? (
                <LoadMoreTrigger lastItemId={lastPost.post_id} onLoadMore={onLoadMore} />
            ) : null}
        </div>
    );
}
