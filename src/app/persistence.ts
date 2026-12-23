import type { IJodelAppStore } from '../redux/reducers';
import type { IAccountStore } from '../redux/slices/account';
import { ACCOUNT_VERSION, migrateAccount } from '../redux/slices/account';
import type { ISettingsStore } from '../redux/slices/settings';
import { migrateSettings, SETTINGS_VERSION } from '../redux/slices/settings';
import type { JodelStore } from '../redux/store';

function load<T>(key: string, migrate: (storedState: Partial<T>, oldVersion: number) => T) {
    const storedState = localStorage.getItem(key);
    if (!storedState) {
        return undefined;
    }
    const oldVersion = parseInt(localStorage.getItem(key + 'Version') || '0', 10);
    return migrate(JSON.parse(storedState) as Partial<T>, oldVersion);
}

function save(key: string, state: object, version: number): void {
    localStorage.setItem(key, JSON.stringify(state));
    localStorage.setItem(key + 'Version', version.toString());
}

export function loadPersistedState(): Partial<IJodelAppStore> {
    return {
        account: load<IAccountStore>('account', migrateAccount),
        settings: load<ISettingsStore>('settings', migrateSettings),
    };
}

/** Store the account and the settings in the local storage, whenever they change */
export function persistChanges(store: JodelStore): void {
    let previousState = store.getState();
    store.subscribe(() => {
        const state = store.getState();
        if (previousState.account !== state.account) {
            save('account', state.account, ACCOUNT_VERSION);
        }
        if (previousState.settings !== state.settings) {
            save('settings', state.settings, SETTINGS_VERSION);
        }
        previousState = state;
    });
}
