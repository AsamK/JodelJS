import { NotificationType } from '../enums/NotificationType';
import type { INotification } from '../interfaces/INotification';

export function getNotificationDescription(notification: INotification): string {
    switch (notification.type) {
        case NotificationType.OJ_REPLY_REPLY:
            return 'OJ hat geantwortet';
        case NotificationType.OJ_REPLY_MENTION:
            return 'OJ hat dich erwähnt';
        case NotificationType.OJ_THANKS:
            return 'OJ bedankt sich';
        case NotificationType.OJ_PIN_REPLY:
            return 'OJ Antwort auf deinen Pin';
        case NotificationType.REPLY:
            return 'Antwort auf deinen Jodel';
        case NotificationType.REPLY_MENTION:
            return 'Jemand hat dich erwähnt';
        case NotificationType.REPLY_REPLY:
            return 'Antwort auf deine Antwort';
        case NotificationType.VOTE_REPLY:
            return `Deine Antwort hat ${notification.vote_count ?? '-'} Votes`;
        case NotificationType.VOTE_POST:
            return `Dein Jodel hat ${notification.vote_count ?? '-'} Votes`;
        case NotificationType.PIN:
            return 'Antwort auf deinen Pin';
        case NotificationType.QUOTED_REPLY:
            return 'Jemand hat deine Antwort zitiert';
        case NotificationType.REACTION_POST:
            return 'Reaktion auf deinen Jodel';
        case NotificationType.REACTION_REPLY:
            return 'Reaktion auf deine Antwort';
        case NotificationType.SUPER_THANKS_RECEIVED:
            return 'Du hast ein Super-Danke erhalten';
        case NotificationType.POLL_VOTE:
            return 'Neue Stimmen in deiner Umfrage';
        case NotificationType.POLL_ENDED:
            return 'Eine Umfrage ist beendet';
        case NotificationType.OJ_POLL_ENDED:
            return 'Deine Umfrage ist beendet';
        case NotificationType.POST_MOVED:
            return 'Ein Jodel wurde in einen anderen Kanal verschoben';
        case NotificationType.OJ_POST_MOVED:
            return 'Dein Jodel wurde in einen anderen Kanal verschoben';
        case NotificationType.BOOSTED_POST_STARTED:
            return 'Dein Jodel wird jetzt hervorgehoben';
        case NotificationType.BOOSTED_POST_EXPIRED:
            return 'Dein Jodel wird nicht mehr hervorgehoben';
        case NotificationType.ADCOLUMN_PROMOTED:
            return 'Dein Jodel wird jetzt als Anzeige gezeigt';
        case NotificationType.ADCOLUMN_ENDED:
            return 'Dein Jodel wird nicht mehr als Anzeige gezeigt';
        case NotificationType.STORY_PUSH:
            return 'Neue Story';
        case NotificationType.NEWBIE_POST:
            return 'Jodel von einem neuen Nutzer';
        default:
            return notification.type;
    }
}
