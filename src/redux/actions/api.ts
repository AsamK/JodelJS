import type { IChannelRef, JodelApi } from '../../app/api';
import { ApiError } from '../../app/ApiError';
import Settings from '../../app/settings';
import type { Color } from '../../enums/Color';
import { PostListSortType } from '../../enums/PostListSortType';
import type { Section } from '../../enums/Section';
import { SectionEnum } from '../../enums/Section';
import { ToastType } from '../../enums/ToastType';
import { TokenType } from '../../enums/TokenType';
import type { UserType } from '../../enums/UserType';
import { VoteType } from '../../enums/VoteType';
import type { IApiFeed } from '../../interfaces/IApiFeed';
import type { IApiPostDetails } from '../../interfaces/IApiPostDetails';
import type { IApiPostListCombo } from '../../interfaces/IApiPostListCombo';
import type { IApiPostListPost } from '../../interfaces/IApiPostListPost';
import type { IApiChannel } from '../../interfaces/IApiRecommendedChannels';
import type { RegistrationType } from '../../interfaces/IApiRegister';
import type { IChannel } from '../../interfaces/IChannel';
import type { JodelThunkAction } from '../../interfaces/JodelThunkAction';
import { setToken, switchPostSection, updatePosts } from '../actions';
import type { IJodelAppStore } from '../reducers';
import { feedLanguagesSelector, locationSelector } from '../selectors/app';
import { channelIdSelector } from '../selectors/channels';
import { postSelector } from '../selectors/posts';
import {
    denyPermission,
    endTokenRefresh,
    setConfig,
    setCountryChannels,
    setFollowedChannels,
    setKarma,
    setLocalChannels,
    setRecommendedChannels,
    setSearchSuggestions,
    setUserIds,
    setUserType,
    startTokenRefresh,
} from '../slices/account';
import type { IPostsPage } from '../slices/entities';
import {
    markNotificationsRead,
    receiveNotifications,
    receivePost,
    receivePosts,
    removeSticky,
    setChannelsMeta,
    updatePin,
    updatePollVote,
    updateVote,
} from '../slices/entities';
import { setIsFetching } from '../slices/postsBySection';
import { storeLocation } from '../slices/settings';
import { showToast } from '../slices/toasts';
import { setSettingsVisible, setShareLink } from '../slices/viewState';

class ChannelNotFoundError extends Error {
    public constructor(public readonly channel: string) {
        super(`Channel not found: ${channel}`);
    }
}

/** Show the error of a request to the user */
function handleNetworkError(error: unknown): JodelThunkAction {
    return dispatch => {
        if (error instanceof ChannelNotFoundError) {
            dispatch(
                showToast(
                    {
                        defaultMessage: 'Channel not found: {channel}',
                        id: 'error.channel_not_found',
                        values: { channel: error.channel },
                    },
                    ToastType.ERROR,
                ),
            );
            return;
        }
        if (!(error instanceof ApiError)) {
            dispatch(
                showToast(
                    { defaultMessage: 'No internet access or server down.', id: 'error.offline' },
                    ToastType.WARNING,
                ),
            );
            console.error('No internet access or server down…,', error);
            return;
        }
        if (error.status === 401) {
            dispatch(
                showToast(
                    {
                        defaultMessage: 'Access denied, token has expired.',
                        id: 'error.token_expired',
                    },
                    ToastType.ERROR,
                ),
            );
            console.error('Permission denied');
            dispatch(denyPermission());
        } else if (error.status === 403 && error.description === 'parent_post_disabled_replies') {
            dispatch(
                showToast(
                    {
                        defaultMessage: 'Replies are disabled for this Jodel.',
                        id: 'error.replies_disabled',
                    },
                    ToastType.ERROR,
                ),
            );
        } else if (
            error.status === 403 &&
            error.description === 'parent_post_channel_not_followed'
        ) {
            dispatch(
                showToast(
                    {
                        defaultMessage: 'You need to follow the channel of this Jodel to reply.',
                        id: 'error.channel_not_followed',
                    },
                    ToastType.ERROR,
                ),
            );
        } else if (error.status === 477) {
            dispatch(
                showToast(
                    {
                        defaultMessage: 'Access denied, Jodel secret is outdated: {description}',
                        id: 'error.secret_outdated',
                        values: { description: error.description ?? 'unknown error' },
                    },
                    ToastType.ERROR,
                ),
            );
            console.error(
                `Request error: Secret is probably outdated ${error.status} ${error.message}: ${
                    error.description ?? 'unknown error'
                }`,
            );
        } else if (error.status === 478) {
            dispatch(verify());
            dispatch(
                showToast(
                    {
                        defaultMessage: 'Access denied, account not verified: {description}',
                        id: 'error.not_verified',
                        values: { description: error.description ?? 'unknown error' },
                    },
                    ToastType.ERROR,
                ),
            );
            console.error(
                `Request error: Account probably not verified ${error.status} ${error.message}: ${
                    error.description ?? 'unknown error'
                }`,
            );
            dispatch(setSettingsVisible(true));
        } else {
            dispatch(
                showToast(
                    {
                        defaultMessage: 'Error: {status} {message} {description}.',
                        id: 'error.request',
                        values: {
                            description: error.description ?? 'unknown error',
                            message: error.message,
                            status: error.status,
                        },
                    },
                    ToastType.ERROR,
                ),
            );
            console.error(
                `Request error: ${error.status} ${error.message}: ${error.description ?? 'unknown error'}`,
            );
        }
    };
}

function getErrorStatus(error: unknown): number | undefined {
    return error instanceof ApiError ? error.status : undefined;
}

/** Whether the same request may work later, e.g. because the device was offline */
function isTemporaryError(error: unknown): boolean {
    const status = getErrorStatus(error);
    return status === undefined || status === 429 || status > 500;
}

/** Run a thunk that sends requests and show the error, if one of them fails */
function withErrorHandling(thunk: JodelThunkAction<Promise<void>>): JodelThunkAction {
    return (dispatch, getState, extra) => {
        thunk(dispatch, getState, extra).catch((err: unknown) => {
            dispatch(handleNetworkError(err));
        });
    };
}

export function deletePost(postId: string): JodelThunkAction {
    return withErrorHandling(async (dispatch, _getState, { api }) => {
        await api.apiDeletePost(postId);
        dispatch(updatePosts());
    });
}

export function upVote(postId: string): JodelThunkAction {
    return vote(postId, VoteType.UP);
}

export function downVote(postId: string): JodelThunkAction {
    return vote(postId, VoteType.DOWN);
}

function voteValue(voted?: VoteType): number {
    switch (voted) {
        case VoteType.UP:
            return 1;
        case VoteType.DOWN:
            return -1;
        default:
            return 0;
    }
}

function vote(postId: string, voted: VoteType.UP | VoteType.DOWN): JodelThunkAction {
    return withErrorHandling(async (dispatch, getState, { api }) => {
        const post = postSelector(getState(), postId);
        // Fallback, if the server doesn't send the new count
        const localCount = (post?.vote_count ?? 0) - voteValue(post?.voted) + voteValue(voted);
        const res = await (voted === VoteType.UP ? api.apiUpVote(postId) : api.apiDownVote(postId));
        dispatch(updateVote({ postId, voteCount: res?.vote_count ?? localCount, voted }));
        dispatch(getKarma());
    });
}

export function pollVote(postId: string, option: number): JodelThunkAction {
    return withErrorHandling(async (dispatch, _getState, { api }) => {
        const res = await api.apiPollVote(postId, option);
        dispatch(updatePollVote({ option, postId, votes: res.poll_votes }));
        dispatch(getKarma());
    });
}

export function giveThanks(postId: string, parentPostId?: string): JodelThunkAction {
    return withErrorHandling(async (dispatch, _getState, { api }) => {
        await api.apiGiveThanks(postId);
        if (parentPostId) {
            dispatch(updatePost(parentPostId));
        }
    });
}

export function pin(postId: string, pinned = true): JodelThunkAction {
    return withErrorHandling(async (dispatch, getState, { api }) => {
        const post = postSelector(getState(), postId);
        // Fallback, if the server doesn't send the new count
        const localCount = Math.max(0, (post?.pin_count ?? 0) + (pinned ? 1 : -1));
        const res = await (pinned ? api.apiPin(postId) : api.apiUnpin(postId));
        dispatch(updatePin({ pinCount: res?.pin_count ?? localCount, pinned, postId }));
    });
}

function getChannelRef(state: IJodelAppStore, name: string): IChannelRef {
    return { id: channelIdSelector(state, name), name };
}

async function resolveChannelId(
    api: JodelApi,
    state: IJodelAppStore,
    name: string,
): Promise<string> {
    const id = channelIdSelector(state, name) ?? (await api.apiSearchChannel(name))?._id;
    if (!id) {
        throw new ChannelNotFoundError(name);
    }
    return id;
}

function toChannel(channel: IApiChannel): IChannel {
    const { _id, ...rest } = channel;
    return { ...rest, id: _id };
}

function getNextCursor(feed: IApiFeed): string | undefined {
    return feed.posts.length > 0 && feed.cursor ? feed.cursor : undefined;
}

function toPage(
    res: { posts: IApiPostListPost[] },
    sortType = PostListSortType.RECENT,
): IPostsPage {
    return { posts: { [sortType]: res.posts } };
}

function comboToPage(res: IApiPostListCombo): IPostsPage {
    return { posts: { discussed: res.replied, popular: res.voted, recent: res.recent } };
}

interface ILoadedPage extends IPostsPage {
    channelMeta?: IChannel;
}

async function loadFirstChannelPage(
    api: JodelApi,
    state: IJodelAppStore,
    channel: string,
): Promise<ILoadedPage> {
    const res = await api.apiGetPostsChannelCombo(
        getChannelRef(state, channel),
        state.settings.useHomeLocation,
    );
    return {
        ...comboToPage(res),
        channelMeta: { channel, followers: res.followers_count, sponsored: res.sponsored },
    };
}

async function loadFirstLocationPage(api: JodelApi, state: IJodelAppStore): Promise<ILoadedPage> {
    const languages = feedLanguagesSelector(state);
    const [recent, discussed, popular, stickies] = await Promise.all([
        api.apiGetFeed(PostListSortType.RECENT, undefined, languages),
        api.apiGetFeed(PostListSortType.DISCUSSED, undefined, languages),
        api.apiGetFeed(PostListSortType.POPULAR, undefined, languages),
        api.apiGetStickyPosts().catch((err: unknown) => {
            // The posts are still useful without the stickies
            console.warn('Failed to get sticky posts', err);
            return undefined;
        }),
    ]);
    return {
        cursors: {
            discussed: getNextCursor(discussed),
            popular: getNextCursor(popular),
            recent: getNextCursor(recent),
        },
        posts: { discussed: discussed.posts, popular: popular.posts, recent: recent.posts },
        stickies: stickies?.stickyposts,
    };
}

/** Returns undefined, if the posts of the section can't be loaded */
function loadFirstPage(
    api: JodelApi,
    state: IJodelAppStore,
    section: Section,
): Promise<ILoadedPage> | undefined {
    const { useHomeLocation } = state.settings;
    if (section.startsWith('channel:')) {
        return loadFirstChannelPage(api, state, section.substring(8));
    }
    if (section.startsWith('hashtag:')) {
        return api.apiGetPostsHashtagCombo(section.substring(8), useHomeLocation).then(comboToPage);
    }
    if (section.startsWith('search:')) {
        return api.apiSearchPosts(section.substring(7), useHomeLocation).then(res => toPage(res));
    }
    switch (section) {
        case SectionEnum.LOCATION:
            return locationSelector(state) ? loadFirstLocationPage(api, state) : undefined;
        case SectionEnum.MINE:
            return api.apiGetPostsMineCombo().then(comboToPage);
        case SectionEnum.MINE_REPLIES:
            return api.apiGetPostsMineReplies().then(res => toPage(res));
        case SectionEnum.MINE_VOTES:
            return api.apiGetPostsMineVotes().then(res => toPage(res));
        case SectionEnum.MINE_PINNED:
            return api.apiGetPostsMinePinned().then(res => toPage(res));
        default:
            return undefined;
    }
}

const PAGE_SIZE = 10;

/** Returns undefined, if there are no more posts that can be loaded */
function loadNextPage(
    api: JodelApi,
    state: IJodelAppStore,
    section: Section,
    sortType: PostListSortType,
): Promise<ILoadedPage> | undefined {
    const { useHomeLocation } = state.settings;
    const postSection = state.postsBySection[section];
    const posts = postSection?.postsBySortType[sortType];
    const afterId = posts?.at(-1);
    if (section.startsWith('channel:')) {
        const channel = getChannelRef(state, section.substring(8));
        return api
            .apiGetPostsChannel(sortType, afterId, channel, useHomeLocation)
            .then(res => toPage(res, sortType));
    }
    if (section.startsWith('hashtag:')) {
        return api
            .apiGetPostsHashtag(sortType, afterId, section.substring(8), useHomeLocation)
            .then(res => toPage(res, sortType));
    }
    if (section === SectionEnum.LOCATION) {
        const cursor = postSection?.cursorBySortType[sortType];
        if (!cursor || !locationSelector(state)) {
            return undefined;
        }
        return api.apiGetFeed(sortType, cursor, feedLanguagesSelector(state)).then(res => ({
            ...toPage(res, sortType),
            cursors: { [sortType]: getNextCursor(res) },
        }));
    }

    const skip = posts?.length;
    const limit = posts && PAGE_SIZE;
    if (section === SectionEnum.MINE) {
        return api.apiGetPostsMine(sortType, skip, limit).then(res => toPage(res, sortType));
    }
    if (sortType !== PostListSortType.RECENT) {
        return undefined;
    }
    switch (section) {
        case SectionEnum.MINE_REPLIES:
            return api.apiGetPostsMineReplies(skip, limit).then(res => toPage(res));
        case SectionEnum.MINE_VOTES:
            return api.apiGetPostsMineVotes(skip, limit).then(res => toPage(res));
        case SectionEnum.MINE_PINNED:
            return api.apiGetPostsMinePinned(skip, limit).then(res => toPage(res));
        default:
            return undefined;
    }
}

function receivePage(
    section: Section,
    append: boolean,
    page: Promise<ILoadedPage>,
): JodelThunkAction {
    return withErrorHandling(async dispatch => {
        dispatch(setIsFetching({ isFetching: true, section }));
        try {
            const { channelMeta, ...posts } = await page;
            dispatch(receivePosts({ ...posts, append, section }));
            if (channelMeta) {
                dispatch(setChannelsMeta([channelMeta]));
            }
        } catch (err) {
            dispatch(setIsFetching({ isFetching: false, section }));
            throw err;
        }
    });
}

function shouldFetchPosts(section: Section, state: IJodelAppStore): boolean {
    const posts = state.postsBySection[section];
    return !posts || (!posts.isFetching && posts.didInvalidate);
}

export function fetchPostsIfNeeded(sectionToFetch?: Section): JodelThunkAction {
    return (dispatch, getState, { api }) => {
        const { postSection, selectedPostId } = getState().viewState;
        if (selectedPostId !== null) {
            dispatch(updatePost(selectedPostId));
        }

        const section = sectionToFetch || postSection;
        if (shouldFetchPosts(section, getState())) {
            const page = loadFirstPage(api, getState(), section);
            if (page) {
                dispatch(receivePage(section, false, page));
            }
        }
    };
}

export function fetchMorePosts(): JodelThunkAction {
    return (dispatch, getState, { api }) => {
        const { postListSortType, postSection: section } = getState().viewState;
        const posts = getState().postsBySection[section];
        if (!posts || posts.isFetching) {
            return;
        }
        const page = loadNextPage(api, getState(), section, postListSortType);
        if (page) {
            dispatch(receivePage(section, true, page));
        }
    };
}

export function fetchMoreComments(): JodelThunkAction {
    return (dispatch, getState) => {
        const postId = getState().viewState.selectedPostId;
        const post = postId ? postSelector(getState(), postId) : null;
        if (post?.next_reply) {
            dispatch(fetchPost(post.post_id, post.next_reply, post.oj_filtered));
        }
    };
}

export function updatePost(postId: string, force = false): JodelThunkAction {
    return (dispatch, getState) => {
        const post = postSelector(getState(), postId);
        if (!post || force) {
            dispatch(fetchPost(postId));
        } else {
            const count = post.child_count;
            const children = post.children;
            if (!count || !children || children.length === 0) {
                dispatch(fetchPost(postId, undefined, post.oj_filtered));
            } else if (children.length === count) {
                dispatch(fetchCompletePost(postId, post.oj_filtered));
            }
        }
    };
}

async function getAllPostDetails(api: JodelApi, postId: string): Promise<IApiPostDetails> {
    const res = await api.apiGetPostDetails(postId, true, undefined);
    const replies = [...(res.replies ?? [])];
    let next = res.next;
    while (next) {
        const nextRes: IApiPostDetails = await api.apiGetPostDetails(postId, true, next);
        replies.push(...(nextRes.replies ?? []));
        next = nextRes.next === next ? null : nextRes.next;
    }
    return { ...res, next: null, replies };
}

export function fetchPost(postId: string, nextReply?: string, ojFilter = false): JodelThunkAction {
    return withErrorHandling(async (dispatch, _getState, { api }) => {
        const res = await api.apiGetPostDetails(postId, true, nextReply);
        dispatch(
            receivePost({
                append: nextReply !== undefined,
                nextReply: res.next ?? null,
                ojFilter,
                post: { ...res.details, children: res.replies ?? [] },
            }),
        );
    });
}

function fetchCompletePost(postId: string, ojFilter = false): JodelThunkAction {
    return withErrorHandling(async (dispatch, _getState, { api }) => {
        const res = await getAllPostDetails(api, postId);
        dispatch(
            receivePost({
                append: false,
                nextReply: null,
                ojFilter,
                post: { ...res.details, children: res.replies },
            }),
        );
    });
}

export function getKarma(): JodelThunkAction {
    return withErrorHandling(async (dispatch, _getState, { api }) => {
        const res = await api.apiGetKarma();
        dispatch(setKarma(res.karma));
    });
}

/** @param verifyAccount Whether to start the verification, if the account isn't verified yet */
export function getConfig(verifyAccount = true): JodelThunkAction {
    return withErrorHandling(async (dispatch, _getState, { api }) => {
        const config = await api.apiGetConfig();
        if (verifyAccount && !config.verified) {
            dispatch(verify());
        }
        dispatch(setConfig(config));
    });
}

/** Resolves to whether the post was sent, otherwise the error has already been shown */
export function addPost(
    text: string,
    image?: string,
    channel?: string,
    ancestor?: string,
    color: Color = Settings.POST_COLORS[0],
): JodelThunkAction<Promise<boolean>> {
    return async (dispatch, getState, { api }) => {
        const loc = locationSelector(getState());
        if (!loc) {
            throw new Error('No location available to post');
        }
        try {
            const channelId = channel
                ? await resolveChannelId(api, getState(), channel)
                : undefined;
            await api.apiAddPost(
                channelId,
                ancestor,
                color,
                0.0,
                loc.latitude,
                loc.longitude,
                loc.city,
                loc.country,
                text,
                image,
                getState().settings.useHomeLocation,
            );
        } catch (err) {
            dispatch(handleNetworkError(err));
            return false;
        }
        if (ancestor) {
            dispatch(updatePost(ancestor, true));
        } else {
            dispatch(switchPostSection(channel ? `channel:${channel}` : SectionEnum.LOCATION));
        }
        return true;
    };
}

export function setDeviceUid(
    deviceUid: string,
    firebaseUid?: string,
    firebaseJWT?: string,
    registrationType: RegistrationType = 'signup',
): JodelThunkAction {
    return withErrorHandling(async (dispatch, getState, { api }) => {
        try {
            const loc = locationSelector(getState());
            if (!loc) {
                dispatch(
                    showToast(
                        {
                            defaultMessage: 'Location unknown. Registration not possible.',
                            id: 'error.location_unknown',
                        },
                        ToastType.ERROR,
                    ),
                );
                return;
            }
            const res = await api.apiGetAccessToken(
                deviceUid,
                firebaseUid,
                firebaseJWT,
                registrationType,
                loc.latitude,
                loc.longitude,
                loc.city,
                loc.country,
            );
            dispatch(setUserIds({ deviceUid, firebaseUid: firebaseUid ?? null }));
            dispatch(
                setToken({
                    access: res.access_token,
                    distinctId: res.distinct_id,
                    expirationDate: res.expiration_date,
                    refresh: res.refresh_token,
                    type: res.token_type ?? TokenType.BEARER,
                }),
            );
            dispatch(switchPostSection(SectionEnum.LOCATION));
        } finally {
            // The registration also replaces a token that couldn't be refreshed
            dispatch(endTokenRefresh({ retry: false }));
        }
    });
}

export function refreshAccessToken(isRetry = false): JodelThunkAction {
    return withErrorHandling(async (dispatch, getState, { api }) => {
        const { deviceUid, firebaseUid, token } = getState().account;
        if (!token) {
            return;
        }
        // Must be sent before startTokenRefresh(), after that all requests wait for the new token
        const request = api.apiRefreshAccessToken(token.distinctId, token.refresh);
        dispatch(startTokenRefresh());
        try {
            const res = await request;
            dispatch(
                setToken({
                    ...token,
                    access: res.access_token,
                    expirationDate: res.expiration_date,
                    type: res.token_type ?? TokenType.BEARER,
                }),
            );
        } catch (err) {
            const status = getErrorStatus(err);
            if (deviceUid && (status === 401 || status === 500)) {
                console.warn('Failed to refresh token, registering...');
                dispatch(setDeviceUid(deviceUid, firebaseUid ?? undefined, undefined, 'expired'));
            } else {
                const retry = isTemporaryError(err);
                dispatch(endTokenRefresh({ retry }));
                if (retry && isRetry) {
                    // The error was already shown for the first try
                    console.warn('Failed to refresh token again', err);
                    return;
                }
            }
            throw err;
        }
    });
}

/** Try again to refresh the token, if that failed because of a temporary error */
export function retryTokenRefresh(): JodelThunkAction {
    return (dispatch, getState) => {
        const { refreshingToken, retryTokenRefresh: retry } = getState().account;
        if (retry && !refreshingToken) {
            dispatch(refreshAccessToken(true));
        }
    };
}

export function setLocation(
    latitude: number,
    longitude: number,
    city = '',
    country = 'DE',
): JodelThunkAction {
    return withErrorHandling(async (dispatch, getState, { api }) => {
        dispatch(storeLocation(latitude, longitude, city, country));
        if (getState().account.token) {
            await api.apiSetLocation(latitude, longitude, city, country);
        }
    });
}

export function setHome(
    latitude: number,
    longitude: number,
    city = '',
    country = 'DE',
): JodelThunkAction {
    return withErrorHandling(async (dispatch, _getState, { api }) => {
        await api.apiSetAction('SetHomeStarted');
        await api.apiSetHome(latitude, longitude, city, country);
        dispatch(getConfig());
        await api.apiSetAction('SetHomeCompleted');
    });
}

export function deleteHome(): JodelThunkAction {
    return withErrorHandling(async (dispatch, _getState, { api }) => {
        await api.apiDeleteHome();
        dispatch(getConfig());
    });
}

export function getRecommendedChannels(): JodelThunkAction {
    return withErrorHandling(async (dispatch, getState, { api }) => {
        const res = await api.apiGetRecommendedChannels(getState().settings.useHomeLocation);
        dispatch(setRecommendedChannels(res.recommended.map(toChannel)));
        dispatch(setLocalChannels((res.local ?? []).map(toChannel)));
        dispatch(setCountryChannels((res.country ?? []).map(toChannel)));
    });
}

export function getFollowedChannels(): JodelThunkAction {
    return withErrorHandling(async (dispatch, getState, { api }) => {
        const { account, settings } = getState();
        const lastRead = Object.fromEntries(
            account.followedChannels.map(({ id, name }) => [
                id,
                settings.channelsLastRead[name] ?? 0,
            ]),
        );
        const res = await api.apiGetFollowedChannels(lastRead);
        dispatch(setFollowedChannels(res.channels.map(toChannel)));
    });
}

export function followChannel(channel: string, follow = true): JodelThunkAction {
    return withErrorHandling(async (dispatch, getState, { api }) => {
        const id = await resolveChannelId(api, getState(), channel);
        await (follow ? api.apiFollowChannels([id]) : api.apiUnfollowChannels([id]));
        dispatch(getFollowedChannels());
    });
}

export function getSearchSuggestions(): JodelThunkAction {
    return withErrorHandling(async (dispatch, getState, { api }) => {
        const res = await api.apiGetSearchSuggestions(getState().settings.useHomeLocation);
        dispatch(
            setSearchSuggestions({
                channels: res.channels.map(c => ({ channel: c.name, id: c.channel_id })),
                hashtags: res.hashtags.map(h => h.name),
            }),
        );
    });
}

export function verify(): JodelThunkAction {
    return async (dispatch, _getState, { api }) => {
        try {
            const { android_account, gcm_token } = await api.getGcmAndroidAccount();
            await api.apiSetPushToken(Settings.CLIENT_ID, gcm_token);

            const { error, verification } = await api.receiveGcmPushVerification(android_account);
            if (!verification) {
                throw new Error(`No verification received: ${error ?? 'unknown error'}`);
            }

            await api.apiVerifyPush(verification.verification_code);
            // Don't start over, if the server still considers the account as not verified
            dispatch(getConfig(false));
        } catch (err) {
            console.error('Failed to verify the account', err);
            if (getErrorStatus(err) === 401) {
                dispatch(handleNetworkError(err));
                return;
            }
            // The other errors aren't handled there, because that may start the verification again
            dispatch(
                showToast(
                    {
                        defaultMessage: 'The account could not be verified. Try again later.',
                        id: 'error.verification_failed',
                    },
                    ToastType.WARNING,
                ),
            );
        }
    };
}

export function getNotificationsIfAvailable(): JodelThunkAction {
    return withErrorHandling(async (dispatch, _getState, { api }) => {
        const res = await api.apiIsNotificationAvailable();
        if (res.available) {
            dispatch(getNotifications());
        }
    });
}

export function getNotifications(): JodelThunkAction {
    return withErrorHandling(async (dispatch, _getState, { api }) => {
        const res = await api.apiGetNotifications();
        dispatch(receiveNotifications(res.notifications ?? []));
    });
}

export function setNotificationPostRead(postId: string): JodelThunkAction {
    return withErrorHandling(async (dispatch, _getState, { api }) => {
        await api.apiSetNotificationPostRead(postId);
        dispatch(markNotificationsRead({ postId }));
        dispatch(getNotifications());
    });
}

export function sharePost(postId: string): JodelThunkAction {
    return withErrorHandling(async (dispatch, _getState, { api }) => {
        const res = await api.apiSharePost(postId);
        dispatch(setShareLink(res.url));
    });
}

export function ojFilterPost(postId: string, ojFilter: boolean): JodelThunkAction {
    return dispatch => {
        // The server can't filter the replies, so all of them are needed for the filter
        dispatch(ojFilter ? fetchCompletePost(postId, true) : fetchPost(postId));
    };
}

export function closeSticky(stickyId: string): JodelThunkAction {
    return withErrorHandling(async (dispatch, _getState, { api }) => {
        await api.apiStickyPostClose(stickyId);
        dispatch(removeSticky({ stickyId }));
    });
}

export function pressStickyButton(stickyId: string, index: number): JodelThunkAction {
    return withErrorHandling(async (dispatch, _getState, { api }) => {
        await api.apiStickyPostButton(stickyId, index + 1);
        dispatch(removeSticky({ stickyId }));
    });
}

export function updateUserType(userType: UserType): JodelThunkAction {
    return withErrorHandling(async (dispatch, _getState, { api }) => {
        await api.apiSetUserProfile(userType);
        dispatch(setUserType(userType));
    });
}

/**
 * Set the user's language on the server
 *
 * @param language Language name in ISO 639-1 format, e.g. 'de-de'
 */
export function setUserLanguage(language: string): JodelThunkAction {
    return withErrorHandling(async (dispatch, _getState, { api }) => {
        await api.apiSetUserLanguage(language);
        dispatch(getConfig());
    });
}

/**
 * Set the languages of the posts that are shown in the feed
 */
export function setFeedLanguages(feedLanguages: readonly string[]): JodelThunkAction {
    return withErrorHandling(async (dispatch, _getState, { api }) => {
        // The language of the user is mandatory in this request
        await api.apiSetUserLanguage(navigator.language.toLowerCase(), feedLanguages);
        dispatch(getConfig());
    });
}
