import { useState } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';

import { switchPostSection } from '../redux/actions';
import { useAppDispatch, useAppSelector } from '../redux/hooks';

import { PlainButton } from './PlainButton';

export default function Search() {
    const dispatch = useAppDispatch();
    const intl = useIntl();
    const suggestedChannels = useAppSelector(state => state.account.suggestedChannels);
    const suggestedHashtags = useAppSelector(state => state.account.suggestedHashtags);
    const [searchText, setSearchText] = useState('');
    return (
        <main className="searchContainer">
            <h1 className="visually-hidden">
                <FormattedMessage id="search" defaultMessage="Search" />
            </h1>
            <form
                className="searchBox"
                onSubmit={e => {
                    e.preventDefault();
                    const message = searchText.trim();
                    if (message) {
                        dispatch(switchPostSection(`search:${message}`));
                    }
                }}
            >
                <input
                    type="text"
                    aria-label={intl.formatMessage({
                        defaultMessage: 'Search',
                        id: 'search',
                    })}
                    value={searchText}
                    onChange={e => setSearchText(e.target.value)}
                />
                <button type="submit">
                    <FormattedMessage id="search" defaultMessage="Search" />
                </button>
            </form>
            <div className="suggestedHashtags">
                {suggestedHashtags.map(hashtag => (
                    <div key={hashtag}>
                        <PlainButton
                            className="hashtag"
                            onClick={() => dispatch(switchPostSection(`hashtag:${hashtag}`))}
                        >
                            #{hashtag}
                        </PlainButton>
                    </div>
                ))}
            </div>
            <div className="suggestedChannels">
                {suggestedChannels.map(channel => (
                    <div key={channel}>
                        <PlainButton
                            className="channel-link"
                            onClick={() => dispatch(switchPostSection(`channel:${channel}`))}
                        >
                            @{channel}
                        </PlainButton>
                    </div>
                ))}
            </div>
        </main>
    );
}
