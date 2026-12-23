import type { PayloadAction } from '@reduxjs/toolkit';
import { createSlice } from '@reduxjs/toolkit';

import type { ToastType } from '../../enums/ToastType';
import type { IToast, IToastMessage } from '../../interfaces/IToast';

let nextToastId = 0;

const initialState: readonly IToast[] = [];

const toastsSlice = createSlice({
    name: 'toasts',
    initialState,
    reducers: {
        hideToast: (state, action: PayloadAction<number>) =>
            state.filter(toast => toast.id !== action.payload),
        showToast: {
            prepare: (message: IToastMessage, type: ToastType) => ({
                payload: { id: nextToastId++, message, type },
            }),
            reducer(state, action: PayloadAction<IToast>) {
                state.push(action.payload);
            },
        },
    },
});

export const { hideToast, showToast } = toastsSlice.actions;

export const toasts = toastsSlice.reducer;
