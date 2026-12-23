import type { Color } from '../enums/Color';
import type { PostOwn } from '../enums/PostOwn';
import type { VoteType } from '../enums/VoteType';

import type { IApiPostReplyPost } from './IApiPostDetailsPost';
import type { IApiLocation } from './IPost';

export interface IApiPostListPost {
    badge?: string;
    channel?: string;
    /** Map from channel id to lower case channel name */
    channels?: { [channelId: string]: string };
    child_count: number;
    children: IApiPostReplyPost[];
    color: Color;
    created_at: string;
    distance: number;
    from_home?: boolean;
    got_thanks: boolean;
    image_url?: string;
    location: IApiLocation;
    message: string;
    pin_count: number;
    pinned?: boolean;
    post_id: string;
    post_own: PostOwn;
    replier: number;
    news_url?: string;
    news_cta?: string;
    share_count: number;
    thumbnail_url?: string;
    updated_at: string;
    vote_count: number;
    voted?: VoteType;
}
