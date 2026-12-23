import type { PayloadAction } from '@reduxjs/toolkit';
import { createSlice, isAnyOf } from '@reduxjs/toolkit';

import type { PostListSortType } from '../../enums/PostListSortType';
import type { Section } from '../../enums/Section';
import type { VoteType } from '../../enums/VoteType';
import type { IApiPostDetailsPost } from '../../interfaces/IApiPostDetailsPost';
import type { IApiPostListPost } from '../../interfaces/IApiPostListPost';
import type { IApiSticky } from '../../interfaces/IApiSticky';
import type { IChannel } from '../../interfaces/IChannel';
import type { INotification } from '../../interfaces/INotification';
import type { IPost } from '../../interfaces/IPost';

import {
    setCountryChannels,
    setFollowedChannels,
    setLocalChannels,
    setRecommendedChannels,
    setSearchSuggestions,
} from './account';

export interface IEntitiesStore {
    readonly posts: { readonly [key: string]: IPost };
    readonly channels: { readonly [key: string]: IChannel };
    /** Map from lower case channel name to channel id */
    readonly channelIds: { readonly [name: string]: string };
    readonly notifications: readonly INotification[];
    readonly stickies: readonly IApiSticky[];
}

export interface IPostsPage {
    posts: { [sortType in PostListSortType]?: IApiPostListPost[] };
    /** Mark the next page, only available for the location feed */
    cursors?: { [sortType in PostListSortType]?: string };
    stickies?: IApiSticky[];
}

interface IReceivedPosts extends IPostsPage {
    section: Section;
    /** Whether the posts are added to the existing ones or replace them */
    append: boolean;
    receivedAt: number;
}

interface IReceivedPost {
    post: IApiPostDetailsPost;
    /** Whether the replies are added to the existing ones or replace them */
    append: boolean;
    nextReply: string | null;
    ojFilter: boolean;
}

const initialState: IEntitiesStore = {
    channelIds: {},
    channels: {},
    notifications: [],
    posts: {},
    stickies: [],
};

type ChannelIds = { [name: string]: string };

function addChannelIds(channelIds: ChannelIds, channels: IChannel[]): void {
    for (const { id, channel } of channels) {
        if (id) {
            channelIds[channel.toLowerCase()] = id;
        }
    }
}

function mergeChannels(channels: { [key: string]: IChannel }, newChannels: IChannel[]): void {
    for (const channel of newChannels) {
        channels[channel.channel] = { ...channels[channel.channel], ...channel };
    }
}

const entitiesSlice = createSlice({
    name: 'entities',
    initialState,
    reducers: {
        /** Remove everything that depends on the account, e.g. the own votes */
        clearPosts(state) {
            state.notifications = [];
            state.posts = {};
            state.stickies = [];
        },
        markNotificationsRead(state, action: PayloadAction<{ postId: string }>) {
            for (const notification of state.notifications) {
                if (notification.post_id === action.payload.postId) {
                    notification.read = true;
                }
            }
        },
        receiveNotifications(state, action: PayloadAction<INotification[]>) {
            state.notifications = action.payload;
        },
        receivePost(state, action: PayloadAction<IReceivedPost>) {
            const { append, nextReply, ojFilter, post } = action.payload;
            const oldPost = state.posts[post.post_id];
            const oldChildren = oldPost?.children;
            let children = [...new Set(post.children.map(child => child.post_id))];
            if (oldChildren && append) {
                children = [...oldChildren, ...children];
            } else if (oldChildren && children.length === 0) {
                // The post has children, which however aren't included in the new data
                children = oldChildren;
            }

            for (const child of post.children) {
                state.posts[child.post_id] = child;
            }
            state.posts[post.post_id] = {
                ...oldPost,
                ...post,
                // Without a next reply all replies are loaded
                child_count: nextReply ? post.child_count : children.length,
                children,
                next_reply: nextReply,
                oj_filtered: ojFilter,
            };
        },
        receivePosts: {
            prepare: (posts: Omit<IReceivedPosts, 'receivedAt'>) => ({
                payload: { ...posts, receivedAt: Date.now() },
            }),
            reducer(state, action: PayloadAction<IReceivedPosts>) {
                const { posts, section, stickies } = action.payload;
                // The server may leave out some of the sort types
                for (const post of Object.values(posts).flatMap(p => p ?? [])) {
                    if (post.children?.length > 0) {
                        console.warn('Received a post with unexpected children: ', post.post_id);
                    }
                    const oldPost = state.posts[post.post_id];
                    state.posts[post.post_id] = {
                        ...oldPost,
                        ...post,
                        children: oldPost ? oldPost.children : [],
                    };
                    for (const [id, name] of Object.entries(post.channels ?? {})) {
                        state.channelIds[name.toLowerCase()] = id;
                    }
                }
                if (section.startsWith('channel:')) {
                    mergeChannels(state.channels, [
                        { channel: section.substring(8), unread: false },
                    ]);
                }
                if (stickies) {
                    state.stickies = stickies;
                }
            },
        },
        removeSticky(state, action: PayloadAction<{ stickyId: string }>) {
            state.stickies = state.stickies.filter(
                sticky => sticky.stickypost_id !== action.payload.stickyId,
            );
        },
        setChannelsMeta(state, action: PayloadAction<IChannel[]>) {
            mergeChannels(state.channels, action.payload);
        },
        updatePin(
            state,
            action: PayloadAction<{ postId: string; pinned: boolean; pinCount: number }>,
        ) {
            const post = state.posts[action.payload.postId];
            if (post) {
                post.pinned = action.payload.pinned;
                post.pin_count = action.payload.pinCount;
            }
        },
        updatePollVote(
            state,
            action: PayloadAction<{ postId: string; option: number; votes: number[] }>,
        ) {
            const post = state.posts[action.payload.postId];
            if (post) {
                post.poll_vote = action.payload.option;
                post.poll_votes = action.payload.votes;
            }
        },
        updateVote(
            state,
            action: PayloadAction<{ postId: string; voted: VoteType; voteCount: number }>,
        ) {
            const post = state.posts[action.payload.postId];
            if (post) {
                post.voted = action.payload.voted;
                post.vote_count = action.payload.voteCount;
            }
        },
    },
    extraReducers: builder => {
        builder
            .addCase(setSearchSuggestions, (state, action) => {
                addChannelIds(state.channelIds, action.payload.channels);
            })
            .addMatcher(
                isAnyOf(
                    setCountryChannels,
                    setFollowedChannels,
                    setLocalChannels,
                    setRecommendedChannels,
                ),
                (state, action) => {
                    addChannelIds(state.channelIds, action.payload);
                    mergeChannels(state.channels, action.payload);
                },
            );
    },
});

export const {
    clearPosts,
    markNotificationsRead,
    receiveNotifications,
    receivePost,
    receivePosts,
    removeSticky,
    setChannelsMeta,
    updatePin,
    updatePollVote,
    updateVote,
} = entitiesSlice.actions;

export const entities = entitiesSlice.reducer;
