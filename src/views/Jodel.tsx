import { Suspense, lazy, useEffect } from 'react';
import { connect } from 'react-redux';

import type { IPost } from '../interfaces/IPost';
import type { JodelThunkDispatch } from '../interfaces/JodelThunkAction';
import { fetchPostsIfNeeded } from '../redux/actions';
import { getNotificationsIfAvailable } from '../redux/actions/api';
import type { IJodelAppStore } from '../redux/reducers';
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
    settingsVisibleSelector,
} from '../redux/selectors/view';

import BigPicture from './BigPicture';
import ChannelTopBar from './ChannelTopBar';
import FirstStart from './FirstStart';
import { HashtagTopBar } from './HashtagTopBar';
import PostDetails from './PostDetails';
import { PostListContainer } from './PostListContainer';
import { PostTopBar } from './PostTopBar';
import Progress from './Progress';
import { SearchTopBar } from './SearchTopBar';
import ShareLink from './ShareLink';
import { ToastContainer } from './ToastContainer';
import { TopBar } from './TopBar';

const LazyAddPost = lazy(() => import('./AddPost'));
const LazyNotificationList = lazy(() => import('./NotificationList'));
const LazySearch = lazy(() => import('./Search'));
const LazyAppSettings = lazy(() => import('./AppSettings'));
const LazyChannelList = lazy(() => import('./ChannelList'));

export interface IJodelProps {
    addPostVisible: boolean;
    selectedPostId: string | null;
    selectedPicturePost: IPost | null;
    settingsVisible: boolean;
    deviceUid: string | null;
    isRegistered: boolean;
    channelListVisible: boolean;
    notificationsVisible: boolean;
    searchVisible: boolean;
    isConfigAvailable: boolean;
    refresh: () => void;
}

const REFRESH_INTERVAL = 20000;

function JodelComponent(props: IJodelProps) {
    const { isRegistered, refresh } = props;

    useEffect(() => {
        if (!isRegistered) {
            return undefined;
        }
        const timer = setInterval(refresh, REFRESH_INTERVAL);
        return () => clearInterval(timer);
    }, [isRegistered, refresh]);

    if (!props.deviceUid) {
        return (
            <div className="jodel">
                <ToastContainer />
                <FirstStart />
            </div>
        );
    } else if (!props.isConfigAvailable) {
        return null;
    }

    let content;

    if (props.addPostVisible) {
        content = <LazyAddPost />;
    } else if (props.notificationsVisible) {
        content = <LazyNotificationList />;
    } else if (props.searchVisible) {
        content = <LazySearch />;
    } else if (props.settingsVisible) {
        content = <LazyAppSettings />;
    } else if (props.channelListVisible) {
        content = <LazyChannelList />;
    } else if (props.selectedPostId != null) {
        content = (
            <div className="detail">
                <PostTopBar />
                <PostDetails />
            </div>
        );
    } else {
        content = (
            <div className="list">
                <ChannelTopBar />
                <HashtagTopBar />
                <SearchTopBar />
                <PostListContainer />
            </div>
        );
    }
    let overlay = null;
    if (props.selectedPicturePost) {
        overlay = <BigPicture post={props.selectedPicturePost} />;
    }

    return (
        <div className="jodel">
            <TopBar />
            <ToastContainer />
            <Suspense fallback={<div>...</div>}>{content}</Suspense>
            {overlay}
            <ShareLink />
            <Progress />
        </div>
    );
}

const mapStateToProps = (state: IJodelAppStore) => {
    return {
        addPostVisible: addPostVisibleSelector(state),
        channelListVisible: channelListVisibleSelector(state),
        deviceUid: deviceUidSelector(state),
        isConfigAvailable: isConfigAvailableSelector(state),
        isRegistered: isRegisteredSelector(state),
        notificationsVisible: notificationsVisibleSelector(state),
        searchVisible: searchVisibleSelector(state),
        selectedPicturePost: selectedPicturePostSelector(state),
        selectedPostId: selectedPostIdSelector(state),
        settingsVisible: settingsVisibleSelector(state),
    };
};

const mapDispatchToProps = (dispatch: JodelThunkDispatch) => {
    return {
        refresh(): void {
            dispatch(fetchPostsIfNeeded());
            dispatch(getNotificationsIfAvailable());
        },
    };
};

export const Jodel = connect(mapStateToProps, mapDispatchToProps)(JodelComponent);
