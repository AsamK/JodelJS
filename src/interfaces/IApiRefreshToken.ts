import type { TokenType } from '../enums/TokenType';

export interface IApiRefreshToken {
    access_token: string;
    token_type?: TokenType;
    expiration_date: number;
}
