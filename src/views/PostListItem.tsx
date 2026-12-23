import type { ReactElement } from 'react';
import { PureComponent } from 'react';

import type { IPost } from '../interfaces/IPost';
import { isOjReply } from '../utils/post.utils';

import { Post } from './Post';

export class PostListItem extends PureComponent<{
    post: IPost;
    parentPostId?: string;
    onPostClick: (post: IPost) => void;
}> {
    public render(): ReactElement | null {
        const { post, parentPostId } = this.props;

        const author =
            parentPostId == null
                ? post.badge
                : isOjReply(post)
                  ? 'OJ'
                  : post.replier
                    ? `C${post.replier}`
                    : undefined;

        return (
            <Post
                post={post}
                parentPostId={parentPostId}
                onPostClick={this.onPostClick}
                author={author}
            />
        );
    }

    private onPostClick = () => {
        this.props.onPostClick(this.props.post);
    };
}
