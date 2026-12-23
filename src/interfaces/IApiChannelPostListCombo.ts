import type { IApiPostListCombo } from './IApiPostListCombo';

export interface IApiChannelPostListCombo extends IApiPostListCombo {
    followers_count: number;
    sponsored: boolean;
}
