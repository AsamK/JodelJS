import type { PayloadAction } from '@reduxjs/toolkit';
import { createSlice } from '@reduxjs/toolkit';

import type { UserType } from '../../enums/UserType';
import type { IApiConfig } from '../../interfaces/IApiConfig';
import type { IChannel } from '../../interfaces/IChannel';
import type { IToken } from '../../interfaces/IToken';

export const ACCOUNT_VERSION = 4;

export interface IFollowedChannel {
    readonly id: string;
    readonly name: string;
}

export interface IAccountStore {
    readonly karma: number;
    readonly deviceUid: string | null;
    /** Set for accounts that were registered with an email address */
    readonly firebaseUid: string | null;
    readonly token: IToken | null;
    readonly refreshingToken: boolean;
    /** Whether the last refresh failed, but may work later, e.g. because the device was offline */
    readonly retryTokenRefresh: boolean;
    readonly config: IApiConfig | null;
    readonly permissionDenied: boolean;
    readonly followedChannels: readonly IFollowedChannel[];
    readonly recommendedChannels: readonly string[];
    readonly localChannels: readonly string[];
    readonly countryChannels: readonly string[];
    readonly suggestedChannels: readonly string[];
    readonly suggestedHashtags: readonly string[];
}

const initialState: IAccountStore = {
    config: null,
    countryChannels: [],
    deviceUid: null,
    firebaseUid: null,
    followedChannels: [],
    karma: 0,
    localChannels: [],
    permissionDenied: false,
    recommendedChannels: [],
    refreshingToken: false,
    retryTokenRefresh: false,
    suggestedChannels: [],
    suggestedHashtags: [],
    token: null,
};

export function migrateAccount(
    storedState: Partial<IAccountStore>,
    oldVersion: number,
): IAccountStore {
    const newState: { -readonly [K in keyof IAccountStore]?: IAccountStore[K] } = {};
    if (oldVersion < 2) {
        newState.recommendedChannels = [];
    }
    if (oldVersion < 3) {
        newState.localChannels = [];
    }
    if (oldVersion < 4) {
        newState.firebaseUid = null;
        newState.followedChannels = [];
        newState.suggestedChannels = [];
    }
    newState.refreshingToken = false;
    newState.retryTokenRefresh = false;
    return { ...initialState, ...storedState, ...newState };
}

const channelNames = (channels: IChannel[]) => channels.map(c => c.channel);

const accountSlice = createSlice({
    name: 'account',
    initialState,
    reducers: {
        /** The server didn't accept the token of the account */
        denyPermission(state) {
            if (state.deviceUid) {
                state.permissionDenied = true;
            }
        },
        /** Without a new token the requests continue to use the old one */
        endTokenRefresh(state, action: PayloadAction<{ retry: boolean }>) {
            state.refreshingToken = false;
            state.retryTokenRefresh = action.payload.retry;
        },
        setConfig(state, action: PayloadAction<IApiConfig>) {
            state.config = action.payload;
        },
        setCountryChannels(state, action: PayloadAction<IChannel[]>) {
            state.countryChannels = channelNames(action.payload);
        },
        setFollowedChannels(state, action: PayloadAction<IChannel[]>) {
            state.followedChannels = action.payload.flatMap(c =>
                c.id ? [{ id: c.id, name: c.channel }] : [],
            );
        },
        setKarma(state, action: PayloadAction<number>) {
            state.karma = action.payload;
        },
        setLocalChannels(state, action: PayloadAction<IChannel[]>) {
            state.localChannels = channelNames(action.payload);
        },
        setRecommendedChannels(state, action: PayloadAction<IChannel[]>) {
            state.recommendedChannels = channelNames(action.payload);
        },
        setSearchSuggestions(
            state,
            action: PayloadAction<{ channels: IChannel[]; hashtags: string[] }>,
        ) {
            state.suggestedChannels = channelNames(action.payload.channels);
            state.suggestedHashtags = action.payload.hashtags;
        },
        setUserIds(
            state,
            action: PayloadAction<{ deviceUid: string; firebaseUid: string | null }>,
        ) {
            state.deviceUid = action.payload.deviceUid;
            state.firebaseUid = action.payload.firebaseUid;
        },
        setUserType(state, action: PayloadAction<UserType>) {
            if (state.config) {
                state.config.can_change_type = false;
                state.config.user_type = action.payload;
            }
        },
        startTokenRefresh(state) {
            state.refreshingToken = true;
        },
        storeToken(state, action: PayloadAction<IToken>) {
            state.token = action.payload;
            state.refreshingToken = false;
            state.retryTokenRefresh = false;
            state.permissionDenied = false;
        },
    },
});

export const {
    denyPermission,
    endTokenRefresh,
    setConfig,
    setCountryChannels,
    setFollowedChannels,
    setKarma,
    setLocalChannels,
    setRecommendedChannels,
    setSearchSuggestions,
    setUserIds,
    setUserType,
    startTokenRefresh,
    storeToken,
} = accountSlice.actions;

export const account = accountSlice.reducer;
