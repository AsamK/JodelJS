import type { IntlShape } from 'react-intl';
import { RawIntlProvider } from 'react-intl';
import { Provider } from 'react-redux';
import type { Store } from 'redux';

import { Jodel } from './Jodel';

interface IAppProps {
    intl: IntlShape;
    store: Store;
}

export const App = ({ intl, store }: IAppProps) => (
    <RawIntlProvider value={intl}>
        <Provider store={store}>
            <Jodel />
        </Provider>
    </RawIntlProvider>
);
