/**
 * Core data model for the native DeepSeek chat client.
 * Mirrors the web demo's local message tree and API content blocks.
 */
export const API_ORIGIN: string = 'https://api.deepseek.com';
export const MODEL_DEFAULT: string = 'deepseek-flash';
export const APP_DATA_VERSION: number = 1;
export class LocaleValue {
    static readonly ZH: string = 'zh-CN';
    static readonly EN: string = 'en-US';
}
export class ThemeValue {
    static readonly LIGHT: string = 'light';
    static readonly DARK: string = 'dark';
    static readonly SYSTEM: string = 'system';
}
export class ReplyStatus {
    static readonly PENDING: string = 'pending';
    static readonly STREAMING: string = 'streaming';
    static readonly DONE: string = 'done';
    static readonly STOPPED: string = 'stopped';
    static readonly ERROR: string = 'error';
}
export class UploadState {
    static readonly IDLE: string = 'idle';
    static readonly UPLOADING: string = 'uploading';
    static readonly DONE: string = 'done';
    static readonly ERROR: string = 'error';
}
export interface UserLocation {
    region: string;
    province: string;
    city: string;
}
export interface FileAttachment {
    id: string;
    serverId: string;
    name: string;
    size: number;
    isImage: boolean;
    mimeType: string;
    /** Absolute sandbox path of the local copy. Empty when only metadata was imported. */
    localPath: string;
    uploadState: string;
    uploadError: string;
}
export interface Citation {
    url: string;
    title: string;
    citedText: string;
}
export interface ThinkingBlock {
    type: string;
    thinking: string;
    signature: string;
    startedAt: number;
    endedAt: number;
}
export interface TextBlock {
    type: string;
    text: string;
    citations: Citation[];
}
export interface ServerToolUseBlock {
    type: string;
    id: string;
    name: string;
    action: string;
    kind: string;
    url: string;
    pattern: string;
    queries: string[];
}
export interface SearchResultItem {
    title: string;
    url: string;
    snippet: string;
    siteName: string;
    siteIcon: string;
    pageAge: string;
    imageUrl: string;
}
export interface WebSearchResultBlock {
    type: string;
    toolUseId: string;
    kind: string;
    results: SearchResultItem[];
    errorCode: string;
}
export interface WebFetchResultBlock {
    type: string;
    toolUseId: string;
    kind: string;
    url: string;
    title: string;
    signature: string;
    errorCode: string;
}
/** A reply block. Dispatch on `type`. */
export interface ReplyBlock {
    type: string;
    thinking?: string;
    signature?: string;
    startedAt?: number;
    endedAt?: number;
    text?: string;
    citations?: Citation[];
    id?: string;
    name?: string;
    action?: string;
    kind?: string;
    url?: string;
    pattern?: string;
    queries?: string[];
    toolUseId?: string;
    results?: SearchResultItem[];
    errorCode?: string;
    title?: string;
    publishedAt?: string;
}
export interface UsageInfo {
    inputTokens: number;
    outputTokens: number;
    cacheReadTokens: number;
    thinkingTokens: number;
}
export interface ChatMessage {
    id: string;
    role: string;
    parentId: string;
    selectedChildId: string;
    createdAt: number;
    /** User message text. */
    content: string;
    files: FileAttachment[];
    /** Assistant fields. */
    model: string;
    thinkingEnabled: boolean;
    searchEnabled: boolean;
    latestReminder: string;
    prefix: boolean;
    status: string;
    blocks: ReplyBlock[];
    stopReason: string;
    errorKind: string;
    errorMessage: string;
    errorStatus: number;
    usage: UsageInfo;
    /** Duration of the request in ms, used for the "thought for N seconds" label. */
    requestStartedAt: number;
}
export interface Session {
    id: string;
    title: string;
    createdAt: number;
    updatedAt: number;
    rootMessageId: string;
    messages: ChatMessage[];
}
export interface ChatDataFile {
    version: number;
    sessions: Session[];
}
export interface SourceItem {
    url: string;
    title: string;
    siteName: string;
    snippet: string;
    siteIcon: string;
    pageAge: string;
    index: number;
}
export class ModelFactory {
    static newUsage(): UsageInfo {
        return { inputTokens: 0, outputTokens: 0, cacheReadTokens: 0, thinkingTokens: 0 };
    }
    static newAttachment(id: string, name: string, size: number, isImage: boolean, mimeType: string, localPath: string): FileAttachment {
        return {
            id: id,
            serverId: '',
            name: name,
            size: size,
            isImage: isImage,
            mimeType: mimeType,
            localPath: localPath,
            uploadState: UploadState.IDLE,
            uploadError: ''
        };
    }
    static newUser(id: string, parentId: string, content: string, files: FileAttachment[], createdAt: number): ChatMessage {
        return {
            id: id,
            role: 'user',
            parentId: parentId,
            selectedChildId: '',
            createdAt: createdAt,
            content: content,
            files: files,
            model: '',
            thinkingEnabled: false,
            searchEnabled: false,
            latestReminder: '',
            prefix: false,
            status: ReplyStatus.DONE,
            blocks: [],
            stopReason: '',
            errorKind: '',
            errorMessage: '',
            errorStatus: 0,
            usage: ModelFactory.newUsage(),
            requestStartedAt: 0
        };
    }
    static newAssistant(id: string, parentId: string, createdAt: number, model: string, thinking: boolean, search: boolean, reminder: string): ChatMessage {
        return {
            id: id,
            role: 'assistant',
            parentId: parentId,
            selectedChildId: '',
            createdAt: createdAt,
            content: '',
            files: [],
            model: model,
            thinkingEnabled: thinking,
            searchEnabled: search,
            latestReminder: reminder,
            prefix: true,
            status: ReplyStatus.PENDING,
            blocks: [],
            stopReason: '',
            errorKind: '',
            errorMessage: '',
            errorStatus: 0,
            usage: ModelFactory.newUsage(),
            requestStartedAt: createdAt
        };
    }
    static cloneMessage(m: ChatMessage): ChatMessage {
        return {
            id: m.id,
            role: m.role,
            parentId: m.parentId,
            selectedChildId: m.selectedChildId,
            createdAt: m.createdAt,
            content: m.content,
            files: m.files.slice(),
            model: m.model,
            thinkingEnabled: m.thinkingEnabled,
            searchEnabled: m.searchEnabled,
            latestReminder: m.latestReminder,
            prefix: m.prefix,
            status: m.status,
            blocks: m.blocks.slice(),
            stopReason: m.stopReason,
            errorKind: m.errorKind,
            errorMessage: m.errorMessage,
            errorStatus: m.errorStatus,
            usage: m.usage,
            requestStartedAt: m.requestStartedAt
        };
    }
}
/** Normalizes optional fields when loading data written by older builds or imported archives. */
export class ModelNormalizer {
    static message(raw: ChatMessage): ChatMessage {
        const result: ChatMessage = raw;
        if (result.id === undefined || result.id === null) {
            result.id = '';
        }
        if (result.role === undefined) {
            result.role = 'user';
        }
        if (result.parentId === undefined) {
            result.parentId = '';
        }
        if (result.selectedChildId === undefined) {
            result.selectedChildId = '';
        }
        if (result.content === undefined) {
            result.content = '';
        }
        if (result.files === undefined) {
            result.files = [];
        }
        if (result.blocks === undefined) {
            result.blocks = [];
        }
        if (result.status === undefined) {
            result.status = result.role === 'assistant' ? ReplyStatus.DONE : ReplyStatus.DONE;
        }
        if (result.usage === undefined) {
            result.usage = ModelFactory.newUsage();
        }
        if (result.model === undefined) {
            result.model = '';
        }
        if (result.latestReminder === undefined) {
            result.latestReminder = '';
        }
        if (result.errorKind === undefined) {
            result.errorKind = '';
        }
        if (result.errorMessage === undefined) {
            result.errorMessage = '';
        }
        if (result.stopReason === undefined) {
            result.stopReason = '';
        }
        if (result.prefix === undefined) {
            result.prefix = true;
        }
        return result;
    }
    static session(raw: Session): Session {
        const result: Session = raw;
        if (result.id === undefined) {
            result.id = '';
        }
        if (result.title === undefined) {
            result.title = '';
        }
        if (result.messages === undefined) {
            result.messages = [];
        }
        if (result.rootMessageId === undefined) {
            result.rootMessageId = result.messages.length > 0 ? result.messages[0].id : '';
        }
        for (let i = 0; i < result.messages.length; i++) {
            result.messages[i] = ModelNormalizer.message(result.messages[i]);
        }
        return result;
    }
}
