import type { IChannelRef, JodelApi } from '../../app/api';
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
import type { IApiPostListPost } from '../../interfaces/IApiPostListPost';
import type { IApiChannel } from '../../interfaces/IApiRecommendedChannels';
import type { RegistrationType } from '../../interfaces/IApiRegister';
import type { IChannel } from '../../interfaces/IChannel';
import type { IJodelAction } from '../../interfaces/IJodelAction';
import type { JodelThunkAction, JodelThunkDispatch } from '../../interfaces/JodelThunkAction';
import {
    setPermissionDenied,
    setToken,
    shareLink,
    showSettings,
    switchPostSection,
    updatePosts,
} from '../actions';
import type { IJodelAppStore } from '../reducers';
import { getPost } from '../reducers/entities';
import { feedLanguagesSelector, locationSelector } from '../selectors/app';
import { channelIdSelector } from '../selectors/channels';

import { SET_USER_TYPE_RESPONSE } from './action.consts';
import {
    beginRefreshToken,
    invalidatePosts,
    pinnedPost,
    receiveNotifications,
    receivePost,
    receivePosts,
    setChannelsMeta,
    setCountryChannels,
    setFollowedChannels,
    setIsFetching,
    setLocalChannels,
    setRecommendedChannels,
    setSearchSuggestions,
    votedPoll,
    votedPost,
    _closeSticky,
    _setConfig,
    _setDeviceUID,
    _setKarma,
    _setLocation,
    _setNotificationPostRead,
} from './state';
import { showToast } from './toasts.actions';

interface IResponseError {
    description?: string;
    message: string;
    status: number;
}

function handleNetworkErrors(
    dispatch: JodelThunkDispatch,
    getState: () => IJodelAppStore,
    error: unknown,
): void {
    if (!error || typeof error !== 'object' || !('status' in error)) {
        dispatch(
            showToast(
                { defaultMessage: 'No internet access or server down.', id: 'error.offline' },
                ToastType.WARNING,
            ),
        );
        console.error('No internet access or server down…,', error);
        return;
    }
    const err = error as IResponseError;
    if (err.status === 401) {
        dispatch(
            showToast(
                { defaultMessage: 'Access denied, token has expired.', id: 'error.token_expired' },
                ToastType.ERROR,
            ),
        );
        console.error('Permission denied');
        dispatch(setPermissionDenied(true));
    } else if (err.status === 403 && err.description === 'parent_post_disabled_replies') {
        dispatch(
            showToast(
                {
                    defaultMessage: 'Replies are disabled for this Jodel.',
                    id: 'error.replies_disabled',
                },
                ToastType.ERROR,
            ),
        );
    } else if (err.status === 403 && err.description === 'parent_post_channel_not_followed') {
        dispatch(
            showToast(
                {
                    defaultMessage: 'You need to follow the channel of this Jodel to reply.',
                    id: 'error.channel_not_followed',
                },
                ToastType.ERROR,
            ),
        );
    } else if (err.status === 477) {
        dispatch(
            showToast(
                {
                    defaultMessage: 'Access denied, Jodel secret is outdated: {description}',
                    id: 'error.secret_outdated',
                    values: { description: err.description ?? 'unknown error' },
                },
                ToastType.ERROR,
            ),
        );
        console.error(
            `Request error: Secret is probably outdated ${err.status} ${err.message}: ${
                err.description ?? 'unknown error'
            }`,
        );
    } else if (err.status === 478) {
        dispatch(verify());
        dispatch(
            showToast(
                {
                    defaultMessage: 'Access denied, account not verified: {description}',
                    id: 'error.not_verified',
                    values: { description: err.description ?? 'unknown error' },
                },
                ToastType.ERROR,
            ),
        );
        console.error(
            `Request error: Account probably not verified ${err.status} ${err.message}: ${
                err.description ?? 'unknown error'
            }`,
        );
        dispatch(showSettings(true));
    } else {
        dispatch(
            showToast(
                {
                    defaultMessage: 'Error: {status} {message} {description}.',
                    id: 'error.request',
                    values: {
                        description: err.description ?? 'unknown error',
                        message: err.message,
                        status: err.status,
                    },
                },
                ToastType.ERROR,
            ),
        );
        console.error(
            `Request error: ${err.status} ${err.message}: ${err.description ?? 'unknown error'}`,
        );
    }
}

export function deletePost(postId: string): JodelThunkAction {
    return (dispatch, getState, { api }) => {
        api.apiDeletePost(postId).then(
            () => dispatch(updatePosts()),
            err => handleNetworkErrors(dispatch, getState, err),
        );
    };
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
    return (dispatch, getState, { api }) => {
        const post = getPost(getState(), postId);
        // Fallback, if the server doesn't send the new count
        const localCount = (post?.vote_count ?? 0) - voteValue(post?.voted) + voteValue(voted);
        (voted === VoteType.UP ? api.apiUpVote(postId) : api.apiDownVote(postId)).then(
            res => {
                dispatch(votedPost(postId, voted, res?.vote_count ?? localCount));
                dispatch(getKarma());
            },
            err => handleNetworkErrors(dispatch, getState, err),
        );
    };
}

export function pollVote(postId: string, option: number): JodelThunkAction {
    return (dispatch, getState, { api }) => {
        api.apiPollVote(postId, option).then(
            res => {
                dispatch(votedPoll(postId, option, res.poll_votes));
                dispatch(getKarma());
            },
            err => handleNetworkErrors(dispatch, getState, err),
        );
    };
}

export function giveThanks(postId: string, parentPostId?: string): JodelThunkAction {
    return (dispatch, getState, { api }) => {
        api.apiGiveThanks(postId).then(
            () => {
                if (parentPostId) {
                    dispatch(updatePost(parentPostId));
                }
            },
            err => handleNetworkErrors(dispatch, getState, err),
        );
    };
}

export function pin(postId: string, pinned = true): JodelThunkAction {
    return (dispatch, getState, { api }) => {
        const post = getPost(getState(), postId);
        // Fallback, if the server doesn't send the new count
        const localCount = Math.max(0, (post?.pin_count ?? 0) + (pinned ? 1 : -1));
        (pinned ? api.apiPin(postId) : api.apiUnpin(postId)).then(
            res => {
                dispatch(pinnedPost(postId, pinned, res?.pin_count ?? localCount));
            },
            err => handleNetworkErrors(dispatch, getState, err),
        );
    };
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
        const error: IResponseError = {
            description: name,
            message: 'Kanal nicht gefunden',
            status: 404,
        };
        throw error;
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

function shouldFetchPosts(section: Section, state: IJodelAppStore): boolean {
    const posts = state.postsBySection[section];
    if (posts === undefined) {
        return true;
    } else if (posts.isFetching) {
        return false;
    } else {
        return posts.didInvalidate;
    }
}

export function fetchPostsIfNeeded(sectionToFetch?: Section): JodelThunkAction {
    return (dispatch, getState, { api }) => {
        const postId = getState().viewState.selectedPostId;
        if (postId !== null) {
            dispatch(updatePost(postId));
        }

        const section = sectionToFetch ? sectionToFetch : getState().viewState.postSection;

        if (shouldFetchPosts(section, getState())) {
            if (section.startsWith('channel:')) {
                dispatch(setIsFetching(section));
                const channel = section.substring(8);
                api.apiGetPostsChannelCombo(
                    getChannelRef(getState(), channel),
                    getState().settings.useHomeLocation,
                ).then(
                    res => {
                        dispatch(
                            receivePosts(section, {
                                discussed: res.replied,
                                popular: res.voted,
                                recent: res.recent,
                            }),
                        );
                        dispatch(
                            setChannelsMeta([
                                {
                                    channel,
                                    followers: res.followers_count,
                                    sponsored: res.sponsored,
                                },
                            ]),
                        );
                    },
                    err => {
                        dispatch(setIsFetching(section, false));
                        handleNetworkErrors(dispatch, getState, err);
                    },
                );
            }
            if (section.startsWith('hashtag:')) {
                dispatch(setIsFetching(section));
                const hashtag = section.substring(8);
                api.apiGetPostsHashtagCombo(hashtag, getState().settings.useHomeLocation).then(
                    res => {
                        dispatch(
                            receivePosts(section, {
                                discussed: res.replied,
                                popular: res.voted,
                                recent: res.recent,
                            }),
                        );
                    },
                    err => {
                        dispatch(setIsFetching(section, false));
                        handleNetworkErrors(dispatch, getState, err);
                    },
                );
            } else if (section.startsWith('search:')) {
                dispatch(setIsFetching(section));
                const message = section.substring(7);
                api.apiSearchPosts(message, getState().settings.useHomeLocation).then(
                    res => {
                        dispatch(receivePosts(section, { recent: res.posts }));
                    },
                    err => {
                        dispatch(setIsFetching(section, false));
                        handleNetworkErrors(dispatch, getState, err);
                    },
                );
            } else {
                switch (section) {
                    case SectionEnum.LOCATION: {
                        const loc = locationSelector(getState());
                        if (!loc) {
                            break;
                        }
                        dispatch(setIsFetching(section));
                        const languages = feedLanguagesSelector(getState());
                        Promise.all([
                            api.apiGetFeed(PostListSortType.RECENT, undefined, languages),
                            api.apiGetFeed(PostListSortType.DISCUSSED, undefined, languages),
                            api.apiGetFeed(PostListSortType.POPULAR, undefined, languages),
                            api.apiGetStickyPosts().catch((err: unknown) => {
                                // The posts are still useful without the stickies
                                console.warn('Failed to get sticky posts', err);
                                return undefined;
                            }),
                        ]).then(
                            ([recent, discussed, popular, stickies]) => {
                                dispatch(
                                    receivePosts(
                                        section,
                                        {
                                            discussed: discussed.posts,
                                            popular: popular.posts,
                                            recent: recent.posts,
                                        },
                                        false,
                                        stickies?.stickyposts,
                                        {
                                            discussed: getNextCursor(discussed),
                                            popular: getNextCursor(popular),
                                            recent: getNextCursor(recent),
                                        },
                                    ),
                                );
                            },
                            err => {
                                dispatch(setIsFetching(section, false));
                                handleNetworkErrors(dispatch, getState, err);
                            },
                        );
                        break;
                    }
                    case SectionEnum.MINE:
                        dispatch(setIsFetching(section));
                        api.apiGetPostsMineCombo().then(
                            res => {
                                dispatch(
                                    receivePosts(section, {
                                        discussed: res.replied,
                                        popular: res.voted,
                                        recent: res.recent,
                                    }),
                                );
                            },
                            err => {
                                dispatch(setIsFetching(section, false));
                                handleNetworkErrors(dispatch, getState, err);
                            },
                        );
                        break;
                    case SectionEnum.MINE_REPLIES:
                        dispatch(setIsFetching(section));
                        api.apiGetPostsMineReplies().then(
                            res => {
                                dispatch(
                                    receivePosts(section, {
                                        recent: res.posts,
                                    }),
                                );
                            },
                            err => {
                                dispatch(setIsFetching(section, false));
                                handleNetworkErrors(dispatch, getState, err);
                            },
                        );
                        break;
                    case SectionEnum.MINE_VOTES:
                        dispatch(setIsFetching(section));
                        api.apiGetPostsMineVotes().then(
                            res => {
                                dispatch(
                                    receivePosts(section, {
                                        recent: res.posts,
                                    }),
                                );
                            },
                            err => {
                                dispatch(setIsFetching(section, false));
                                handleNetworkErrors(dispatch, getState, err);
                            },
                        );
                        break;
                    case SectionEnum.MINE_PINNED:
                        dispatch(setIsFetching(section));
                        api.apiGetPostsMinePinned().then(
                            res => {
                                dispatch(
                                    receivePosts(section, {
                                        recent: res.posts,
                                    }),
                                );
                            },
                            err => {
                                dispatch(setIsFetching(section, false));
                                handleNetworkErrors(dispatch, getState, err);
                            },
                        );
                        break;
                }
            }
        }
    };
}

export function fetchMorePosts(
    sectionToFetch?: Section,
    sortTypeToFetch?: PostListSortType,
): JodelThunkAction {
    return (dispatch, getState, { api }) => {
        const section = sectionToFetch ? sectionToFetch : getState().viewState.postSection;
        const sortType = sortTypeToFetch ? sortTypeToFetch : getState().viewState.postListSortType;

        const postSection = getState().postsBySection[section];
        if (!postSection || postSection.isFetching) {
            return;
        }
        const posts = postSection.postsBySortType[sortType];
        if (section.startsWith('channel:')) {
            const channel = section.substring(8);
            const afterId = posts ? posts[posts.length - 1] : undefined;
            dispatch(setIsFetching(section));
            api.apiGetPostsChannel(
                sortType,
                afterId,
                getChannelRef(getState(), channel),
                getState().settings.useHomeLocation,
            ).then(
                res => {
                    const p: { [sortType: string]: IApiPostListPost[] } = {};
                    p[sortType] = res.posts;
                    dispatch(receivePosts(section, p, true));
                },
                err => {
                    dispatch(setIsFetching(section, false));
                    handleNetworkErrors(dispatch, getState, err);
                },
            );
        } else if (section.startsWith('hashtag:')) {
            const hashtag = section.substring(8);
            let afterId;
            if (posts !== undefined) {
                afterId = posts[posts.length - 1];
            }
            dispatch(setIsFetching(section));
            api.apiGetPostsHashtag(
                sortType,
                afterId,
                hashtag,
                getState().settings.useHomeLocation,
            ).then(
                res => {
                    const p: { [sortType: string]: IApiPostListPost[] } = {};
                    p[sortType] = res.posts;
                    dispatch(receivePosts(section, p, true));
                },
                err => {
                    dispatch(setIsFetching(section, false));
                    handleNetworkErrors(dispatch, getState, err);
                },
            );
        } else {
            let skip;
            let limit;
            switch (section) {
                case SectionEnum.LOCATION: {
                    const cursor = postSection.cursorBySortType[sortType];
                    if (!cursor || !locationSelector(getState())) {
                        break;
                    }
                    dispatch(setIsFetching(section));
                    api.apiGetFeed(sortType, cursor, feedLanguagesSelector(getState())).then(
                        res => {
                            dispatch(
                                receivePosts(section, { [sortType]: res.posts }, true, undefined, {
                                    [sortType]: getNextCursor(res),
                                }),
                            );
                        },
                        err => {
                            dispatch(setIsFetching(section, false));
                            handleNetworkErrors(dispatch, getState, err);
                        },
                    );
                    break;
                }
                case SectionEnum.MINE:
                    if (posts !== undefined) {
                        skip = posts.length;
                        limit = 10;
                    }
                    dispatch(setIsFetching(section));
                    api.apiGetPostsMine(sortType, skip, limit).then(
                        res => {
                            const p: { [sortType: string]: IApiPostListPost[] } = {};
                            p[sortType] = res.posts;
                            dispatch(receivePosts(section, p, true));
                        },
                        err => {
                            dispatch(setIsFetching(section, false));
                            handleNetworkErrors(dispatch, getState, err);
                        },
                    );
                    break;
                case SectionEnum.MINE_REPLIES:
                    if (sortType !== PostListSortType.RECENT) {
                        return;
                    }
                    if (posts !== undefined) {
                        skip = posts.length;
                        limit = 10;
                    }
                    dispatch(setIsFetching(section));
                    api.apiGetPostsMineReplies(skip, limit).then(
                        res => {
                            const p: { [sortType: string]: IApiPostListPost[] } = {};
                            p[sortType] = res.posts;
                            dispatch(receivePosts(section, p, true));
                        },
                        err => {
                            dispatch(setIsFetching(section, false));
                            handleNetworkErrors(dispatch, getState, err);
                        },
                    );
                    break;
                case SectionEnum.MINE_VOTES:
                    if (sortType !== PostListSortType.RECENT) {
                        return;
                    }
                    if (posts !== undefined) {
                        skip = posts.length;
                        limit = 10;
                    }
                    dispatch(setIsFetching(section));
                    api.apiGetPostsMineVotes(skip, limit).then(
                        res => {
                            const p: { [sortType: string]: IApiPostListPost[] } = {};
                            p[sortType] = res.posts;
                            dispatch(receivePosts(section, p, true));
                        },
                        err => {
                            dispatch(setIsFetching(section, false));
                            handleNetworkErrors(dispatch, getState, err);
                        },
                    );
                    break;
                case SectionEnum.MINE_PINNED:
                    if (sortType !== PostListSortType.RECENT) {
                        return;
                    }
                    if (posts !== undefined) {
                        skip = posts.length;
                        limit = 10;
                    }
                    dispatch(setIsFetching(section));
                    api.apiGetPostsMinePinned(skip, limit).then(
                        res => {
                            const p: { [sortType: string]: IApiPostListPost[] } = {};
                            p[sortType] = res.posts;
                            dispatch(receivePosts(section, p, true));
                        },
                        err => {
                            dispatch(setIsFetching(section, false));
                            handleNetworkErrors(dispatch, getState, err);
                        },
                    );
                    break;
            }
        }
    };
}

export function fetchMoreComments(): JodelThunkAction {
    return (dispatch, getState) => {
        const postId = getState().viewState.selectedPostId;
        if (!postId) {
            return;
        }
        const post = getPost(getState(), postId);
        if (post && post.next_reply) {
            const nextReply = post.next_reply;
            if (nextReply != null) {
                dispatch(fetchPost(postId, nextReply, post.oj_filtered));
            }
        }
    };
}

export function updatePost(postId: string, force = false): JodelThunkAction {
    return (dispatch, getState) => {
        const post = getPost(getState(), postId);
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
    return (dispatch, getState, { api }) => {
        api.apiGetPostDetails(postId, true, nextReply).then(
            res => {
                const post = { ...res.details, children: res.replies ?? [] };
                dispatch(receivePost(post, nextReply !== undefined, res.next ?? null, ojFilter));
            },
            err => handleNetworkErrors(dispatch, getState, err),
        );
    };
}

function fetchCompletePost(postId: string, ojFilter = false): JodelThunkAction {
    return (dispatch, getState, { api }) => {
        getAllPostDetails(api, postId).then(
            res => {
                const post = { ...res.details, children: res.replies };
                dispatch(receivePost(post, false, null, ojFilter));
            },
            err => handleNetworkErrors(dispatch, getState, err),
        );
    };
}

export function getKarma(): JodelThunkAction {
    return (dispatch, getState, { api }) => {
        api.apiGetKarma().then(
            res => {
                dispatch(_setKarma(res.karma));
            },
            err => handleNetworkErrors(dispatch, getState, err),
        );
    };
}

export function getConfig(): JodelThunkAction {
    return (dispatch, getState, { api }) => {
        api.apiGetConfig().then(
            config => {
                if (!config.verified) {
                    dispatch(verify());
                }
                dispatch(_setConfig(config));
            },
            err => handleNetworkErrors(dispatch, getState, err),
        );
    };
}

export function addPost(
    text: string,
    image?: string,
    channel?: string,
    ancestor?: string,
    color: Color = Settings.POST_COLORS[0],
): JodelThunkAction<Promise<Section | null>> {
    return (dispatch, getState, { api }) => {
        const loc = locationSelector(getState());
        if (!loc) {
            return Promise.reject('No location available to post');
        }
        const channelId = channel
            ? resolveChannelId(api, getState(), channel)
            : Promise.resolve(undefined);
        return channelId
            .then(id =>
                api.apiAddPost(
                    id,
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
                ),
            )
            .then(
                () => {
                    if (ancestor) {
                        dispatch(updatePost(ancestor, true));
                        return null;
                    } else if (channel) {
                        const section = 'channel:' + channel;
                        dispatch(invalidatePosts(section));
                        dispatch(fetchPostsIfNeeded(section));
                        return section;
                    } else {
                        const section = SectionEnum.LOCATION;
                        dispatch(invalidatePosts(section));
                        dispatch(fetchPostsIfNeeded(section));
                        return section;
                    }
                },
                err => {
                    handleNetworkErrors(dispatch, getState, err);
                    return null;
                },
            );
    };
}

export function setDeviceUid(
    deviceUid: string,
    firebaseUid?: string,
    firebaseJWT?: string,
    registrationType: RegistrationType = 'signup',
): JodelThunkAction {
    return (dispatch, getState, { api }) => {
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
        api.apiGetAccessToken(
            deviceUid,
            firebaseUid,
            firebaseJWT,
            registrationType,
            loc.latitude,
            loc.longitude,
            loc.city,
            loc.country,
        )
            .then(res => {
                dispatch(_setDeviceUID(deviceUid, firebaseUid ?? null));
                dispatch(
                    setToken(
                        res.distinct_id,
                        res.access_token,
                        res.refresh_token,
                        res.expiration_date,
                        res.token_type ?? TokenType.BEARER,
                    ),
                );
                dispatch(switchPostSection('location'));
            })
            .catch(err => {
                handleNetworkErrors(dispatch, getState, err);
            });
    };
}

export function refreshAccessToken(): JodelThunkAction {
    return (dispatch, getState, { api }) => {
        const account = getState().account;
        const token = account.token;
        if (!token) {
            return;
        }
        api.apiRefreshAccessToken(token.distinctId, token.refresh).then(
            res => {
                dispatch(
                    setToken(
                        token.distinctId,
                        res.access_token,
                        token.refresh,
                        res.expiration_date,
                        res.token_type ?? TokenType.BEARER,
                    ),
                );
            },
            (err: { status?: number }) => {
                // Reregister
                if (account.deviceUid && (err.status === 401 || err.status === 500)) {
                    console.warn('Failed to refresh token, registering...');
                    dispatch(
                        setDeviceUid(
                            account.deviceUid,
                            account.firebaseUid ?? undefined,
                            undefined,
                            'expired',
                        ),
                    );
                }

                handleNetworkErrors(dispatch, getState, err);
            },
        );
        dispatch(beginRefreshToken());
    };
}

export function setLocation(
    latitude: number,
    longitude: number,
    city = '',
    country = 'DE',
): JodelThunkAction {
    return (dispatch, getState, { api }) => {
        dispatch(_setLocation(latitude, longitude, city, country));
        if (getState().account.token) {
            api.apiSetLocation(latitude, longitude, city, country).catch(err => {
                handleNetworkErrors(dispatch, getState, err);
            });
        }
    };
}

export function setHome(
    latitude: number,
    longitude: number,
    city = '',
    country = 'DE',
): JodelThunkAction {
    return (dispatch, getState, { api }) => {
        api.apiSetAction('SetHomeStarted')
            .then(() => api.apiSetHome(latitude, longitude, city, country))
            .then(() => dispatch(getConfig()))
            .then(() => api.apiSetAction('SetHomeCompleted'))
            .catch(err => {
                handleNetworkErrors(dispatch, getState, err);
            });
    };
}

export function deleteHome(): JodelThunkAction {
    return (dispatch, getState, { api }) => {
        api.apiDeleteHome()
            .then(() => dispatch(getConfig()))
            .catch(err => {
                handleNetworkErrors(dispatch, getState, err);
            });
    };
}

export function getRecommendedChannels(): JodelThunkAction {
    return (dispatch, getState, { api }) => {
        api.apiGetRecommendedChannels(getState().settings.useHomeLocation).then(
            res => {
                dispatch(setRecommendedChannels(res.recommended.map(toChannel)));
                dispatch(setLocalChannels((res.local ?? []).map(toChannel)));
                dispatch(setCountryChannels((res.country ?? []).map(toChannel)));
            },
            err => handleNetworkErrors(dispatch, getState, err),
        );
    };
}

export function getFollowedChannels(): JodelThunkAction {
    return (dispatch, getState, { api }) => {
        const lastRead: { [channelId: string]: number } = {};
        getState().account.followedChannels.forEach(({ id, name }) => {
            lastRead[id] = getState().settings.channelsLastRead[name] ?? 0;
        });
        api.apiGetFollowedChannels(lastRead).then(
            res => {
                dispatch(setFollowedChannels(res.channels.map(toChannel)));
            },
            err => handleNetworkErrors(dispatch, getState, err),
        );
    };
}

export function followChannel(channel: string, follow = true): JodelThunkAction {
    return (dispatch, getState, { api }) => {
        resolveChannelId(api, getState(), channel)
            .then(id => (follow ? api.apiFollowChannels([id]) : api.apiUnfollowChannels([id])))
            .then(
                () => {
                    dispatch(getFollowedChannels());
                },
                err => handleNetworkErrors(dispatch, getState, err),
            );
    };
}

export function getSearchSuggestions(): JodelThunkAction {
    return (dispatch, getState, { api }) => {
        api.apiGetSearchSuggestions(getState().settings.useHomeLocation).then(
            res => {
                dispatch(
                    setSearchSuggestions(
                        res.channels.map(c => ({ channel: c.name, id: c.channel_id })),
                        res.hashtags.map(h => h.name),
                    ),
                );
            },
            err => handleNetworkErrors(dispatch, getState, err),
        );
    };
}

export function verify(): JodelThunkAction {
    return async (dispatch, getState, { api }) => {
        const gcmAndroidAccount = await api.getGcmAndroidAccount();
        const token = gcmAndroidAccount.gcm_token;
        const android_account = gcmAndroidAccount.android_account;

        await api.apiSetPushToken(Settings.CLIENT_ID, token);

        const gcmVerification = await api.receiveGcmPushVerification(android_account);
        const verification = gcmVerification.verification;
        if (!verification) {
            console.warn('Failed to get gcm verification', gcmVerification);
            return;
        }

        try {
            await api.apiVerifyPush(verification.verification_code);
            dispatch(getConfig());
        } catch (err) {
            handleNetworkErrors(dispatch, getState, err);
        }
    };
}

export function getNotificationsIfAvailable(): JodelThunkAction {
    return (dispatch, getState, { api }) => {
        api.apiIsNotificationAvailable().then(
            res => {
                if (res.available) {
                    dispatch(getNotifications());
                }
            },
            err => handleNetworkErrors(dispatch, getState, err),
        );
    };
}

export function getNotifications(): JodelThunkAction {
    return (dispatch, getState, { api }) => {
        api.apiGetNotifications().then(
            res => {
                dispatch(receiveNotifications(res.notifications));
            },
            err => handleNetworkErrors(dispatch, getState, err),
        );
    };
}

export function setNotificationPostRead(postId: string): JodelThunkAction {
    return (dispatch, getState, { api }) => {
        api.apiSetNotificationPostRead(postId).then(
            () => {
                dispatch(_setNotificationPostRead(postId));
                dispatch(getNotifications());
            },
            err => handleNetworkErrors(dispatch, getState, err),
        );
    };
}

export function sharePost(postId: string): JodelThunkAction {
    return (dispatch, getState, { api }) => {
        api.apiSharePost(postId).then(
            res => {
                dispatch(shareLink(postId, res.share_count, res.url));
            },
            err => handleNetworkErrors(dispatch, getState, err),
        );
    };
}

export function ojFilterPost(postId: string, ojFilter: boolean): JodelThunkAction {
    return dispatch => {
        // The server can't filter the replies, so all of them are needed for the filter
        dispatch(ojFilter ? fetchCompletePost(postId, true) : fetchPost(postId));
    };
}

export function closeSticky(stickyId: string): JodelThunkAction {
    return (dispatch, getState, { api }) => {
        api.apiStickyPostClose(stickyId).then(
            () => {
                dispatch(_closeSticky(stickyId));
            },
            err => handleNetworkErrors(dispatch, getState, err),
        );
    };
}

export function updateUserType(userType: UserType): JodelThunkAction {
    return (dispatch, getState, { api }) => {
        api.apiSetUserProfile(userType).then(
            () => {
                dispatch(updateUserTypeResponse(userType));
            },
            err => handleNetworkErrors(dispatch, getState, err),
        );
    };
}

export function updateUserTypeResponse(userType: UserType): IJodelAction {
    return {
        payload: {
            userType,
        },
        type: SET_USER_TYPE_RESPONSE,
    };
}

/**
 * Set the user's language on the server
 *
 * @param language Language name in ISO 639-1 format, e.g. 'de-de'
 */
export function setUserLanguage(language: string): JodelThunkAction {
    return (dispatch, getState, { api }) => {
        api.apiSetUserLanguage(language).then(
            () => {
                dispatch(getConfig());
            },
            err => handleNetworkErrors(dispatch, getState, err),
        );
    };
}

/**
 * Set the languages of the posts that are shown in the feed
 */
export function setFeedLanguages(feedLanguages: readonly string[]): JodelThunkAction {
    return (dispatch, getState, { api }) => {
        // The language of the user is mandatory in this request
        api.apiSetUserLanguage(navigator.language.toLowerCase(), feedLanguages).then(
            () => {
                dispatch(getConfig());
            },
            err => handleNetworkErrors(dispatch, getState, err),
        );
    };
}
