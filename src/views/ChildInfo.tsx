import { FormattedMessage } from 'react-intl';

export interface IChildInfoProps {
    child_count: number;
}

const ChildInfo = ({ child_count }: IChildInfoProps) => (
    <div className="childInfo" style={{ visibility: child_count > 0 ? undefined : 'hidden' }}>
        <FormattedMessage
            id="comments"
            defaultMessage="{count, plural, one {# comment} other {# comments}}"
            values={{ count: child_count }}
        />
    </div>
);

export default ChildInfo;
