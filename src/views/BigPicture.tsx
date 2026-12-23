import type { KeyboardEvent } from 'react';
import { useEffect, useRef } from 'react';
import { useIntl } from 'react-intl';

import type { IPost } from '../interfaces/IPost';

import './BigPicture.scss';
import { useModalDialog } from './useModalDialog';

export interface IBigPictureProps {
    post: IPost;
}

const BigPicture = ({ post }: IBigPictureProps) => {
    const intl = useIntl();
    const dialogRef = useModalDialog();
    // Dialogs themselves can't be shown in fullscreen
    const contentRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        contentRef.current?.requestFullscreen?.();
    }, []);

    const onKeyDown = (event: KeyboardEvent) => {
        // The key that opened the picture may still be pressed
        if (!event.repeat && ['Enter', ' '].includes(event.key)) {
            event.preventDefault();
            dialogRef.current?.close();
        }
    };

    return (
        <dialog
            className="big-picture"
            aria-label={intl.formatMessage({ defaultMessage: 'Picture', id: 'picture' })}
            onKeyDown={onKeyDown}
            onMouseUp={() => dialogRef.current?.close()}
            ref={dialogRef}
        >
            <div className="big-picture_content" ref={contentRef}>
                {'video_url' in post && post.video_url ? (
                    <video src={'https:' + post.video_url} autoPlay></video>
                ) : post.image_url ? (
                    <img alt={post.message} src={'https:' + post.image_url} />
                ) : null}
                <img alt={post.message} src={'https:' + post.thumbnail_url!} />
            </div>
        </dialog>
    );
};

export default BigPicture;
