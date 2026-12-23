import type { MouseEvent } from 'react';
import { FormattedMessage } from 'react-intl';

export interface IBackButtonProps {
    onClick: (e: MouseEvent<HTMLElement>) => void;
}

const BackButton = ({ onClick }: IBackButtonProps) => {
    return (
        <div className="backButton" onClick={onClick}>
            <FormattedMessage id="back" defaultMessage="Back" />
        </div>
    );
};

export default BackButton;
