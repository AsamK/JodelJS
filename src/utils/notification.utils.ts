import type { IntlShape } from 'react-intl';

import type { NotificationType } from '../enums/NotificationType';
import type { INotification } from '../interfaces/INotification';

const descriptions: Record<`${NotificationType}`, { defaultMessage: string; id: string }> = {
    adcolumn_ended: {
        defaultMessage: 'Your Jodel is no longer shown as an ad',
        id: 'notification.adcolumn_ended',
    },
    adcolumn_promoted: {
        defaultMessage: 'Your Jodel is now shown as an ad',
        id: 'notification.adcolumn_promoted',
    },
    boosted_post_expired: {
        defaultMessage: 'Your Jodel is no longer highlighted',
        id: 'notification.boosted_post_expired',
    },
    boosted_post_started: {
        defaultMessage: 'Your Jodel is now highlighted',
        id: 'notification.boosted_post_started',
    },
    newbie_post: { defaultMessage: 'Jodel from a new user', id: 'notification.newbie_post' },
    oj_pin_reply: { defaultMessage: 'OJ reply to your pin', id: 'notification.oj_pin_reply' },
    oj_poll_ended: { defaultMessage: 'Your poll has ended', id: 'notification.oj_poll_ended' },
    oj_post_moved: {
        defaultMessage: 'Your Jodel was moved to another channel',
        id: 'notification.oj_post_moved',
    },
    oj_reply_mention: { defaultMessage: 'OJ mentioned you', id: 'notification.oj_reply_mention' },
    oj_reply_reply: { defaultMessage: 'OJ replied', id: 'notification.oj_reply_reply' },
    oj_thanks: { defaultMessage: 'OJ says thanks', id: 'notification.oj_thanks' },
    pin: { defaultMessage: 'Reply to your pin', id: 'notification.pin' },
    poll_ended: { defaultMessage: 'A poll has ended', id: 'notification.poll_ended' },
    poll_vote: { defaultMessage: 'New votes in your poll', id: 'notification.poll_vote' },
    post_moved: {
        defaultMessage: 'A Jodel was moved to another channel',
        id: 'notification.post_moved',
    },
    quoted_reply: { defaultMessage: 'Someone quoted your reply', id: 'notification.quoted_reply' },
    reaction_post: { defaultMessage: 'Reaction to your Jodel', id: 'notification.reaction_post' },
    reaction_reply: { defaultMessage: 'Reaction to your reply', id: 'notification.reaction_reply' },
    reply: { defaultMessage: 'Reply to your Jodel', id: 'notification.reply' },
    reply_mention: { defaultMessage: 'Someone mentioned you', id: 'notification.reply_mention' },
    reply_reply: { defaultMessage: 'Reply to your reply', id: 'notification.reply_reply' },
    story_push: { defaultMessage: 'New story', id: 'notification.story_push' },
    super_thanks_received: {
        defaultMessage: 'You received a super thanks',
        id: 'notification.super_thanks_received',
    },
    vote_post: { defaultMessage: 'Your Jodel has {votes} votes', id: 'notification.vote_post' },
    vote_reply: { defaultMessage: 'Your reply has {votes} votes', id: 'notification.vote_reply' },
};

export function getNotificationDescription(intl: IntlShape, notification: INotification): string {
    // The server may send types that are not known yet
    if (!Object.hasOwn(descriptions, notification.type)) {
        return notification.type;
    }
    return intl.formatMessage(descriptions[notification.type], {
        votes: notification.vote_count ?? '-',
    });
}
