export const enum SectionEnum {
    LOCATION = 'location',
    MINE = 'mine',
    MINE_REPLIES = 'mineReplies',
    MINE_VOTES = 'mineVotes',
    MINE_PINNED = 'minePinned',
}

export type Section = SectionEnum | `channel:${string}` | `hashtag:${string}` | `search:${string}`;
