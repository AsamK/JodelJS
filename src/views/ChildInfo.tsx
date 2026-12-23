import classnames from 'classnames';
import { FormattedMessage } from 'react-intl';

import { PlainButton } from './PlainButton';

export interface IChildInfoProps {
    child_count: number;
    /** Opens the comments, undefined if they are already shown */
    onClick?: () => void;
}

const ChildInfo = ({ child_count, onClick }: IChildInfoProps) => {
    const className = classnames('childInfo', { empty: child_count === 0 });
    const text = (
        <FormattedMessage
            id="comments"
            defaultMessage="{count, plural, one {# comment} other {# comments}}"
            values={{ count: child_count }}
        />
    );
    return onClick ? (
        <PlainButton
            className={className}
            onClick={e => {
                // The whole post is clickable as well
                e.stopPropagation();
                onClick();
            }}
        >
            {text}
        </PlainButton>
    ) : (
        <div className={className}>{text}</div>
    );
};

export default ChildInfo;
