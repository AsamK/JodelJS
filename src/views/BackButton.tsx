import { FormattedMessage } from 'react-intl';

import { PlainButton } from './PlainButton';

export interface IBackButtonProps {
    onClick: () => void;
}

const BackButton = ({ onClick }: IBackButtonProps) => {
    return (
        <PlainButton className="backButton" onClick={onClick}>
            <FormattedMessage id="back" defaultMessage="Back" />
        </PlainButton>
    );
};

export default BackButton;
