import type { ChatMessage, Session } from '../model/Models';
export interface MessageVersions {
    ids: string[];
    index: number;
}
/** The path of currently selected siblings from the root to the leaf. */
export class ChatTree {
    static visible(session: Session): ChatMessage[] {
        const byId = new Map<string, ChatMessage>();
        for (let i = 0; i < session.messages.length; i++) {
            byId.set(session.messages[i].id, session.messages[i]);
        }
        const path: ChatMessage[] = [];
        let id = session.rootMessageId;
        const seen = new Set<string>();
        while (id.length > 0 && !seen.has(id)) {
            const message = byId.get(id);
            if (message === undefined) {
                break;
            }
            path.push(message);
            seen.add(id);
            byId.delete(id);
            id = message.selectedChildId;
        }
        return path;
    }
    static versions(session: Session, messageId: string): MessageVersions {
        const target = ChatTree.find(session, messageId);
        if (target === undefined) {
            return { ids: [], index: -1 };
        }
        const ids: string[] = [];
        if (target.parentId.length === 0) {
            for (let i = 0; i < session.messages.length; i++) {
                const m = session.messages[i];
                if (m.parentId.length === 0) {
                    ids.push(m.id);
                }
            }
        }
        else {
            for (let i = 0; i < session.messages.length; i++) {
                const m = session.messages[i];
                if (m.parentId === target.parentId) {
                    ids.push(m.id);
                }
            }
        }
        let index = -1;
        for (let i = 0; i < ids.length; i++) {
            if (ids[i] === messageId) {
                index = i;
                break;
            }
        }
        return { ids: ids, index: index };
    }
    static find(session: Session, id: string): ChatMessage | undefined {
        for (let i = 0; i < session.messages.length; i++) {
            if (session.messages[i].id === id) {
                return session.messages[i];
            }
        }
        return undefined;
    }
    static appendBranch(session: Session, parentId: string, messages: ChatMessage[]): void {
        if (messages.length === 0) {
            return;
        }
        for (let i = 0; i < messages.length; i++) {
            const m = messages[i];
            m.parentId = i === 0 ? parentId : messages[i - 1].id;
            m.selectedChildId = i === messages.length - 1 ? '' : messages[i + 1].id;
            session.messages.push(m);
        }
        const first = messages[0];
        if (parentId.length === 0) {
            session.rootMessageId = first.id;
        }
        else {
            const parent = ChatTree.find(session, parentId);
            if (parent !== undefined) {
                parent.selectedChildId = first.id;
            }
        }
        session.updatedAt = Date.now();
    }
    static selectVersion(session: Session, messageId: string): boolean {
        const message = ChatTree.find(session, messageId);
        if (message === undefined) {
            return false;
        }
        if (message.parentId.length === 0) {
            session.rootMessageId = message.id;
            return true;
        }
        const parent = ChatTree.find(session, message.parentId);
        if (parent === undefined) {
            return false;
        }
        parent.selectedChildId = message.id;
        return true;
    }
    /** Path up to (excluding) the message; the history context for regeneration. */
    static pathBefore(session: Session, messageId: string): ChatMessage[] {
        const result: ChatMessage[] = [];
        const byId = new Map<string, ChatMessage>();
        for (let i = 0; i < session.messages.length; i++) {
            byId.set(session.messages[i].id, session.messages[i]);
        }
        let message = byId.get(messageId);
        while (message !== undefined) {
            if (message.parentId.length === 0) {
                break;
            }
            const parent = byId.get(message.parentId);
            if (parent === undefined) {
                break;
            }
            result.unshift(parent);
            message = parent;
        }
        return result;
    }
    /** All messages on the path from the root through messageId, inclusive. */
    static pathThrough(session: Session, messageId: string): ChatMessage[] {
        const path = ChatTree.pathBefore(session, messageId);
        const message = ChatTree.find(session, messageId);
        if (message !== undefined) {
            path.push(message);
        }
        return path;
    }
}
