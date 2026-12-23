import type { ReactElement } from 'react';
import { Component } from 'react';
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

interface ISearchComponentState {
    searchText: string;
}

class SearchComponent extends Component<ISearchComponentProps, ISearchComponentState> {
    constructor(props: ISearchComponentProps) {
        super(props);
        this.state = {
            searchText: '',
        };
    }

    public render(): ReactElement | null {
        return (
            <div className="searchContainer">
                <form
                    className="searchBox"
                    onSubmit={e => {
                        e.preventDefault();
                        const message = this.state.searchText.trim();
                        if (message) {
                            this.props.searchPosts(message);
                        }
                    }}
                >
                    <input
                        type="text"
                        value={this.state.searchText}
                        onChange={e => this.setState({ searchText: e.target.value })}
                    />
                    <button type="submit">
                        <FormattedMessage id="search" defaultMessage="Search" />
                    </button>
                </form>
                <div className="suggestedHashtags">
                    {this.props.suggestedHashtags.map(hashtag => (
                        <div
                            key={hashtag}
                            className="hashtag"
                            onClick={() => this.props.switchToHashtag(hashtag)}
                        >
                            #{hashtag}
                        </div>
                    ))}
                </div>
                <div className="suggestedChannels">
                    {this.props.suggestedChannels.map(channel => (
                        <div
                            key={channel}
                            className="channel-link"
                            onClick={() => this.props.switchToChannel(channel)}
                        >
                            @{channel}
                        </div>
                    ))}
                </div>
            </div>
        );
    }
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
