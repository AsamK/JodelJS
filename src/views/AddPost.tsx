import classnames from 'classnames';
import type { ChangeEvent, FormEvent } from 'react';
import { useId, useState } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';

import type { Color } from '../enums/Color';
import { addPost, switchPostSection } from '../redux/actions';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { addPostChannelSelector } from '../redux/selectors/app';
import { selectedPostIdSelector } from '../redux/selectors/posts';
import { addPostVisibleSelector } from '../redux/selectors/view';
import { resizePicture } from '../utils/picture.utils';

import './AddPost.scss';
import ColorPicker from './ColorPicker';

const MAX_PICTURE_WIDTH = 640;
const MAX_POST_CHARS = 230;

export default function AddPost() {
    const dispatch = useAppDispatch();
    const intl = useIntl();
    const messageId = useId();
    const ancestor = useAppSelector(selectedPostIdSelector) ?? undefined;
    const channel = useAppSelector(addPostChannelSelector);
    const visible = useAppSelector(addPostVisibleSelector);
    const [message, setMessage] = useState(() => sessionStorage.getItem('messageDraft') ?? '');
    const [image, setImage] = useState<{ file: File; url: string }>();
    const [color, setColor] = useState<Color>();

    const guidelinesLanguage = intl.locale.startsWith('de') ? 'de' : 'en';
    const guidelinesUrl = `https://support.jodel.com/${guidelinesLanguage}/articles/83058`;

    const handleChangeImage = (event: ChangeEvent<HTMLInputElement>) => {
        if (image) {
            window.URL.revokeObjectURL(image.url);
        }
        const file = event.target.files?.[0];
        setImage(file && { file, url: window.URL.createObjectURL(file) });
    };

    const resetForm = (form: HTMLFormElement) => {
        setMessage('');
        setImage(undefined);
        form.reset();
        sessionStorage.removeItem('messageDraft');
    };

    const sendPost = async (form: HTMLFormElement) => {
        let encodedImage: string | undefined;
        if (image) {
            const dataUrl = await resizePicture(image.file, MAX_PICTURE_WIDTH);
            encodedImage = dataUrl.substring(dataUrl.indexOf(',') + 1);
        }
        const section = await dispatch(addPost(message, encodedImage, channel, ancestor, color));
        resetForm(form);
        if (section != null) {
            dispatch(switchPostSection(section));
        }
    };

    const handleAddPost = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (message.trim() === '' && !image) {
            return;
        }
        void sendPost(event.currentTarget);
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
                        <input type="file" accept="image/*" onChange={handleChangeImage} />
                    </label>
                    {image ? <img src={image.url} alt={image.file.name} /> : ''}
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
