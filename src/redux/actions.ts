import { PostListSortType } from '../enums/PostListSortType';
import type { Section } from '../enums/Section';
import { ToastType } from '../enums/ToastType';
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
import { clearPosts } from './slices/entities';
import { invalidatePosts } from './slices/postsBySection';
import { showToast } from './slices/toasts';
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

const LOCATION_TIMEOUT = 30000;

function showLocationError(isDenied: boolean): JodelThunkAction {
    return dispatch => {
        dispatch(
            showToast(
                isDenied
                    ? {
                          defaultMessage:
                              'No access to your location. Allow it in the browser or select the location manually.',
                          id: 'error.location_denied',
                      }
                    : {
                          defaultMessage:
                              'Your location could not be determined. Try again later or select the location manually.',
                          id: 'error.location_unavailable',
                      },
                ToastType.WARNING,
            ),
        );
    };
}

export function updateLocation(): JodelThunkAction {
    return (dispatch, getState) => {
        if (!getState().settings.useBrowserLocation) {
            return;
        }
        if (!('geolocation' in navigator)) {
            dispatch(showLocationError(false));
            return;
        }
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
                console.warn('Failed to get the location', err.message);
                dispatch(showLocationError(err.code === err.PERMISSION_DENIED));
            },
            { timeout: LOCATION_TIMEOUT },
        );
    };
}

export function setToken(token: IToken): JodelThunkAction {
    return (dispatch, getState) => {
        // A refreshed token still belongs to the same account
        if (getState().account.token?.distinctId !== token.distinctId) {
            dispatch(clearPosts());
        }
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
