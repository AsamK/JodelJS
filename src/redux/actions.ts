import { PostListSortType } from '../enums/PostListSortType';
import type { Section } from '../enums/Section';
import type { IToken } from '../interfaces/IToken';
import type { JodelThunkAction } from '../interfaces/JodelThunkAction';
import { randomValueHex } from '../utils/bytes.utils';

import {
    fetchPostsIfNeeded,
    getConfig,
    getFollowedChannels,
    getKarma,
    getNotifications,
    getRecommendedChannels,
    getSearchSuggestions,
    setDeviceUid,
    setLocation,
    setNotificationPostRead,
    updatePost,
} from './actions/api';
import { locationSelector } from './selectors/app';
import { storeToken } from './slices/account';
import { invalidatePosts } from './slices/postsBySection';
import {
    setChannelListVisible,
    setPostListSortType,
    setPostSection,
    setSearchVisible,
    setSelectedPost,
} from './slices/viewState';

export * from './actions/api';

export function switchPostSection(section: Section): JodelThunkAction {
    return (dispatch, getState) => {
        if (getState().viewState.postSection !== section) {
            dispatch(setPostListSortType(PostListSortType.RECENT));
        }
        dispatch(setPostSection(section));
        dispatch(setSelectedPost(null));
        dispatch(invalidatePosts({ section }));
        dispatch(fetchPostsIfNeeded(section));
    };
}

export function updatePosts(): JodelThunkAction {
    return (dispatch, getState) => {
        const section = getState().viewState.postSection;
        dispatch(invalidatePosts({ section }));
        dispatch(fetchPostsIfNeeded(section));
    };
}

export function selectPost(postId: string): JodelThunkAction {
    return dispatch => {
        dispatch(setSelectedPost(postId));
        dispatch(updatePost(postId, true));
    };
}

export function selectPostFromNotification(postId: string): JodelThunkAction {
    return dispatch => {
        dispatch(setNotificationPostRead(postId));
        dispatch(selectPost(postId));
    };
}

export function updateLocation(): JodelThunkAction {
    return (dispatch, getState) => {
        if (getState().settings.useBrowserLocation && 'geolocation' in navigator) {
            /* geolocation is available */
            navigator.geolocation.getCurrentPosition(
                position => {
                    const state = getState();
                    const loc = locationSelector(state);
                    const latitude = Math.round(position.coords.latitude * 100) / 100;
                    const longitude = Math.round(position.coords.longitude * 100) / 100;
                    if (!loc || loc.latitude !== latitude || loc.longitude !== longitude) {
                        dispatch(setLocation(latitude, longitude));
                        if (state.account.token && state.account.token.access !== undefined) {
                            dispatch(updatePosts());
                        }
                    }
                },
                err => {
                    // TODO do something useful
                    switch (err.code) {
                        case err.PERMISSION_DENIED:
                            break;
                        case err.POSITION_UNAVAILABLE:
                            break;
                        case err.TIMEOUT:
                            break;
                    }
                },
            );
        }
    };
}

export function setToken(token: IToken): JodelThunkAction {
    return dispatch => {
        // TODO clear cached posts
        dispatch(storeToken(token));
        dispatch(getConfig());
        dispatch(getFollowedChannels());
        dispatch(updatePosts());
        dispatch(getNotifications());
        dispatch(getKarma());
    };
}

export function createNewAccount(firebaseUid?: string, firebaseJWT?: string): JodelThunkAction {
    return dispatch => {
        const deviceUid = randomValueHex(32);
        dispatch(setDeviceUid(deviceUid, firebaseUid, firebaseJWT));
    };
}

export function openChannelList(): JodelThunkAction {
    return dispatch => {
        dispatch(getRecommendedChannels());
        dispatch(getFollowedChannels());
        dispatch(setChannelListVisible(true));
    };
}

export function openSearch(): JodelThunkAction {
    return dispatch => {
        dispatch(getSearchSuggestions());
        dispatch(setSearchVisible(true));
    };
}
