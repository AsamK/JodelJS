import type { Store } from '@reduxjs/toolkit';

import type { ApiAction } from '../enums/ApiAction';
import type { Color } from '../enums/Color';
import { PostListSortType } from '../enums/PostListSortType';
import type { UserType } from '../enums/UserType';
import type { IApiChannelPostListCombo } from '../interfaces/IApiChannelPostListCombo';
import type { IApiConfig } from '../interfaces/IApiConfig';
import type { IApiFeed } from '../interfaces/IApiFeed';
import type { IApiFollowedChannels } from '../interfaces/IApiFollowedChannels';
import type { IApiAndroidAccount, IApiGcmAccount } from '../interfaces/IApiGcmAccount';
import type { IApiGcmVerification } from '../interfaces/IApiGcmVerification';
import type { IApiHashtagPostListCombo } from '../interfaces/IApiHashtagPostListCombo';
import type { IApiKarma } from '../interfaces/IApiKarma';
import type { IApiNotificationAvailable } from '../interfaces/IApiNotificationAvailable';
import type { IApiNotifications } from '../interfaces/IApiNotifications';
import type { IApiPin } from '../interfaces/IApiPin';
import type { IApiPollVotes } from '../interfaces/IApiPollVotes';
import type { IApiPostAdded } from '../interfaces/IApiPostAdded';
import type { IApiPostDetails } from '../interfaces/IApiPostDetails';
import type { IApiPostListCombo } from '../interfaces/IApiPostListCombo';
import type { IApiPostListSingle } from '../interfaces/IApiPostListSingle';
import type { IApiChannel, IApiRecommendedChannels } from '../interfaces/IApiRecommendedChannels';
import type { IApiRefreshToken } from '../interfaces/IApiRefreshToken';
import type { IApiRegister, RegistrationType } from '../interfaces/IApiRegister';
import type { IApiSearchPosts } from '../interfaces/IApiSearchPosts';
import type { IApiSearchSuggestions } from '../interfaces/IApiSearchSuggestions';
import type { IApiShare } from '../interfaces/IApiShare';
import type { IApiStickyPosts } from '../interfaces/IApiSticky';
import type { IApiVote } from '../interfaces/IApiVote';
import type { IGeoCoordinates } from '../interfaces/ILocation';
import type { IJodelAppStore } from '../redux/reducers';
import {
    accessTokenSelector,
    isRefreshingTokenSelector,
    locationSelector,
} from '../redux/selectors/app';
import { toHex } from '../utils/bytes.utils';
import { toFormUrlencoded } from '../utils/utils';

import Settings from './settings';

const API_PATH_V2 = '/v2';
const API_PATH_V3 = '/v3';

/**
 * The server identifies channels by id. The channel feeds also accept the name, for when the id isn't known (yet).
 */
export interface IChannelRef {
    id?: string;
    name: string;
}

function toChannelQuery(channel: IChannelRef): { channel?: string; channel_id?: string } {
    return channel.id ? { channel_id: channel.id } : { channel: channel.name };
}

/**
 * Parse the response of requests, for which the server isn't guaranteed to send a body
 */
async function parseOptionalJson<T>(res: Response): Promise<T | undefined> {
    try {
        return (await res.json()) as T;
    } catch (e) {
        return undefined;
    }
}

type HttpMethods = 'GET' | 'HEAD' | 'POST' | 'DELETE' | 'PUT';

/** The error response is either json with an error property or plain text */
async function getErrorDescription(res: Response): Promise<string | undefined> {
    // The body can only be read once
    const body = await res.text().catch(() => '');
    try {
        return (JSON.parse(body) as { error?: string } | null)?.error;
    } catch (e) {
        return body || undefined;
    }
}

export class JodelApi {
    private nextAccessToken: Promise<string> | undefined;

    public constructor(private store: Pick<Store<IJodelAppStore>, 'getState' | 'subscribe'>) {}

    /**
     * Create a new android gcm account
     */
    public async getGcmAndroidAccount(): Promise<IApiGcmAccount> {
        const headers = new Headers([['Accept', 'application/json']]);
        const res = await fetch(Settings.GCM_ACCOUNT_HELPER_URL, {
            headers,
            method: 'GET',
            mode: 'cors',
        });
        const body = (await res.json()) as IApiGcmAccount | { error: IApiGcmAccount };
        if ('error' in body) {
            return body.error;
        }
        return body;
    }

    /**
     * Receive the gcm push verification sent by the jodel server via GCM
     */
    public async receiveGcmPushVerification(
        androidAccount: IApiAndroidAccount,
    ): Promise<IApiGcmVerification> {
        const headers = new Headers([
            ['Accept', 'application/json'],
            ['Content-Type', 'application/json'],
        ]);
        const res = await fetch(Settings.GCM_RECEIVE_HELPER_URL, {
            body: JSON.stringify(androidAccount),
            headers,
            method: 'POST',
            mode: 'cors',
        });
        return (await res.json()) as IApiGcmVerification;
    }

    // public apiGetPosts(callback) {
    //     return this.jodelRequestWithAuth('GET', Settings.API_SERVER + API_PATH_V2 + '/posts/', {});
    // }

    /**
     * Get the posts around the current location, which is sent in the X-Location header
     */
    public async apiGetFeed(
        sortType: PostListSortType,
        cursor: string | undefined,
        languages: readonly string[],
    ): Promise<IApiFeed> {
        let sorting;
        switch (sortType) {
            case PostListSortType.RECENT:
                sorting = 'newest';
                break;
            case PostListSortType.DISCUSSED:
                sorting = 'most_commented';
                break;
            case PostListSortType.POPULAR:
                sorting = 'loudest';
                break;
            default:
                throw new Error('Unknown sort type');
        }
        const res = await this.jodelRequestWithAuth(
            'GET',
            Settings.API_SERVER + API_PATH_V3 + '/feed/location',
            { cursor, distance: 'dynamic', sorting },
            undefined,
            languages.length > 0 ? { 'X-Languages': languages.join(',') } : undefined,
        );
        return (await res.json()) as IApiFeed;
    }

    public async apiGetStickyPosts(): Promise<IApiStickyPosts> {
        const res = await this.jodelRequestWithAuth(
            'GET',
            Settings.API_SERVER + API_PATH_V3 + '/stickyposts',
            {},
        );
        return (await res.json()) as IApiStickyPosts;
    }

    public async apiGetPostsMineCombo(): Promise<IApiPostListCombo> {
        const res = await this.jodelRequestWithAuth(
            'GET',
            Settings.API_SERVER + API_PATH_V2 + '/posts/mine/combo',
            {},
        );
        return (await res.json()) as IApiPostListCombo;
    }

    public async apiGetPostsMine(
        sortType: PostListSortType,
        skip?: number,
        limit?: number,
    ): Promise<IApiPostListSingle> {
        let type;
        switch (sortType) {
            case PostListSortType.RECENT:
                type = '';
                break;
            case PostListSortType.DISCUSSED:
                type = 'discussed';
                break;
            case PostListSortType.POPULAR:
                type = 'popular';
                break;
            default:
                throw new Error('Unknown sort type');
        }
        const res = await this.jodelRequestWithAuth(
            'GET',
            Settings.API_SERVER + API_PATH_V2 + '/posts/mine/' + type,
            {
                limit,
                skip,
            },
        );
        return (await res.json()) as IApiPostListSingle;
    }

    public async apiGetPostsMineReplies(
        skip?: number,
        limit?: number,
    ): Promise<IApiPostListSingle> {
        const res = await this.jodelRequestWithAuth(
            'GET',
            Settings.API_SERVER + API_PATH_V2 + '/posts/mine/replies',
            {
                limit,
                skip,
            },
        );
        return (await res.json()) as IApiPostListSingle;
    }

    public async apiGetPostsMinePinned(skip?: number, limit?: number): Promise<IApiPostListSingle> {
        const res = await this.jodelRequestWithAuth(
            'GET',
            Settings.API_SERVER + API_PATH_V2 + '/posts/mine/pinned',
            {
                limit,
                skip,
            },
        );
        return (await res.json()) as IApiPostListSingle;
    }

    public async apiGetPostsMineVotes(skip?: number, limit?: number): Promise<IApiPostListSingle> {
        const res = await this.jodelRequestWithAuth(
            'GET',
            Settings.API_SERVER + API_PATH_V2 + '/posts/mine/votes',
            {
                limit,
                skip,
            },
        );
        return (await res.json()) as IApiPostListSingle;
    }

    public async apiGetPostsChannelCombo(
        channel: IChannelRef,
        home = false,
    ): Promise<IApiChannelPostListCombo> {
        const res = await this.jodelRequestWithAuth(
            'GET',
            Settings.API_SERVER + API_PATH_V3 + '/posts/channel/combo',
            { ...toChannelQuery(channel), home },
        );
        return (await res.json()) as IApiChannelPostListCombo;
    }

    public async apiGetPostsChannel(
        sortType: PostListSortType,
        afterPostId: string | undefined,
        channel: IChannelRef,
        home = false,
    ): Promise<IApiPostListSingle> {
        let type;
        switch (sortType) {
            case PostListSortType.RECENT:
                type = '';
                break;
            case PostListSortType.DISCUSSED:
                type = 'discussed';
                break;
            case PostListSortType.POPULAR:
                type = 'popular';
                break;
            default:
                throw new Error('Unknown sort type');
        }
        const query = {
            after: afterPostId,
            ...toChannelQuery(channel),
            home,
        };
        const res = await this.jodelRequestWithAuth(
            'GET',
            Settings.API_SERVER + API_PATH_V3 + '/posts/channel/' + type,
            query,
        );
        return (await res.json()) as IApiPostListSingle;
    }

    public async apiGetPostsHashtagCombo(
        hashtag: string,
        home = false,
    ): Promise<IApiHashtagPostListCombo> {
        const res = await this.jodelRequestWithAuth(
            'GET',
            Settings.API_SERVER + API_PATH_V3 + '/posts/hashtag/combo',
            { hashtag, home },
            {},
        );
        return (await res.json()) as IApiHashtagPostListCombo;
    }

    public async apiGetPostsHashtag(
        sortType: PostListSortType,
        afterPostId: string | undefined,
        hashtag: string,
        home = false,
    ): Promise<IApiPostListSingle> {
        let type;
        switch (sortType) {
            case PostListSortType.RECENT:
                type = '';
                break;
            case PostListSortType.DISCUSSED:
                type = 'discussed';
                break;
            case PostListSortType.POPULAR:
                type = 'popular';
                break;
            default:
                throw new Error('Unknown sort type');
        }
        const query = {
            after: afterPostId,
            hashtag,
            home,
        };
        const res = await this.jodelRequestWithAuth(
            'GET',
            Settings.API_SERVER + API_PATH_V3 + '/posts/hashtag/' + type,
            query,
        );
        return (await res.json()) as IApiPostListSingle;
    }

    // public apiGetPost(postId: string) {
    //     return this.jodelRequestWithAuth('GET', Settings.API_SERVER + API_PATH_V2 + '/posts/' + postId, {});
    // }

    public async apiGetPostDetails(
        postId: string,
        details = true,
        nextReply: string | undefined,
    ): Promise<IApiPostDetails> {
        const res = await this.jodelRequestWithAuth(
            'GET',
            Settings.API_SERVER + API_PATH_V3 + '/posts/' + postId + '/details',
            {
                details,
                reply: nextReply,
            },
        );
        return (await res.json()) as IApiPostDetails;
    }

    public async apiDeletePost(postId: string): Promise<void> {
        await this.jodelRequestWithAuth(
            'DELETE',
            Settings.API_SERVER + API_PATH_V2 + '/posts/' + postId,
            {},
            {},
        );
    }

    public async apiUpVote(postId: string): Promise<IApiVote | undefined> {
        const res = await this.jodelRequestWithAuth(
            'PUT',
            Settings.API_SERVER + API_PATH_V2 + '/posts/' + postId + '/upvote',
            {},
        );
        return parseOptionalJson<IApiVote>(res);
    }

    public async apiDownVote(postId: string): Promise<IApiVote | undefined> {
        const res = await this.jodelRequestWithAuth(
            'PUT',
            Settings.API_SERVER + API_PATH_V2 + '/posts/' + postId + '/downvote',
            {},
        );
        return parseOptionalJson<IApiVote>(res);
    }

    public async apiPollVote(postId: string, option: number): Promise<IApiPollVotes> {
        const res = await this.jodelRequestWithAuth(
            'PUT',
            Settings.API_SERVER + API_PATH_V3 + '/polls/' + postId + '/vote',
            { post_id: postId },
            { option },
        );
        return (await res.json()) as IApiPollVotes;
    }

    public async apiGiveThanks(postId: string): Promise<void> {
        await this.jodelRequestWithAuth(
            'POST',
            Settings.API_SERVER + API_PATH_V3 + '/posts/' + postId + '/giveThanks',
            {},
            {},
        );
    }

    public async apiPin(postId: string): Promise<IApiPin | undefined> {
        const res = await this.jodelRequestWithAuth(
            'PUT',
            Settings.API_SERVER + API_PATH_V2 + '/posts/' + postId + '/pin',
            {},
            {},
        );
        return parseOptionalJson<IApiPin>(res);
    }

    public async apiUnpin(postId: string): Promise<IApiPin | undefined> {
        const res = await this.jodelRequestWithAuth(
            'PUT',
            Settings.API_SERVER + API_PATH_V2 + '/posts/' + postId + '/unpin',
            {},
            {},
        );
        return parseOptionalJson<IApiPin>(res);
    }

    public async apiFollowChannels(channelIds: string[]): Promise<void> {
        await this.jodelRequestWithAuth(
            'PUT',
            Settings.API_SERVER + API_PATH_V3 + '/user/followChannels',
            {},
            { channel_ids: channelIds },
        );
    }

    public async apiUnfollowChannels(channelIds: string[]): Promise<void> {
        await this.jodelRequestWithAuth(
            'PUT',
            Settings.API_SERVER + API_PATH_V3 + '/user/unfollowChannels',
            {},
            { channel_ids: channelIds },
        );
    }

    public async apiGetRecommendedChannels(home = false): Promise<IApiRecommendedChannels> {
        const res = await this.jodelRequestWithAuth(
            'GET',
            Settings.API_SERVER + API_PATH_V3 + '/channels/recommended',
            { explorer: false, home },
        );
        return (await res.json()) as IApiRecommendedChannels;
    }

    /**
     * Get all followed channels
     *
     * @param lastRead Map from channel id to the timestamp, at which the channel was last read.
     *                 The server uses it to determine if a channel has unread posts.
     */
    public async apiGetFollowedChannels(lastRead: {
        [channelId: string]: number;
    }): Promise<IApiFollowedChannels> {
        const res = await this.jodelRequestWithAuth(
            'POST',
            Settings.API_SERVER + API_PATH_V3 + '/channels/followed',
            {},
            lastRead,
        );
        return (await res.json()) as IApiFollowedChannels;
    }

    /**
     * Find a channel by its name
     */
    public async apiSearchChannel(channel: string): Promise<IApiChannel | undefined> {
        const res = await this.jodelRequestWithAuth(
            'GET',
            Settings.API_SERVER + API_PATH_V3 + '/channels/search',
            { channel },
        );
        return parseOptionalJson<IApiChannel>(res);
    }

    public async apiGetSearchSuggestions(home = false): Promise<IApiSearchSuggestions> {
        const res = await this.jodelRequestWithAuth(
            'GET',
            Settings.API_SERVER + API_PATH_V3 + '/posts/search/suggestions',
            { channels: true, hashtags: true, home, text: false },
        );
        return (await res.json()) as IApiSearchSuggestions;
    }

    // TODO https://jodel-app.com/legal/eula-pop/en/
    public async apiAddPost(
        channelId: string | undefined,
        ancestorPostId: string | undefined,
        color: Color | undefined,
        locAccuracy: number,
        latitude: number,
        longitude: number,
        city: string,
        country: string,
        message: string,
        image: string | undefined,
        toHome = false,
    ): Promise<IApiPostAdded> {
        // image must be base64 encoded string
        const res = await this.jodelRequestWithAuth(
            'POST',
            Settings.API_SERVER + API_PATH_V3 + '/posts/',
            { explorer: false },
            {
                ancestor: ancestorPostId,
                channel_id: channelId,
                color,
                image,
                // has_drawing,
                // has_hashtag,
                location: {
                    city,
                    country,
                    loc_accuracy: locAccuracy,
                    loc_coordinates: { lat: latitude, lng: longitude },
                    name: city,
                },
                // mention
                message,
                to_home: toHome,
            },
        );
        return (await res.json()) as IApiPostAdded;
    }

    public async apiGetConfig(): Promise<IApiConfig> {
        const res = await this.jodelRequestWithAuth(
            'GET',
            Settings.API_SERVER + API_PATH_V3 + '/user/config',
            {},
        );
        return (await res.json()) as IApiConfig;
    }

    public async apiGetKarma(): Promise<IApiKarma> {
        const res = await this.jodelRequestWithAuth(
            'GET',
            Settings.API_SERVER + API_PATH_V3 + '/user/stats',
            {},
        );
        return (await res.json()) as IApiKarma;
    }

    public async apiSetLocation(
        latitude: number,
        longitude: number,
        city: string,
        country: string,
    ): Promise<void> {
        const data = {
            location: {
                city,
                country,
                loc_accuracy: 0.0,
                loc_coordinates: {
                    lat: latitude,
                    lng: longitude,
                },
                name: city,
            },
        };
        await this.jodelRequestWithAuth(
            'PUT',
            Settings.API_SERVER + API_PATH_V2 + '/users/location',
            {},
            data,
        );
    }

    public async apiSetHome(
        latitude: number,
        longitude: number,
        city: string,
        country: string,
    ): Promise<void> {
        const data = {
            location: {
                city,
                country,
                loc_accuracy: 0.0,
                loc_coordinates: {
                    lat: latitude,
                    lng: longitude,
                },
                name: city,
            },
        };
        await this.jodelRequestWithAuth(
            'PUT',
            Settings.API_SERVER + API_PATH_V3 + '/user/home',
            {},
            data,
        );
    }

    public async apiDeleteHome(): Promise<void> {
        await this.jodelRequestWithAuth(
            'DELETE',
            Settings.API_SERVER + API_PATH_V3 + '/user/home',
            {},
            {},
        );
    }

    public async apiSetAction(action: ApiAction): Promise<void> {
        const data = {
            action,
        };
        await this.jodelRequestWithAuth(
            'POST',
            Settings.API_SERVER + API_PATH_V3 + '/action',
            {},
            data,
        );
    }

    /**
     * Send Gcm Push token to Jodel server, which will then send a verification code via GCM
     *
     * @param {string} clientId Fixed Jodel android client id
     * @param {string} pushToken Gcm push token
     */
    public async apiSetPushToken(clientId: string, pushToken: string): Promise<void> {
        const data = {
            client_id: clientId,
            push_token: pushToken,
        };
        await this.jodelRequestWithAuth(
            'PUT',
            Settings.API_SERVER + API_PATH_V2 + '/users/pushToken',
            {},
            data,
        );
    }

    public async apiVerifyPush(verificationCode: string): Promise<void> {
        // Verify GCM push
        const data = {
            verification_code: verificationCode,
        };
        await this.jodelRequestWithAuth(
            'POST',
            Settings.API_SERVER + API_PATH_V3 + '/user/verification/push',
            {},
            data,
        );
    }

    public async apiGetAccessToken(
        deviceUid: string,
        firebaseUid: string | undefined,
        firebaseJWT: string | undefined,
        registrationType: RegistrationType,
        latitude = 0.0,
        longitude = 0.0,
        city: string,
        country: string,
    ): Promise<IApiRegister> {
        const data = {
            language: 'de-DE',
            client_id: Settings.CLIENT_ID,
            device_uid: deviceUid,
            firebase_uid: firebaseUid,
            firebaseJWT,
            location: {
                city,
                country,
                loc_accuracy: 10.56,
                loc_coordinates: {
                    lat: latitude,
                    lng: longitude,
                },
            },
            registration_type: registrationType,
        };
        const res = await this.jodelRequestWithoutAuth(
            'POST',
            Settings.API_SERVER + API_PATH_V2 + '/users/',
            {},
            data,
        );
        return (await res.json()) as IApiRegister;
    }

    public async apiRefreshAccessToken(
        distinctId: string,
        refreshToken: string,
    ): Promise<IApiRefreshToken> {
        const data = {
            distinct_id: distinctId,
            refresh_token: refreshToken,
        };
        const res = await this.jodelRequestWithAuth(
            'POST',
            Settings.API_SERVER + API_PATH_V2 + '/users/refreshToken',
            {},
            data,
        );
        return (await res.json()) as IApiRefreshToken;
    }

    public async apiIsNotificationAvailable(): Promise<IApiNotificationAvailable> {
        const res = await this.jodelRequestWithAuth(
            'GET',
            Settings.API_SERVER + API_PATH_V3 + '/user/notifications/new',
            {},
        );
        return (await res.json()) as IApiNotificationAvailable;
    }

    public async apiGetNotifications(): Promise<IApiNotifications> {
        const res = await this.jodelRequestWithAuth(
            'PUT',
            Settings.API_SERVER + API_PATH_V3 + '/user/notifications',
            {},
            {},
        );
        return (await res.json()) as IApiNotifications;
    }

    public async apiSetNotificationPostRead(postId: string): Promise<void> {
        await this.jodelRequestWithAuth(
            'PUT',
            Settings.API_SERVER + API_PATH_V3 + '/user/notifications/post/' + postId + '/read',
            {},
            {},
        );
    }

    /**
     * Set the user's language on the server
     *
     * @param language Language name in ISO 639-1 format, e.g. 'de-de'
     * @param feedLanguages Languages of the posts in the feed, e.g. 'de', unchanged if undefined
     */
    public async apiSetUserLanguage(
        language: string,
        feedLanguages?: readonly string[],
    ): Promise<void> {
        await this.jodelRequestWithAuth(
            'PUT',
            Settings.API_SERVER + API_PATH_V3 + '/user/language',
            {},
            { feed_languages: feedLanguages, language },
        );
    }

    /**
     * Set the user's profile on the server
     *
     * @param {string} userType User profile type, e.g. student
     * @param {Number} [age] User's age
     * @returns {*}
     */
    public async apiSetUserProfile(userType: UserType | null, age = 0): Promise<void> {
        const data = {
            age,
            user_type: userType,
        };
        await this.jodelRequestWithAuth(
            'PUT',
            Settings.API_SERVER + API_PATH_V3 + '/user/profile',
            {},
            data,
        );
    }

    /**
     * Share a post, the server generates a url that can be shared.
     *
     * @param {number} postId The postId you want to share
     * @returns {*} a server generated url
     */
    public async apiSharePost(postId: string): Promise<IApiShare> {
        const res = await this.jodelRequestWithAuth(
            'POST',
            Settings.API_SERVER + API_PATH_V3 + '/posts/' + postId + '/share',
            {},
            {},
        );
        return (await res.json()) as IApiShare;
    }

    public async apiSearchPosts(message: string, home = false): Promise<IApiSearchPosts> {
        const res = await this.jodelRequestWithAuth(
            'GET',
            Settings.API_SERVER + API_PATH_V3 + '/posts/textSearch',
            { explorer: false, home, message },
        );
        return (await res.json()) as IApiSearchPosts;
    }

    public async apiStickyPostClose(stickyPostId: string): Promise<void> {
        await this.jodelRequestWithAuth(
            'PUT',
            Settings.API_SERVER + API_PATH_V3 + '/stickyposts/' + stickyPostId + '/dismiss',
            {},
            {},
        );
    }

    /**
     * @param button Number of the button, the first one is 1
     */
    public async apiStickyPostButton(stickyPostId: string, button: number): Promise<void> {
        await this.jodelRequestWithAuth(
            'PUT',
            Settings.API_SERVER + API_PATH_V3 + '/stickyposts/' + stickyPostId + '/button',
            {},
            { button },
        );
    }

    private getAuth(): Promise<string> {
        if (this.nextAccessToken) {
            return this.nextAccessToken;
        }

        const currentIsRefreshing = isRefreshingTokenSelector(this.store.getState());
        if (!currentIsRefreshing) {
            const currentAuth = accessTokenSelector(this.store.getState());
            if (currentAuth) {
                return Promise.resolve(currentAuth);
            }
        }

        return (this.nextAccessToken = new Promise(resolve => {
            const unsubscribe = this.store.subscribe(() => {
                const isRefreshing = isRefreshingTokenSelector(this.store.getState());
                if (isRefreshing) {
                    return;
                }

                const auth = accessTokenSelector(this.store.getState());
                if (!auth) {
                    return;
                }
                unsubscribe();
                this.nextAccessToken = undefined;
                resolve(auth);
            });
        }));
    }

    private parseUrl(url: string): HTMLAnchorElement {
        const parser = document.createElement('a');
        parser.href = url;
        return parser;
    }

    private computeSignature(
        auth: string | undefined,
        location: string,
        method: string,
        url: string,
        timestamp: string,
        query: { [key: string]: string | number | boolean | undefined },
        data: string,
    ): Promise<string> {
        const u = this.parseUrl(url);
        let path = u.pathname;
        if (!path.startsWith('/')) {
            path = '/' + path;
        }
        const queryPart = Object.keys(query)
            .filter(key => query[key] !== undefined)
            .map(key => encodeURIComponent(key) + '%' + encodeURIComponent(query[key]!))
            .sort()
            .join('%');
        const raw = `${method}%${u.hostname}%${443}%${path}%${
            auth || ''
        }%${location}%${timestamp}%${queryPart}%${data}`;

        return this.computeSha1Hex(raw);
    }

    private async computeSha1Hex(message: string): Promise<string> {
        const enc = new TextEncoder();
        const encodedMessage = enc.encode(message);
        const encodedKey = enc.encode(Settings.KEY);
        const key = await crypto.subtle.importKey(
            'raw',
            encodedKey,
            { name: 'HMAC', hash: 'SHA-1' },
            false,
            ['sign'],
        );
        const signature = await crypto.subtle.sign('HMAC', key, encodedMessage);
        return toHex(signature).toUpperCase();
    }

    private async jodelRequestWithAuth(
        method: HttpMethods,
        url: string,
        query: { [key: string]: string | number | boolean | undefined },
        data?: object | string,
        extraHeaders?: Readonly<Record<string, string>>,
    ): Promise<Response> {
        const auth = await this.getAuth();
        const state = this.store.getState();
        return this.jodelRequest(auth, locationSelector(state), method, url, query, data, {
            'X-Location-Type': state.settings.useHomeLocation ? 'home' : 'local',
            ...extraHeaders,
        });
    }

    private jodelRequestWithoutAuth(
        method: HttpMethods,
        url: string,
        query: { [key: string]: string | number | boolean | undefined },
        data?: object | string,
    ): Promise<Response> {
        return this.jodelRequest(undefined, null, method, url, query, data);
    }

    private async jodelRequest(
        auth: string | undefined,
        location: IGeoCoordinates | null,
        method: HttpMethods,
        url: string,
        query: { [key: string]: string | number | boolean | undefined },
        data?: object | string,
        extraHeaders: Readonly<Record<string, string>> = {},
    ): Promise<Response> {
        const dataString =
            method !== 'GET' && method !== 'HEAD' && data ? JSON.stringify(data) : undefined;
        // Like the android app without milliseconds
        const timestamp = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
        const locationString = !location
            ? ''
            : `${location.latitude.toFixed(4)};${location.longitude.toFixed(4)}`;
        const sig = await this.computeSignature(
            auth,
            locationString,
            method,
            url,
            timestamp,
            query,
            dataString || '',
        );

        const queryString = toFormUrlencoded(query);
        if (queryString) {
            url += '?' + queryString;
        }

        const headers = new Headers([
            ['Accept', 'application/json'],
            ['X-Client-Type', Settings.CLIENT_TYPE],
            ['X-Api-Version', '0.2'],
            ['X-Timestamp', timestamp],
            ['X-Authorization', 'HMAC ' + sig],
            ['Content-Type', 'application/json; charset=UTF-8'],
            ...Object.entries(extraHeaders),
        ]);

        if (auth) {
            headers.set('Authorization', 'Bearer ' + auth);
        }

        if (locationString) {
            headers.set('X-Location', locationString);
        }

        const res = await fetch(url, {
            body: dataString,
            headers,
            method,
            mode: 'cors',
        });

        if (res.ok) {
            return res;
        }

        // oxlint-disable-next-line no-throw-literal
        throw {
            description: await getErrorDescription(res),
            message: res.statusText,
            status: res.status,
        };
    }
}
