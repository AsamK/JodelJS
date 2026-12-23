import type { TokenType } from '../enums/TokenType';

export type RegistrationType = 'signup' | 'expired';

export interface IApiRegister {
    access_token: string;
    refresh_token: string;
    token_type?: TokenType;
    expiration_date: number;
    distinct_id: string;
    returning: boolean;
}
