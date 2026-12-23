import type { KeyboardEvent } from 'react';
import { useEffect, useRef } from 'react';
import { useIntl } from 'react-intl';

import type { IPost } from '../interfaces/IPost';

import './BigPicture.scss';

export interface IBigPictureProps {
    post: IPost;
}

const BigPicture = ({ post }: IBigPictureProps) => {
    const intl = useIntl();
    const imgRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const previousFocus = document.activeElement;
        imgRef.current?.focus();
        imgRef.current?.requestFullscreen?.();
        return () => {
            if (previousFocus instanceof HTMLElement) {
                previousFocus.focus();
            }
        };
    }, []);

    const onKeyDown = (event: KeyboardEvent) => {
        // The key that opened the picture may still be pressed
        if (!event.repeat && ['Enter', 'Escape', ' '].includes(event.key)) {
            event.preventDefault();
            window.history.back();
        }
    };

    return (
        <div
            className="big-picture"
            role="dialog"
            aria-modal="true"
            aria-label={intl.formatMessage({ defaultMessage: 'Picture', id: 'picture' })}
            tabIndex={-1}
            onKeyDown={onKeyDown}
            onMouseUp={() => window.history.back()}
            ref={imgRef}
        >
            {'video_url' in post && post.video_url ? (
                <video src={'https:' + post.video_url} autoPlay></video>
            ) : post.image_url ? (
                <img alt={post.message} src={'https:' + post.image_url} />
            ) : null}
            <img alt={post.message} src={'https:' + post.thumbnail_url!} />
        </div>
    );
};

export default BigPicture;
