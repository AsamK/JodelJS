import type { Draft, PayloadAction } from '@reduxjs/toolkit';
import { createSlice } from '@reduxjs/toolkit';

import { PostListSortType } from '../../enums/PostListSortType';
import type { Section } from '../../enums/Section';
import { SectionEnum } from '../../enums/Section';

export interface IVisible {
    readonly visible: boolean;
}

/** Is also stored in the browser history */
export interface IViewStateStore {
    readonly selectedPostId: string | null;
    readonly selectedPicturePostId: string | null;
    readonly shareLink: string | null;
    readonly postSection: Section;
    readonly postListSortType: PostListSortType;
    readonly addPost: IVisible;
    readonly settings: IVisible;
    readonly channelList: IVisible;
    readonly notifications: IVisible;
    readonly search: IVisible;
}

const initialState: IViewStateStore = {
    addPost: { visible: false },
    channelList: { visible: false },
    notifications: { visible: false },
    postListSortType: PostListSortType.RECENT,
    postSection: SectionEnum.LOCATION,
    search: { visible: false },
    selectedPicturePostId: null,
    selectedPostId: null,
    settings: { visible: false },
    shareLink: null,
};

const PAGES = ['channelList', 'notifications', 'search', 'settings'] as const;
type Page = (typeof PAGES)[number];

/** Only one of the pages can be visible at a time */
function showPage(state: Draft<IViewStateStore>, visiblePage: Page | null): void {
    for (const page of PAGES) {
        state[page].visible = page === visiblePage;
    }
}

function setPageVisible(state: Draft<IViewStateStore>, page: Page, visible: boolean): void {
    if (visible) {
        showPage(state, page);
    } else {
        state[page].visible = false;
    }
}

const viewStateSlice = createSlice({
    name: 'viewState',
    initialState,
    reducers: {
        replaceViewState: (state, action: PayloadAction<IViewStateStore>) => ({
            ...state,
            ...action.payload,
        }),
        setAddPostVisible(state, action: PayloadAction<boolean>) {
            state.addPost.visible = action.payload;
        },
        setChannelListVisible(state, action: PayloadAction<boolean>) {
            setPageVisible(state, 'channelList', action.payload);
        },
        setNotificationsVisible(state, action: PayloadAction<boolean>) {
            setPageVisible(state, 'notifications', action.payload);
        },
        setPostListSortType(state, action: PayloadAction<PostListSortType>) {
            state.postListSortType = action.payload;
        },
        setPostSection(state, action: PayloadAction<Section>) {
            state.postSection = action.payload;
            showPage(state, null);
        },
        setSearchVisible(state, action: PayloadAction<boolean>) {
            setPageVisible(state, 'search', action.payload);
        },
        setSelectedPicture(state, action: PayloadAction<string>) {
            state.selectedPicturePostId = action.payload;
        },
        setSelectedPost(state, action: PayloadAction<string | null>) {
            state.selectedPostId = action.payload;
            if (action.payload) {
                showPage(state, null);
            }
        },
        setSettingsVisible(state, action: PayloadAction<boolean>) {
            setPageVisible(state, 'settings', action.payload);
        },
        setShareLink(state, action: PayloadAction<string>) {
            state.shareLink = action.payload;
        },
    },
});

export const {
    replaceViewState,
    setAddPostVisible,
    setChannelListVisible,
    setNotificationsVisible,
    setPostListSortType,
    setPostSection,
    setSearchVisible,
    setSelectedPicture,
    setSelectedPost,
    setSettingsVisible,
    setShareLink,
} = viewStateSlice.actions;

export const viewState = viewStateSlice.reducer;
