import classnames from 'classnames';
import { FormattedMessage } from 'react-intl';

import { ToastType } from '../enums/ToastType';
import type { IToast } from '../interfaces/IToast';

import { PlainButton } from './PlainButton';
import './Toast.scss';

export interface IToastProps {
    toast: IToast;
    onClick: (toastId: number) => void;
}

export const Toast = ({ toast, onClick }: IToastProps) => {
    return (
        <PlainButton
            className={classnames('toast', {
                'toast-error': toast.type === ToastType.ERROR,
                'toast-info': toast.type === ToastType.INFO,
                'toast-warning': toast.type === ToastType.WARNING,
            })}
            onClick={() => onClick(toast.id)}
        >
            <span className="toast-message">
                <FormattedMessage {...toast.message} />
            </span>
        </PlainButton>
    );
};
