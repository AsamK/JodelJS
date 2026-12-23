import type { PayloadAction } from '@reduxjs/toolkit';
import { createSlice } from '@reduxjs/toolkit';

import type { ILocation } from '../../interfaces/ILocation';

import { receivePosts } from './entities';

export const SETTINGS_VERSION = 1;

export interface ISettingsStore {
    readonly location: ILocation | null;
    readonly useBrowserLocation: boolean;
    readonly useHomeLocation: boolean;
    readonly channelsLastRead: { readonly [key: string]: number };
}

const initialState: ISettingsStore = {
    channelsLastRead: {},
    location: null,
    useBrowserLocation: true,
    useHomeLocation: false,
};

export function migrateSettings(
    storedState: Partial<ISettingsStore>,
    _oldVersion: number,
): ISettingsStore {
    const state = { ...initialState, ...storedState };
    const isLocationValid = state.location?.latitude && state.location.longitude;
    return isLocationValid ? state : { ...state, location: null };
}

const settingsSlice = createSlice({
    name: 'settings',
    initialState,
    reducers: {
        setUseBrowserLocation(state, action: PayloadAction<boolean>) {
            state.useBrowserLocation = action.payload;
        },
        setUseHomeLocation(state, action: PayloadAction<boolean>) {
            state.useHomeLocation = action.payload;
        },
        /** Only stores the location, use setLocation() to also send it to the server */
        storeLocation: {
            prepare: (
                latitude: number,
                longitude: number,
                city: string = '',
                country: string = 'DE',
            ) => ({
                payload: { city, country, latitude, longitude },
            }),
            reducer(state, action: PayloadAction<ILocation>) {
                state.location = action.payload;
            },
        },
    },
    extraReducers: builder => {
        builder.addCase(receivePosts, (state, action) => {
            const { append, receivedAt, section } = action.payload;
            if (!append && section.startsWith('channel:')) {
                state.channelsLastRead[section.substring(8)] = receivedAt;
            }
        });
    },
});

export const { setUseBrowserLocation, setUseHomeLocation, storeLocation } = settingsSlice.actions;

export const settings = settingsSlice.reducer;
