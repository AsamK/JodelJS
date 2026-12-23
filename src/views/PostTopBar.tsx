import classnames from 'classnames';

import { ojFilterPost, pin, sharePost } from '../redux/actions';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { selectedPostSelector } from '../redux/selectors/posts';

import BackButton from './BackButton';
import './PostTopBar.scss';

export const PostTopBar = () => {
    const dispatch = useAppDispatch();
    const post = useAppSelector(selectedPostSelector);
    if (!post) {
        return null;
    }
    const { oj_filtered: ojFiltered, pinned, post_id: postId } = post;
    return (
        <div className="post-top-bar">
            <BackButton onClick={() => window.history.back()} />
            <div className="right-buttons">
                <div className="share">
                    {post.share_count && post.share_count > 0 ? post.share_count : ''}
                    <div className="share-button" onClick={() => dispatch(sharePost(postId))}></div>
                </div>
                <div className="oj-filter">
                    <div
                        className={classnames('oj-filter-button', {
                            'oj-filtered': ojFiltered,
                        })}
                        onClick={() => dispatch(ojFilterPost(postId, !ojFiltered))}
                    ></div>
                </div>
                <div className="pin">
                    {post.pin_count && post.pin_count > 0 ? post.pin_count : ''}
                    <div
                        className={classnames('pin-button', { pinned })}
                        onClick={() => dispatch(pin(postId, !pinned))}
                    ></div>
                </div>
            </div>
        </div>
    );
};
