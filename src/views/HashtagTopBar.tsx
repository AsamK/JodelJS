import { useAppSelector } from '../redux/hooks';
import { selectedHashtagNameSelector } from '../redux/selectors/view';

import BackButton from './BackButton';

export const HashtagTopBar = () => {
    const hashtag = useAppSelector(selectedHashtagNameSelector);
    return !hashtag ? null : (
        <div className="hashtagTopBar">
            <BackButton onClick={() => window.history.back()} />
            <div className="title">#{hashtag}</div>
        </div>
    );
};
