import classnames from 'classnames';
import type { MouseEvent } from 'react';
import { memo, useRef } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';

import { PostOwn } from '../enums/PostOwn';
import { VoteType } from '../enums/VoteType';
import type { IPost } from '../interfaces/IPost';
import {
    deletePost,
    downVote,
    giveThanks,
    pollVote,
    switchPostSection,
    upVote,
} from '../redux/actions';
import { useAppDispatch } from '../redux/hooks';
import { setSelectedPicture } from '../redux/slices/viewState';
import { getReadableBackground } from '../utils/color.utils';
import { isOjReply } from '../utils/post.utils';

import ChildInfo from './ChildInfo';
import Location from './Location';
import Message from './Message';
import { PlainButton } from './PlainButton';
import { Time } from './Time';
import Vote from './Vote';

export interface IPostProps {
    post: IPost;
    parentPostId?: string;
    author?: string;
    /** Undefined, if the post is already open */
    onPostClick?: () => void;
}

export const Post = memo(function Post({ post, author, parentPostId, onPostClick }: IPostProps) {
    const dispatch = useAppDispatch();
    const intl = useIntl();
    const postId = post.post_id;
    const pressTimer = useRef<number>(undefined);

    const switchToChannel = (channel: string) => dispatch(switchPostSection(`channel:${channel}`));
    const switchToHashtag = (hashtag: string) => dispatch(switchPostSection(`hashtag:${hashtag}`));
    const selectPicture = () => dispatch(setSelectedPicture(postId));

    const upvote = (e: MouseEvent<HTMLElement>) => {
        e.stopPropagation();
        if (post.voted === VoteType.UP) {
            // Already upvoted -> Give thanks
            dispatch(giveThanks(postId, parentPostId));
        } else {
            dispatch(upVote(postId));
        }
    };

    const downvote = (e: MouseEvent<HTMLElement>) => {
        e.stopPropagation();
        dispatch(downVote(postId));
    };

    return (
        // oxlint-disable-next-line jsx-a11y/click-events-have-key-events -- the comments button does the same
        <div
            className={classnames('post', {
                collapse: post.collapse,
                'post-oj': !!parentPostId && isOjReply(post),
            })}
            style={{ backgroundColor: getReadableBackground(post.color) }}
            onClick={onPostClick}
        >
            {post.channel ? (
                <div className="postChannel">
                    <PlainButton
                        className="channel-link"
                        onClick={e => {
                            if (!post.channel) {
                                return;
                            }
                            e.stopPropagation();
                            switchToChannel(post.channel);
                        }}
                    >
                        {post.channel}
                    </PlainButton>
                </div>
            ) : null}
            {post.thumbnail_url ? (
                <PlainButton
                    className="postPicture"
                    aria-label={intl.formatMessage({
                        defaultMessage: 'Show picture',
                        id: 'picture.show',
                    })}
                    onClick={e => {
                        // Without mouse or touch, those open the post with a short click
                        if (e.detail === 0) {
                            e.stopPropagation();
                            selectPicture();
                        }
                    }}
                    onMouseUp={() => {
                        clearTimeout(pressTimer.current);
                    }}
                    onContextMenu={e => {
                        e.preventDefault();
                        clearTimeout(pressTimer.current);
                        selectPicture();
                    }}
                    onMouseDown={() => {
                        clearTimeout(pressTimer.current);
                        pressTimer.current = window.setTimeout(selectPicture, 300);
                    }}
                >
                    <img
                        className="postPicture_image"
                        alt=""
                        loading="lazy"
                        src={'https:' + post.thumbnail_url}
                    />
                </PlainButton>
            ) : (
                <Message
                    message={post.message}
                    onAtClick={(e, channel) => {
                        e.stopPropagation();
                        switchToChannel(channel);
                    }}
                    onHashtagClick={(e, hashtag) => {
                        e.stopPropagation();
                        switchToHashtag(hashtag);
                    }}
                    link={post.news_url ? { title: post.news_cta, url: post.news_url } : undefined}
                />
            )}
            <Vote
                vote_count={post.vote_count}
                voted={post.voted ? post.voted : VoteType.NOT_VOTED}
                upvote={upvote}
                downvote={downvote}
            />
            <Time time={post.created_at} />
            <ChildInfo
                child_count={post.child_count ? post.child_count : 0}
                onClick={onPostClick}
            />
            <Location
                location={post.location.name}
                distance={post.distance}
                fromHome={post.from_home || false}
            />
            <div className="author">
                {author ? (
                    <div className={classnames(author, { gotThanks: post.got_thanks })}>
                        {author}
                    </div>
                ) : (
                    ''
                )}
            </div>
            {post.post_own === PostOwn.OWN ? (
                <PlainButton
                    className="deleteButton"
                    onClick={e => {
                        e.stopPropagation();
                        dispatch(deletePost(postId));
                    }}
                >
                    <FormattedMessage id="delete" defaultMessage="Delete" />
                </PlainButton>
            ) : (
                ''
            )}
            {!post.poll_options?.length ? null : (
                // oxlint-disable-next-line jsx-a11y/click-events-have-key-events -- only keeps the post closed
                <div className="poll" onClick={e => e.stopPropagation()}>
                    {post.poll_options.map((option, i) => (
                        <label key={i}>
                            <input
                                name={post.post_id}
                                type="radio"
                                value={i}
                                checked={i === post.poll_vote}
                                onChange={() => dispatch(pollVote(postId, i))}
                            />
                            {option} ({post.poll_votes?.[i]})
                        </label>
                    ))}
                </div>
            )}
        </div>
    );
});
