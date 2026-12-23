import classnames from 'classnames';
import type { ChangeEvent, FormEvent, ReactElement } from 'react';
import { PureComponent } from 'react';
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

export interface IAddPostComponentState {
    imageUrl: string | undefined;
    message: string;
    image: File | undefined;
    color: Color | undefined;
}

const MAX_PICTURE_WIDTH = 640;
const MAX_POST_CHARS = 230;

export class AddPostComponent extends PureComponent<
    IAddPostComponentProps,
    IAddPostComponentState
> {
    constructor(props: IAddPostComponentProps) {
        super(props);
        const messageDraft = sessionStorage.getItem('messageDraft');
        this.state = {
            color: undefined,
            image: undefined,
            imageUrl: undefined,
            message: messageDraft !== null ? messageDraft : '',
        };
    }

    public render(): ReactElement | null {
        const { channel, ancestor, visible } = this.props;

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
                <form onSubmit={this.handleAddPost}>
                    <textarea
                        maxLength={MAX_POST_CHARS}
                        value={this.state.message}
                        onChange={event => {
                            this.setState({ message: event.target.value });
                            sessionStorage.setItem('messageDraft', event.target.value);
                        }}
                    />
                    <FormattedMessage
                        id="add_post.remaining"
                        defaultMessage="{count, plural, one {# character} other {# characters}} left"
                        values={{ count: MAX_POST_CHARS - this.state.message.length }}
                    />
                    <div className="image">
                        <FormattedMessage id="add_post.image" defaultMessage="Post a picture" />:
                        <input type="file" accept="image/*" onChange={this.handleChangeImage} />
                        {this.state.imageUrl && this.state.image ? (
                            <img src={this.state.imageUrl} alt={this.state.image.name} />
                        ) : (
                            ''
                        )}
                    </div>
                    {ancestor === undefined ? (
                        <ColorPicker
                            color={this.state.color}
                            onChange={color => {
                                this.setState({ color });
                            }}
                        />
                    ) : (
                        ''
                    )}
                    <button type="submit">
                        <FormattedMessage id="send" defaultMessage="Send" />
                    </button>
                    <button
                        onClick={e => {
                            e.preventDefault();
                            window.history.back();
                            this.resetForm(
                                (e.target as HTMLElement).parentElement as HTMLFormElement,
                            );
                        }}
                    >
                        <FormattedMessage id="cancel" defaultMessage="Cancel" />
                    </button>
                </form>
            </div>
        );
    }

    private handleChangeImage = (event: ChangeEvent<HTMLInputElement>) => {
        if (this.state.imageUrl) {
            window.URL.revokeObjectURL(this.state.imageUrl);
        }
        const image = event.target.files?.[0];
        if (!image) {
            this.setState({ image: undefined, imageUrl: undefined });
            return;
        }
        this.setState({ image, imageUrl: window.URL.createObjectURL(image) });
    };

    private resetForm = (form: HTMLFormElement) => {
        this.setState({ message: '', image: undefined, imageUrl: undefined });
        form.reset();
        sessionStorage.removeItem('messageDraft');
    };

    private handleAddPost = (event: FormEvent<HTMLFormElement>) => {
        const { channel, ancestor } = this.props;
        event.preventDefault();
        if (
            (this.state.message.trim() === '' && !this.state.image) ||
            !(event.target instanceof HTMLFormElement)
        ) {
            return;
        }
        const form = event.target;
        if (this.state.image) {
            resizePicture(this.state.image, MAX_PICTURE_WIDTH).then(dataUrl => {
                const encodedImage = dataUrl.substring(dataUrl.indexOf(',') + 1);
                this.sendAddPost(
                    this.state.message,
                    encodedImage,
                    channel,
                    ancestor,
                    this.state.color,
                    form,
                );
            });
        } else {
            this.sendAddPost(
                this.state.message,
                undefined,
                channel,
                ancestor,
                this.state.color,
                form,
            );
        }
        window.history.back();
    };

    private sendAddPost(
        message: string,
        encodedImage: string | undefined,
        channel: string | undefined,
        ancestor: string | undefined,
        color: Color | undefined,
        form: HTMLFormElement,
    ): void {
        this.props
            .dispatch(addPost(message, encodedImage, channel, ancestor, color))
            .then(section => {
                this.resetForm(form);
                if (section != null) {
                    this.props.dispatch(switchPostSection(section));
                }
            });
    }
}

const mapStateToProps = (state: IJodelAppStore) => {
    return {
        ancestor: selectedPostIdSelector(state) || undefined,
        channel: addPostChannelSelector(state),
        visible: addPostVisibleSelector(state),
    };
};

export default connect(mapStateToProps)(AddPostComponent);
