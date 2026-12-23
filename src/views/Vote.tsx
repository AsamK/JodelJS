import classnames from 'classnames';
import type { MouseEvent } from 'react';
import { useState } from 'react';
import { useIntl } from 'react-intl';

import type { VoteType } from '../enums/VoteType';

import './Vote.scss';

export interface IVoteProps {
    vote_count: number;
    voted: VoteType;
    upvote: (e: MouseEvent<HTMLElement>) => void;
    downvote: (e: MouseEvent<HTMLElement>) => void;
}

const Vote = ({ vote_count, voted, upvote, downvote }: IVoteProps) => {
    const intl = useIntl();
    const [justUpVoted, setJustUpVoted] = useState(false);
    const [justDownVoted, setJustDownVoted] = useState(false);
    return (
        <div className="post-vote">
            <div
                className={classnames('post-vote_up-vote', 'post-vote_' + voted, {
                    'post-vote_just-voted': justUpVoted,
                })}
                title={intl.formatMessage({ defaultMessage: 'Upvote', id: 'vote.up' })}
                onClick={e => {
                    setJustUpVoted(true);
                    upvote(e);
                }}
            />
            <div className="post-vote_count">{vote_count}</div>
            <div
                className={classnames('post-vote_down-vote', 'post-vote_' + voted, {
                    'post-vote_just-voted': justDownVoted,
                })}
                title={intl.formatMessage({ defaultMessage: 'Downvote', id: 'vote.down' })}
                onClick={e => {
                    setJustDownVoted(true);
                    downvote(e);
                }}
            />
        </div>
    );
};

export default Vote;
