import type { IApiPostListPost } from './IApiPostListPost';

export interface IApiFeed {
    posts: IApiPostListPost[];
    cursor?: string | null;
}
