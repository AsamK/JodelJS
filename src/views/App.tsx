import type { IntlShape } from 'react-intl';
import { RawIntlProvider } from 'react-intl';
import { Provider } from 'react-redux';

import type { JodelStore } from '../redux/store';

import { ErrorBoundary } from './ErrorBoundary';
import { Jodel } from './Jodel';

interface IAppProps {
    intl: IntlShape;
    store: JodelStore;
}

export const App = ({ intl, store }: IAppProps) => (
    <RawIntlProvider value={intl}>
        <Provider store={store}>
            <ErrorBoundary>
                <Jodel />
            </ErrorBoundary>
        </Provider>
    </RawIntlProvider>
);
