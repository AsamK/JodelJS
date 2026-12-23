import { useState } from 'react';
import { FormattedMessage } from 'react-intl';
import { connect } from 'react-redux';

import type { JodelThunkDispatch } from '../interfaces/JodelThunkAction';
import { switchPostSection } from '../redux/actions';
import type { IJodelAppStore } from '../redux/reducers';

interface ISearchComponentProps {
    suggestedChannels: readonly string[];
    suggestedHashtags: readonly string[];
    searchPosts: (message: string) => void;
    switchToChannel: (channel: string) => void;
    switchToHashtag: (hashtag: string) => void;
}

function SearchComponent({
    suggestedChannels,
    suggestedHashtags,
    searchPosts,
    switchToChannel,
    switchToHashtag,
}: ISearchComponentProps) {
    const [searchText, setSearchText] = useState('');
    return (
        <div className="searchContainer">
            <form
                className="searchBox"
                onSubmit={e => {
                    e.preventDefault();
                    const message = searchText.trim();
                    if (message) {
                        searchPosts(message);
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
                    <div key={hashtag} className="hashtag" onClick={() => switchToHashtag(hashtag)}>
                        #{hashtag}
                    </div>
                ))}
            </div>
            <div className="suggestedChannels">
                {suggestedChannels.map(channel => (
                    <div
                        key={channel}
                        className="channel-link"
                        onClick={() => switchToChannel(channel)}
                    >
                        @{channel}
                    </div>
                ))}
            </div>
        </div>
    );
}

const mapStateToProps = (state: IJodelAppStore) => {
    return {
        suggestedChannels: state.account.suggestedChannels,
        suggestedHashtags: state.account.suggestedHashtags,
    };
};

const mapDispatchToProps = (dispatch: JodelThunkDispatch) => {
    return {
        searchPosts: (message: string) => dispatch(switchPostSection('search:' + message)),
        switchToChannel: (channel: string) => dispatch(switchPostSection('channel:' + channel)),
        switchToHashtag: (hashtag: string) => dispatch(switchPostSection('hashtag:' + hashtag)),
    };
};

export default connect(mapStateToProps, mapDispatchToProps)(SearchComponent);
