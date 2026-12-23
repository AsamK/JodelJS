import type { Draft, PayloadAction } from '@reduxjs/toolkit';
import { createSlice } from '@reduxjs/toolkit';

import type { PostListSortType } from '../../enums/PostListSortType';
import type { Section } from '../../enums/Section';

import { clearPosts, receivePosts } from './entities';

export interface IPostSection {
    readonly isFetching: boolean;
    readonly didInvalidate: boolean;
    readonly lastUpdated: number | null;
    readonly postsBySortType: { readonly [sortType in PostListSortType]?: readonly string[] };
    readonly cursorBySortType: { readonly [sortType in PostListSortType]?: string };
}

export type IPostsBySectionStore = {
    readonly [section in Section]?: IPostSection;
};

const initialState: IPostsBySectionStore = {};

function getOrCreateSection(
    state: Draft<IPostsBySectionStore>,
    section: Section,
): Draft<IPostSection> {
    return (state[section] ??= {
        cursorBySortType: {},
        didInvalidate: false,
        isFetching: false,
        lastUpdated: null,
        postsBySortType: {},
    });
}

const postsBySectionSlice = createSlice({
    name: 'postsBySection',
    initialState,
    reducers: {
        invalidatePosts(state, action: PayloadAction<{ section: Section }>) {
            getOrCreateSection(state, action.payload.section).didInvalidate = true;
        },
        setIsFetching(state, action: PayloadAction<{ section: Section; isFetching: boolean }>) {
            const { isFetching, section } = action.payload;
            getOrCreateSection(state, section).isFetching = isFetching;
        },
    },
    extraReducers: builder => {
        builder.addCase(clearPosts, state => {
            for (const section of Object.values(state)) {
                if (section) {
                    // Requests that are already waiting for the new token still load the posts
                    section.cursorBySortType = {};
                    section.didInvalidate = true;
                    section.lastUpdated = null;
                    section.postsBySortType = {};
                }
            }
        });
        builder.addCase(receivePosts, (state, action) => {
            const { append, cursors, posts, receivedAt } = action.payload;
            const section = getOrCreateSection(state, action.payload.section);
            section.isFetching = false;
            if (!append) {
                section.didInvalidate = false;
                section.lastUpdated = receivedAt;
            }
            for (const sortType of Object.keys(posts) as PostListSortType[]) {
                const newIds = posts[sortType]?.map(post => post.post_id);
                if (!newIds) {
                    continue;
                }
                const oldIds = append ? (section.postsBySortType[sortType] ?? []) : [];
                section.postsBySortType[sortType] = [...new Set([...oldIds, ...newIds])];
                section.cursorBySortType[sortType] = cursors?.[sortType];
            }
        });
    },
});

export const { invalidatePosts, setIsFetching } = postsBySectionSlice.actions;

export const postsBySection = postsBySectionSlice.reducer;
