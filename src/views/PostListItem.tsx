import { memo } from 'react';

import type { IPost } from '../interfaces/IPost';
import { isOjReply } from '../utils/post.utils';

import { Post } from './Post';

interface IPostListItemProps {
    post: IPost;
    parentPostId?: string;
    onPostClick?: (post: IPost) => void;
}

function getAuthor(post: IPost, parentPostId: string | undefined): string | undefined {
    if (parentPostId == null) {
        return post.badge;
    }
    if (isOjReply(post)) {
        return 'OJ';
    }
    return post.replier ? `C${post.replier}` : undefined;
}

export const PostListItem = memo(function PostListItem({
    post,
    parentPostId,
    onPostClick,
}: IPostListItemProps) {
    return (
        <Post
            post={post}
            parentPostId={parentPostId}
            onPostClick={onPostClick && (() => onPostClick(post))}
            author={getAuthor(post, parentPostId)}
        />
    );
});
