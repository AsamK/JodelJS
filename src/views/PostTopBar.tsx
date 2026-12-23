import classnames from 'classnames';
import { FormattedMessage, useIntl } from 'react-intl';

import { ojFilterPost, pin, sharePost } from '../redux/actions';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { selectedPostSelector } from '../redux/selectors/posts';

import BackButton from './BackButton';
import { PlainButton } from './PlainButton';
import './PostTopBar.scss';

export const PostTopBar = () => {
    const dispatch = useAppDispatch();
    const intl = useIntl();
    const post = useAppSelector(selectedPostSelector);
    if (!post) {
        return null;
    }
    const { oj_filtered: ojFiltered, pinned, post_id: postId } = post;
    const ojFilterLabel = intl.formatMessage({
        defaultMessage: 'Only show replies of the OJ',
        id: 'post.oj_filter',
    });
    return (
        <div className="post-top-bar">
            <BackButton onClick={() => window.history.back()} />
            <div className="right-buttons">
                <div className="share">
                    {post.share_count && post.share_count > 0 ? post.share_count : ''}
                    <PlainButton
                        className="share-button"
                        onClick={() => dispatch(sharePost(postId))}
                    >
                        <FormattedMessage id="share" defaultMessage="Share" />
                    </PlainButton>
                </div>
                <div className="oj-filter">
                    <PlainButton
                        className={classnames('oj-filter-button', {
                            'oj-filtered': ojFiltered,
                        })}
                        aria-label={ojFilterLabel}
                        aria-pressed={!!ojFiltered}
                        title={ojFilterLabel}
                        onClick={() => dispatch(ojFilterPost(postId, !ojFiltered))}
                    >
                        OJ
                    </PlainButton>
                </div>
                <div className="pin">
                    {post.pin_count && post.pin_count > 0 ? post.pin_count : ''}
                    <PlainButton
                        className="pin-button"
                        onClick={() => dispatch(pin(postId, !pinned))}
                    >
                        {pinned ? (
                            <FormattedMessage id="post.unpin" defaultMessage="Unpin" />
                        ) : (
                            <FormattedMessage id="post.pin" defaultMessage="Pin" />
                        )}
                    </PlainButton>
                </div>
            </div>
        </div>
    );
};
