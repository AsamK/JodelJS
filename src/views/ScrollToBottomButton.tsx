import { useIntl } from 'react-intl';

import { PlainButton } from './PlainButton';

export interface IButtonProps {
    onClick: () => void;
}

const ScrollToBottomButton = ({ onClick }: IButtonProps) => {
    const intl = useIntl();
    const label = intl.formatMessage({
        defaultMessage: 'Scroll to the bottom',
        id: 'scroll_to_bottom',
    });
    return (
        <PlainButton
            className="scrollToBottomButton"
            aria-label={label}
            title={label}
            onClick={onClick}
        />
    );
};
export default ScrollToBottomButton;
