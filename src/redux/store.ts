import { configureStore } from '@reduxjs/toolkit';

import { JodelApi } from '../app/api';

import type { IJodelAppStore } from './reducers';
import { rootReducer } from './reducers';

export function createStore(preloadedState: Partial<IJodelAppStore>) {
    // The api reads the token from the store and the thunks in the store use the api
    const api: JodelApi = new JodelApi({
        getState: () => store.getState(),
        subscribe: listener => store.subscribe(listener),
    });
    const store = configureStore({
        // The state contains the token of the account
        devTools: import.meta.env.DEV,
        middleware: getDefaultMiddleware =>
            getDefaultMiddleware({ thunk: { extraArgument: { api } } }),
        preloadedState,
        reducer: rootReducer,
    });
    return store;
}

export type JodelStore = ReturnType<typeof createStore>;
