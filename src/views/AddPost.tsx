import classnames from 'classnames';
import type { SubmitEvent } from 'react';
import { useId, useRef, useState } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';

import { blockReload, useBlockReload } from '../app/reload';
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

const loadMessageDraft = () => sessionStorage.getItem('messageDraft') ?? '';
/** Too large for the session storage */
let pictureDraft: File | undefined;
let unblockDraft: (() => void) | undefined;

const hasContent = (message: string, picture: File | undefined) =>
    message.trim() !== '' || picture !== undefined;

/** The draft is kept after closing the form, until the post was sent or the user cancels it */
function saveDraft(message: string, picture: File | undefined): void {
    sessionStorage.setItem('messageDraft', message);
    pictureDraft = picture;
    if (hasContent(message, picture)) {
        unblockDraft ??= blockReload();
    } else {
        unblockDraft?.();
        unblockDraft = undefined;
    }
}

export default function AddPost() {
    const dispatch = useAppDispatch();
    const intl = useIntl();
    const messageId = useId();
    const ancestor = useAppSelector(selectedPostIdSelector) ?? undefined;
    const channel = useAppSelector(addPostChannelSelector);
    const visible = useAppSelector(addPostVisibleSelector);
    const [message, setMessage] = useState(loadMessageDraft);
    const [picture, setPicture] = useState(pictureDraft);
    const pictureInput = useRef<HTMLInputElement>(null);
    const [color, setColor] = useState<Color>();

    useBlockReload(hasContent(message, picture));

    const guidelinesLanguage = intl.locale.startsWith('de') ? 'de' : 'en';
    const guidelinesUrl = `https://support.jodel.com/${guidelinesLanguage}/articles/83058`;

    const changeDraft = (newMessage: string, newPicture: File | undefined) => {
        setMessage(newMessage);
        setPicture(newPicture);
        saveDraft(newMessage, newPicture);
        if (!newPicture && pictureInput.current) {
            pictureInput.current.value = '';
        }
    };

    const sendPost = async () => {
        let encodedImage: string | undefined;
        if (picture) {
            try {
                encodedImage = await toBase64(await resizePicture(picture, MAX_PICTURE_WIDTH));
            } catch (e) {
                console.error('Failed to read the picture', e);
                if (pictureDraft === picture) {
                    saveDraft(loadMessageDraft(), undefined);
                }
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
        if (isSent && loadMessageDraft() === message && pictureDraft === picture) {
            saveDraft('', undefined);
        }
    };

    const handleAddPost = (event: SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!hasContent(message, picture)) {
            return;
        }
        // Also needed for text that was restored after a reload
        saveDraft(message, picture);
        void sendPost().finally(blockReload());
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
                    onChange={event => changeDraft(event.target.value, picture)}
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
                            onChange={event => changeDraft(message, event.target.files?.[0])}
                            ref={pictureInput}
                        />
                    </label>
                    {picture ? (
                        <>
                            <PicturePreview picture={picture} />
                            <button type="button" onClick={() => changeDraft(message, undefined)}>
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
                    type="button"
                    onClick={() => {
                        changeDraft('', undefined);
                        window.history.back();
                    }}
                >
                    <FormattedMessage id="cancel" defaultMessage="Cancel" />
                </button>
            </form>
        </main>
    );
}
