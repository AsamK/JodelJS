import type { IPost } from '../interfaces/IPost';

/**
 * Check if a reply was written by the author of the parent post
 */
export function isOjReply(reply: IPost): boolean {
    return reply.replier === 0;
}
