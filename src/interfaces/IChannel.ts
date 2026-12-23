export interface IChannel {
    id?: string;
    channel: string;
    image_url?: string | null;
    followers?: number;
    country_followers?: number;
    unread?: boolean;
    sponsored?: boolean;
}
