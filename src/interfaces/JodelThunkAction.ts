import type { ThunkAction, ThunkDispatch, UnknownAction } from '@reduxjs/toolkit';

import type { JodelApi } from '../app/api';
import type { IJodelAppStore } from '../redux/reducers';

interface IExtraArgument {
    api: JodelApi;
}

export type JodelThunkAction<R = void> = ThunkAction<
    R,
    IJodelAppStore,
    IExtraArgument,
    UnknownAction
>;
export type JodelThunkDispatch = ThunkDispatch<IJodelAppStore, IExtraArgument, UnknownAction>;
