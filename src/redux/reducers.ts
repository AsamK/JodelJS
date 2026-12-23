import { combineReducers } from '@reduxjs/toolkit';

import { account } from './slices/account';
import { entities } from './slices/entities';
import { postsBySection } from './slices/postsBySection';
import { settings } from './slices/settings';
import { toasts } from './slices/toasts';
import { viewState } from './slices/viewState';

export const rootReducer = combineReducers({
    account,
    entities,
    postsBySection,
    settings,
    toasts,
    viewState,
});

export type IJodelAppStore = ReturnType<typeof rootReducer>;
