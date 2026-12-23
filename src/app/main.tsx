import { createRoot } from 'react-dom/client';

import { SectionEnum } from '../enums/Section';
import {
    fetchPostsIfNeeded,
    getConfig,
    getFollowedChannels,
    getKarma,
    getNotifications,
    refreshAccessToken,
    selectPostFromNotification,
    switchPostSection,
    updateLocation,
} from '../redux/actions';
import { denyPermission } from '../redux/slices/account';
import type { IViewStateStore } from '../redux/slices/viewState';
import { replaceViewState } from '../redux/slices/viewState';
import { createStore } from '../redux/store';
import { App } from '../views/App';

import { loadIntl } from './intl';
import { listenForNotificationClicks, updateSystemNotifications } from './notifications';
import { loadPersistedState, persistChanges } from './persistence';

const store = createStore(loadPersistedState());
persistChanges(store);

const loadedIntl = loadIntl(navigator.language);

const onNotificationClick = (postId: string) => {
    store.dispatch(selectPostFromNotification(postId));
};
listenForNotificationClicks(onNotificationClick);

let isRestoringViewState = false;
let previousState = store.getState();
store.subscribe(() => {
    const state = store.getState();
    if (previousState.viewState !== state.viewState && !isRestoringViewState) {
        history.pushState(state.viewState, '');
    }
    if (previousState.entities.notifications !== state.entities.notifications) {
        loadedIntl
            .then(intl =>
                updateSystemNotifications(intl, state.entities.notifications, onNotificationClick),
            )
            .catch(e => console.error('Failed to show notifications', e));
    }
    previousState = state;
});

/** Show a view from the browser history, without adding it to the history again */
function restoreViewState(viewState: IViewStateStore): void {
    isRestoringViewState = true;
    store.dispatch(replaceViewState(viewState));
    isRestoringViewState = false;
}

const account = store.getState().account;
if (!account.token || !account.token.access) {
    store.dispatch(denyPermission());
} else {
    const now = new Date().getTime() / 1000;
    const timeToExpire = 60 * 60 * 24 * 4;
    if (account.permissionDenied || now > account.token.expirationDate - timeToExpire) {
        store.dispatch(refreshAccessToken());
    } else {
        store.dispatch(fetchPostsIfNeeded());
        store.dispatch(getConfig());
        store.dispatch(getFollowedChannels());
        store.dispatch(getNotifications());
        store.dispatch(getKarma());
    }
}
store.dispatch(updateLocation());

if (history.state === null) {
    history.replaceState(store.getState().viewState, '');
    store.dispatch(switchPostSection(SectionEnum.LOCATION));
} else {
    restoreViewState(history.state as IViewStateStore);
}

window.onpopstate = (event: PopStateEvent) => {
    restoreViewState(event.state as IViewStateStore);
};

void loadedIntl.then(intl => {
    // The other languages use the english texts
    document.documentElement.lang = intl.locale.startsWith('de') ? 'de' : 'en';
    createRoot(document.getElementById('content')!).render(<App intl={intl} store={store} />);
});
