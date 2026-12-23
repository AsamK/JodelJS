import classnames from 'classnames';
import type { ChangeEvent, FormEvent } from 'react';
import { useState } from 'react';
import { FormattedMessage } from 'react-intl';
import { connect } from 'react-redux';

import type { Color } from '../enums/Color';
import type { JodelThunkDispatch } from '../interfaces/JodelThunkAction';
import { addPost, switchPostSection } from '../redux/actions';
import type { IJodelAppStore } from '../redux/reducers';
import { addPostChannelSelector } from '../redux/selectors/app';
import { selectedPostIdSelector } from '../redux/selectors/posts';
import { addPostVisibleSelector } from '../redux/selectors/view';
import { resizePicture } from '../utils/picture.utils';

import './AddPost.scss';
import ColorPicker from './ColorPicker';

export interface IAddPostComponentProps {
    ancestor?: string;
    channel?: string;
    visible: boolean;
    dispatch: JodelThunkDispatch;
}

const MAX_PICTURE_WIDTH = 640;
const MAX_POST_CHARS = 230;

export function AddPostComponent({ channel, ancestor, visible, dispatch }: IAddPostComponentProps) {
    const [message, setMessage] = useState(() => sessionStorage.getItem('messageDraft') ?? '');
    const [image, setImage] = useState<{ file: File; url: string }>();
    const [color, setColor] = useState<Color>();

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
        <div className={classnames('add-post', { visible })}>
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
            <form onSubmit={handleAddPost}>
                <textarea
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
                    <FormattedMessage id="add_post.image" defaultMessage="Post a picture" />:
                    <input type="file" accept="image/*" onChange={handleChangeImage} />
                    {image ? <img src={image.url} alt={image.file.name} /> : ''}
                </div>
                {ancestor === undefined ? <ColorPicker color={color} onChange={setColor} /> : ''}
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
        </div>
    );
}

const mapStateToProps = (state: IJodelAppStore) => {
    return {
        ancestor: selectedPostIdSelector(state) || undefined,
        channel: addPostChannelSelector(state),
        visible: addPostVisibleSelector(state),
    };
};

export default connect(mapStateToProps)(AddPostComponent);
