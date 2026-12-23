export interface IApiChannel {
    _id: string;
    channel: string;
    image_url?: string | null;
    followers?: number;
    country_followers?: number;
    unread?: boolean;
}

export interface IApiRecommendedChannels {
    recommended: IApiChannel[];
    local?: IApiChannel[];
    country?: IApiChannel[];
}
