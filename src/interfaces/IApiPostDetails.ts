import type { IApiPostDetailsPost, IApiPostReplyPost } from './IApiPostDetailsPost';

export interface IApiPostDetails {
    details: IApiPostDetailsPost;
    replies: IApiPostReplyPost[];
    next?: string | null;
}
