import type { StickyType } from '../enums/StickyType';

export interface IApiStickyButton {
    title: string;
}

export interface IApiSticky {
    message: string;
    type: StickyType;
    stickypost_id: string;
    linked_post_color?: string | null;
    location_name: string;
    buttons?: IApiStickyButton[];
    link?: string;
}

export interface IApiStickyPosts {
    stickyposts: IApiSticky[];
}
