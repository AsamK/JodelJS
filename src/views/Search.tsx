import { useState } from 'react';
import { FormattedMessage } from 'react-intl';

import { switchPostSection } from '../redux/actions';
import { useAppDispatch, useAppSelector } from '../redux/hooks';

export default function Search() {
    const dispatch = useAppDispatch();
    const suggestedChannels = useAppSelector(state => state.account.suggestedChannels);
    const suggestedHashtags = useAppSelector(state => state.account.suggestedHashtags);
    const [searchText, setSearchText] = useState('');
    return (
        <div className="searchContainer">
            <form
                className="searchBox"
                onSubmit={e => {
                    e.preventDefault();
                    const message = searchText.trim();
                    if (message) {
                        dispatch(switchPostSection('search:' + message));
                    }
                }}
            >
                <input
                    type="text"
                    value={searchText}
                    onChange={e => setSearchText(e.target.value)}
                />
                <button type="submit">
                    <FormattedMessage id="search" defaultMessage="Search" />
                </button>
            </form>
            <div className="suggestedHashtags">
                {suggestedHashtags.map(hashtag => (
                    <div
                        key={hashtag}
                        className="hashtag"
                        onClick={() => dispatch(switchPostSection('hashtag:' + hashtag))}
                    >
                        #{hashtag}
                    </div>
                ))}
            </div>
            <div className="suggestedChannels">
                {suggestedChannels.map(channel => (
                    <div
                        key={channel}
                        className="channel-link"
                        onClick={() => dispatch(switchPostSection('channel:' + channel))}
                    >
                        @{channel}
                    </div>
                ))}
            </div>
        </div>
    );
}
