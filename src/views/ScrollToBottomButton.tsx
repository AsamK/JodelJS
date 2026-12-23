import type { MouseEvent } from 'react';

export interface IButtonProps {
    onClick: (e: MouseEvent<HTMLElement>) => void;
}

const ScrollToBottomButton = ({ onClick }: IButtonProps) => (
    <div className="scrollToBottomButton" onClick={onClick}></div>
);
export default ScrollToBottomButton;
