import classnames from 'classnames';
import type { FormEvent } from 'react';
import { useId, useRef, useState } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';

import type { Color } from '../enums/Color';
import { ToastType } from '../enums/ToastType';
import { addPost } from '../redux/actions';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { addPostChannelSelector } from '../redux/selectors/app';
import { selectedPostIdSelector } from '../redux/selectors/posts';
import { addPostVisibleSelector } from '../redux/selectors/view';
import { showToast } from '../redux/slices/toasts';
import { resizePicture, toBase64 } from '../utils/picture.utils';

import './AddPost.scss';
import ColorPicker from './ColorPicker';
import { PicturePreview } from './PicturePreview';

const MAX_PICTURE_WIDTH = 640;
const MAX_POST_CHARS = 230;

/** Like the draft of the message, but too large for the session storage */
let pictureDraft: File | undefined;

/** Does nothing, if the user already selected another picture */
function clearPictureDraft(picture: File | undefined): void {
    if (pictureDraft === picture) {
        pictureDraft = undefined;
    }
}

export default function AddPost() {
    const dispatch = useAppDispatch();
    const intl = useIntl();
    const messageId = useId();
    const ancestor = useAppSelector(selectedPostIdSelector) ?? undefined;
    const channel = useAppSelector(addPostChannelSelector);
    const visible = useAppSelector(addPostVisibleSelector);
    const [message, setMessage] = useState(() => sessionStorage.getItem('messageDraft') ?? '');
    const [picture, setPicture] = useState(pictureDraft);
    const pictureInput = useRef<HTMLInputElement>(null);
    const [color, setColor] = useState<Color>();

    const guidelinesLanguage = intl.locale.startsWith('de') ? 'de' : 'en';
    const guidelinesUrl = `https://support.jodel.com/${guidelinesLanguage}/articles/83058`;

    const changePicture = (newPicture: File | undefined) => {
        setPicture(newPicture);
        pictureDraft = newPicture;
    };

    const removePicture = () => {
        changePicture(undefined);
        if (pictureInput.current) {
            pictureInput.current.value = '';
        }
    };

    const resetForm = (form: HTMLFormElement) => {
        setMessage('');
        changePicture(undefined);
        form.reset();
        sessionStorage.removeItem('messageDraft');
    };

    const sendPost = async () => {
        let encodedImage: string | undefined;
        if (picture) {
            try {
                encodedImage = await toBase64(await resizePicture(picture, MAX_PICTURE_WIDTH));
            } catch (e) {
                console.error('Failed to read the picture', e);
                clearPictureDraft(picture);
                dispatch(
                    showToast(
                        {
                            defaultMessage:
                                'The picture could not be read. Your text has been kept as a draft.',
                            id: 'error.picture_unreadable',
                        },
                        ToastType.ERROR,
                    ),
                );
                return;
            }
        }
        const isSent = await dispatch(addPost(message, encodedImage, channel, ancestor, color));
        // Keep the draft, if sending failed or the user already started to write another post
        if (isSent) {
            if (sessionStorage.getItem('messageDraft') === message) {
                sessionStorage.removeItem('messageDraft');
            }
            clearPictureDraft(picture);
        }
    };

    const handleAddPost = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (message.trim() === '' && !picture) {
            return;
        }
        void sendPost();
        window.history.back();
    };

    return (
        <main className={classnames('add-post', { visible })}>
            <h1>
                <label htmlFor={messageId}>
                    {ancestor !== undefined ? (
                        <FormattedMessage id="add_post.comment" defaultMessage="Write a comment" />
                    ) : channel != null ? (
                        <FormattedMessage
                            id="add_post.new_in_channel"
                            defaultMessage="Write a new Jodel (channel: {channel})"
                            values={{ channel }}
                        />
                    ) : (
                        <FormattedMessage id="add_post.new" defaultMessage="Write a new Jodel" />
                    )}
                    :
                </label>
            </h1>
            <form onSubmit={handleAddPost}>
                <textarea
                    id={messageId}
                    maxLength={MAX_POST_CHARS}
                    value={message}
                    onChange={event => {
                        setMessage(event.target.value);
                        sessionStorage.setItem('messageDraft', event.target.value);
                    }}
                />
                <FormattedMessage
                    id="add_post.remaining"
                    defaultMessage="{count, plural, one {# character} other {# characters}} left"
                    values={{ count: MAX_POST_CHARS - message.length }}
                />
                <div className="image">
                    <label>
                        <FormattedMessage id="add_post.image" defaultMessage="Post a picture" />:
                        <input
                            type="file"
                            accept="image/*"
                            onChange={event => changePicture(event.target.files?.[0])}
                            ref={pictureInput}
                        />
                    </label>
                    {picture ? (
                        <>
                            <PicturePreview picture={picture} />
                            <button type="button" onClick={removePicture}>
                                <FormattedMessage
                                    id="add_post.remove_image"
                                    defaultMessage="Remove picture"
                                />
                            </button>
                        </>
                    ) : null}
                </div>
                {ancestor === undefined ? <ColorPicker color={color} onChange={setColor} /> : ''}
                <p>
                    <FormattedMessage
                        id="add_post.guidelines"
                        defaultMessage="Please follow the <link>community guidelines</link> of Jodel."
                        values={{
                            link: text => (
                                <a href={guidelinesUrl} target="_blank" rel="noreferrer">
                                    {text}
                                </a>
                            ),
                        }}
                    />
                </p>
                <button type="submit">
                    <FormattedMessage id="send" defaultMessage="Send" />
                </button>
                <button
                    onClick={e => {
                        e.preventDefault();
                        window.history.back();
                        resetForm(e.currentTarget.form!);
                    }}
                >
                    <FormattedMessage id="cancel" defaultMessage="Cancel" />
                </button>
            </form>
        </main>
    );
}
