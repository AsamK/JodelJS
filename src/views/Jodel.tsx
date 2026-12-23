import { Suspense, lazy, useEffect } from 'react';
import { FormattedMessage } from 'react-intl';

import {
    fetchPostsIfNeeded,
    getNotificationsIfAvailable,
    retryTokenRefresh,
} from '../redux/actions';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import {
    deviceUidSelector,
    isConfigAvailableSelector,
    isRegisteredSelector,
} from '../redux/selectors/app';
import { selectedPicturePostSelector, selectedPostIdSelector } from '../redux/selectors/posts';
import {
    addPostVisibleSelector,
    channelListVisibleSelector,
    notificationsVisibleSelector,
    searchVisibleSelector,
    selectedSectionSelector,
    settingsVisibleSelector,
} from '../redux/selectors/view';

import BigPicture from './BigPicture';
import { ChannelTopBar } from './ChannelTopBar';
import { ErrorBoundary } from './ErrorBoundary';
import FirstStart from './FirstStart';
import { HashtagTopBar } from './HashtagTopBar';
import PostDetails from './PostDetails';
import { PostListContainer } from './PostListContainer';
import { PostTopBar } from './PostTopBar';
import { Progress } from './Progress';
import { SearchTopBar } from './SearchTopBar';
import { SectionName } from './SectionName';
import { ShareLink } from './ShareLink';
import { ToastContainer } from './ToastContainer';
import { TopBar } from './TopBar';

const LazyAddPost = lazy(() => import('./AddPost'));
const LazyNotificationList = lazy(() => import('./NotificationList'));
const LazySearch = lazy(() => import('./Search'));
const LazyAppSettings = lazy(() => import('./AppSettings'));
const LazyChannelList = lazy(() => import('./ChannelList'));

const REFRESH_INTERVAL = 20000;

export function Jodel() {
    const dispatch = useAppDispatch();
    const addPostVisible = useAppSelector(addPostVisibleSelector);
    const channelListVisible = useAppSelector(channelListVisibleSelector);
    const deviceUid = useAppSelector(deviceUidSelector);
    const isConfigAvailable = useAppSelector(isConfigAvailableSelector);
    const isRegistered = useAppSelector(isRegisteredSelector);
    const notificationsVisible = useAppSelector(notificationsVisibleSelector);
    const searchVisible = useAppSelector(searchVisibleSelector);
    const section = useAppSelector(selectedSectionSelector);
    const selectedPicturePost = useAppSelector(selectedPicturePostSelector);
    const selectedPostId = useAppSelector(selectedPostIdSelector);
    const settingsVisible = useAppSelector(settingsVisibleSelector);
    const viewState = useAppSelector(state => state.viewState);

    useEffect(() => {
        if (!isRegistered) {
            return undefined;
        }
        const timer = setInterval(() => {
            // Must be first, so that the other requests use the new token
            dispatch(retryTokenRefresh());
            dispatch(fetchPostsIfNeeded());
            dispatch(getNotificationsIfAvailable());
        }, REFRESH_INTERVAL);
        return () => clearInterval(timer);
    }, [dispatch, isRegistered]);

    if (!deviceUid) {
        return (
            <div className="jodel">
                <ToastContainer />
                <FirstStart />
            </div>
        );
    } else if (!isConfigAvailable) {
        return null;
    }

    let content;

    if (addPostVisible) {
        content = <LazyAddPost />;
    } else if (notificationsVisible) {
        content = <LazyNotificationList />;
    } else if (searchVisible) {
        content = <LazySearch />;
    } else if (settingsVisible) {
        content = <LazyAppSettings />;
    } else if (channelListVisible) {
        content = <LazyChannelList />;
    } else if (selectedPostId != null) {
        content = (
            <main className="detail">
                <h1 className="visually-hidden">
                    <FormattedMessage id="post" defaultMessage="Jodel" />
                </h1>
                <PostTopBar />
                <PostDetails />
            </main>
        );
    } else {
        content = (
            <main className="list">
                {section.includes(':') ? null : (
                    <h1 className="visually-hidden">
                        <SectionName section={section} />
                    </h1>
                )}
                <ChannelTopBar />
                <HashtagTopBar />
                <SearchTopBar />
                <PostListContainer />
            </main>
        );
    }
    let overlay = null;
    if (selectedPicturePost) {
        overlay = <BigPicture post={selectedPicturePost} />;
    }

    return (
        <div className="jodel">
            <TopBar />
            <ToastContainer />
            <ErrorBoundary resetKey={viewState}>
                <Suspense fallback={<div>...</div>}>{content}</Suspense>
            </ErrorBoundary>
            {overlay}
            <ShareLink />
            <Progress />
        </div>
    );
}
