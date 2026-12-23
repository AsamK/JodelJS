import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { toastsSelector } from '../redux/selectors/app';
import { hideToast } from '../redux/slices/toasts';

import { Toast } from './Toast';
import './ToastContainer.scss';

export const ToastContainer = () => {
    const dispatch = useAppDispatch();
    const toasts = useAppSelector(toastsSelector);
    return (
        <div className="toast-container" aria-live="polite">
            {toasts.map(toast => (
                <Toast
                    key={toast.id}
                    toast={toast}
                    onClick={toastId => dispatch(hideToast(toastId))}
                />
            ))}
        </div>
    );
};
