import type { Color } from '../enums/Color';
import type { PostOwn } from '../enums/PostOwn';
import type { VoteType } from '../enums/VoteType';

export interface IApiLocation {
    name: string;
}

export interface IPost {
    badge?: string;
    channel?: string;
    /** Map from channel id to lower case channel name */
    channels?: { [channelId: string]: string };
    child_count?: number;
    children?: string[];
    color: Color;
    collapse?: boolean;
    created_at: string;
    distance: number;
    from_home?: boolean;
    got_thanks?: boolean;
    image_url?: string;
    location: IApiLocation;
    message: string;
    next_reply?: string | null;
    notifications_enabled?: boolean;
    oj_filtered?: boolean;
    parent_id?: string;
    pin_count?: number;
    pinned?: boolean;
    post_id: string;
    post_own: PostOwn;
    promoted?: boolean;
    replier?: number;
    reply_timestamp?: string;
    news_url?: string;
    news_cta?: string;
    share_count?: number;
    thumbnail_url?: string;
    updated_at: string;
    video_url?: string;
    vote_count: number;
    voted?: VoteType;
    poll_options?: string[];
    poll_votes?: number[];
    poll_vote?: number;
}
