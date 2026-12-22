import type { Reducer } from 'redux';
import { combineReducers as reduxCombineReducers } from 'redux';

import type { IJodelAction } from '../interfaces/IJodelAction';

/**
 * Typed wrapper, because redux can't infer the preloaded state of reducers
 * that only accept a specific action type.
 */
export function combineReducers<S>(reducers: {
    [K in keyof S]: Reducer<S[K], IJodelAction>;
}): Reducer<S, IJodelAction> {
    return reduxCombineReducers(reducers) as unknown as Reducer<S, IJodelAction>;
}
