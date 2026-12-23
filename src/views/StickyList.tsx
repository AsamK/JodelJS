import { closeSticky, pressStickyButton, selectPost, switchPostSection } from '../redux/actions';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { stickiesSelector } from '../redux/selectors/posts';

import { Sticky } from './Sticky';

export function StickyList() {
    const dispatch = useAppDispatch();
    const stickies = useAppSelector(stickiesSelector);
    const stickyNodes = stickies.map(sticky => {
        return (
            <Sticky
                key={sticky.stickypost_id}
                sticky={sticky}
                onCloseClick={() => dispatch(closeSticky(sticky.stickypost_id))}
                onButtonClick={index => dispatch(pressStickyButton(sticky.stickypost_id, index))}
                onLinkClick={link => dispatch(selectPost(link))}
                switchToHashtag={hashtag => dispatch(switchPostSection('hashtag:' + hashtag))}
                switchToChannel={channel => dispatch(switchPostSection('channel:' + channel))}
            />
        );
    });
    return <div className="stickyList">{stickyNodes}</div>;
}
