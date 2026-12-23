import type { ToastType } from '../enums/ToastType';

export interface IToastMessage {
    id: string;
    defaultMessage: string;
    values?: Record<string, string | number>;
}

export interface IToast {
    id: number;
    message: IToastMessage;
    type: ToastType;
}
