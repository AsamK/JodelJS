import type { UserType } from '../enums/UserType';

export interface IApiExperiment {
    features: string[];
}

export interface IApiConfig {
    age: number | null;
    allAvailableLanguagesForLanguageFilter?: string[];
    can_change_type: boolean;
    experiments: IApiExperiment[];
    feed_languages?: string[];
    home_set: boolean;
    home_name: string;
    home_clear_allowed: boolean;
    moderation_notify: boolean;
    moderator: boolean;
    pending_deletion: boolean;
    user_blocked: boolean;
    user_type: UserType | null;
    verified: boolean;
}
