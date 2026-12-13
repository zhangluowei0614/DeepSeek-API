import picker from "@ohos:file.picker";
import { LocaleValue, ModelFactory, ReplyStatus, UploadState, MODEL_DEFAULT } from "@normalized:N&&&entry/src/main/ets/model/Models&";
import type { ChatMessage, FileAttachment, ReplyBlock, SearchResultItem, Session } from "@normalized:N&&&entry/src/main/ets/model/Models&";
import { AppRuntime } from "@normalized:N&&&entry/src/main/ets/core/AppRuntime&";
import { I18n } from "@normalized:N&&&entry/src/main/ets/core/I18n&";
import { SettingsStore } from "@normalized:N&&&entry/src/main/ets/core/SettingsStore&";
import { ChatRepository } from "@normalized:N&&&entry/src/main/ets/service/ChatRepository&";
import { ChatTree } from "@normalized:N&&&entry/src/main/ets/service/ChatTree&";
import { DeepSeekApi } from "@normalized:N&&&entry/src/main/ets/service/DeepSeekApi&";
import type { StreamCallbacks, StreamHandle } from "@normalized:N&&&entry/src/main/ets/service/DeepSeekApi&";
import { RequestBuilder } from "@normalized:N&&&entry/src/main/ets/service/RequestBuilder&";
import type { StreamBlockContent, StreamContentBlock, StreamEvent, StreamUsage } from './StreamEvents';
const KEY_NEW: string = '__new__';
export class SessionGroup {
    key: string = '';
    label: string = '';
    sessions: Session[] = [];
}
export class ChatStore {
    private static instance: ChatStore | null = null;
    private repo: ChatRepository = ChatRepository.get();
    private version: number = 0;
    private saveTimer: number = -1;
    private streaming: Map<string, StreamHandle> = new Map<string, StreamHandle>();
    private drafts: Map<string, string> = new Map<string, string>();
    private draftFiles: Map<string, FileAttachment[]> = new Map<string, FileAttachment[]>();
    private uploadPromises: Map<string, Promise<string>> = new Map<string, Promise<string>>();
    sessions: Session[] = [];
    activeId: string = '';
    loaded: boolean = false;
    lastSaveError: boolean = false;
    static get(): ChatStore {
        if (ChatStore.instance === null) {
            ChatStore.instance = new ChatStore();
        }
        return ChatStore.instance;
    }
    initialize(): void {
        if (this.loaded) {
            return;
        }
        this.sessions = this.repo.load();
        this.sessions.sort((a: Session, b: Session) => b.updatedAt - a.updatedAt);
        this.loaded = true;
        this.bump();
    }
    bump(): void {
        this.version++;
        AppStorage.setOrCreate<number>('chatVersion', this.version);
    }
    getVersion(): number {
        return this.version;
    }
    scheduleSave(): void {
        if (this.saveTimer >= 0) {
            clearTimeout(this.saveTimer);
        }
        this.saveTimer = setTimeout(() => {
            this.saveNow();
        }, 700);
    }
    saveNow(): void {
        this.saveTimer = -1;
        this.lastSaveError = !this.repo.save(this.sessions);
        if (this.lastSaveError) {
            this.bump();
        }
    }
    activeSession(): Session | null {
        if (this.activeId.length === 0) {
            return null;
        }
        for (let i = 0; i < this.sessions.length; i++) {
            if (this.sessions[i].id === this.activeId) {
                return this.sessions[i];
            }
        }
        return null;
    }
    sessionById(id: string): Session | null {
        for (let i = 0; i < this.sessions.length; i++) {
            if (this.sessions[i].id === id) {
                return this.sessions[i];
            }
        }
        return null;
    }
    visibleMessages(): ChatMessage[] {
        const session = this.activeSession();
        return session === null ? [] : ChatTree.visible(session);
    }
    isStreaming(sessionId?: string): boolean {
        if (sessionId !== undefined) {
            return this.streaming.has(sessionId);
        }
        return this.activeId.length > 0 && this.streaming.has(this.activeId);
    }
    streamingSessionId(): string {
        const keys = Array.from(this.streaming.keys());
        return keys.length > 0 ? keys[0] : '';
    }
    // ---------------------------------------------------------------------------
    // Drafts
    // ---------------------------------------------------------------------------
    private draftKey(): string {
        return this.activeId.length === 0 ? KEY_NEW : this.activeId;
    }
    getDraftText(): string {
        const value = this.drafts.get(this.draftKey());
        return value !== undefined ? value : '';
    }
    setDraftText(text: string): void {
        this.drafts.set(this.draftKey(), text);
        this.bump();
    }
    getDraftFiles(): FileAttachment[] {
        const value = this.draftFiles.get(this.draftKey());
        return value !== undefined ? value : [];
    }
    setDraftFiles(files: FileAttachment[]): void {
        this.draftFiles.set(this.draftKey(), files);
        this.bump();
    }
    clearDraft(): void {
        this.drafts.delete(this.draftKey());
        this.draftFiles.delete(this.draftKey());
        this.bump();
    }
    async pickFiles(): Promise<void> {
        const ctx = AppRuntime.ctx();
        try {
            const documentPicker = new picker.DocumentViewPicker(ctx);
            const options = new picker.DocumentSelectOptions();
            options.maxSelectNumber = 20;
            options.fileSuffixFilters = [
                'Images (.png, .jpg, .jpeg, .gif, .webp)|.png,.jpg,.jpeg,.gif,.webp',
                'Documents|.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.md,.json,.csv,.zip',
                'All supported|.png,.jpg,.jpeg,.gif,.webp,.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.md,.json,.csv,.zip'
            ];
            const uris = await documentPicker.select(options);
            await this.addPickedUris(uris);
        }
        catch (e) {
            // User cancelled or picker unavailable.
        }
    }
    private nameFromUri(uri: string): string {
        let value = uri;
        try {
            value = decodeURIComponent(uri);
        }
        catch (e) {
            value = uri;
        }
        const q = value.indexOf('?');
        if (q >= 0) {
            value = value.substring(0, q);
        }
        const slash = value.lastIndexOf('/');
        if (slash >= 0) {
            value = value.substring(slash + 1);
        }
        return value.length > 0 ? value : 'file';
    }
    private extAllowed(name: string): boolean {
        const ext = this.repo.extensionOf(name);
        const allowed: string[] = ['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp', 'heic', 'heif',
            'pdf', 'doc', 'docx', 'ppt', 'pptx', 'xls', 'xlsx', 'txt', 'md', 'json', 'csv', 'zip',
            'js', 'ts', 'tsx', 'jsx', 'py', 'java', 'c', 'cpp', 'h', 'html', 'css', 'sh', 'xml',
            'yaml', 'yml', 'toml', 'ini', 'log'];
        return allowed.includes(ext);
    }
    async addPickedUris(uris: string[]): Promise<void> {
        const current = this.getDraftFiles().slice();
        if (current.length + uris.length > 50) {
            this.toast(I18n.t('uploadMaxFiles', 50));
            return;
        }
        for (let i = 0; i < uris.length; i++) {
            const name = this.nameFromUri(uris[i]);
            if (!this.extAllowed(name)) {
                this.toast(I18n.t('uploadUnsupportedFormat'));
                return;
            }
            const id = `${Date.now()}_${i}_${Math.floor(Math.random() * 100000)}`;
            try {
                const file = await this.repo.copyPickedFile(uris[i], name, id);
                current.push(file);
                this.setDraftFiles(current);
                void this.uploadDraftFile(file);
            }
            catch (e) {
                this.toast(I18n.t('uploadFileStatusFailed'));
            }
        }
    }
    private purposeOf(file: FileAttachment): string {
        if (file.isImage) {
            return '';
        }
        const ext = this.repo.extensionOf(file.name);
        if (ext === 'pdf' || ext === 'doc' || ext === 'docx' || ext === 'ppt' || ext === 'pptx') {
            return 'rich_layout_recognition';
        }
        return 'user_data';
    }
    private async uploadDraftFile(file: FileAttachment): Promise<void> {
        const key = SettingsStore.get().apiKey;
        if (key.length === 0) {
            return;
        }
        file.uploadState = UploadState.UPLOADING;
        file.uploadError = '';
        this.bump();
        try {
            const serverId = await DeepSeekApi.uploadFile(key, file.localPath, file.name, file.mimeType, this.purposeOf(file));
            file.serverId = serverId;
            file.uploadState = UploadState.DONE;
            this.bump();
        }
        catch (e) {
            file.uploadState = UploadState.ERROR;
            file.uploadError = I18n.t('uploadFileStatusFailed');
            this.bump();
        }
    }
    async retryDraftFile(id: string): Promise<void> {
        const files = this.getDraftFiles();
        for (let i = 0; i < files.length; i++) {
            if (files[i].id === id) {
                await this.uploadDraftFile(files[i]);
                return;
            }
        }
    }
    removeDraftFile(id: string): void {
        const files = this.getDraftFiles();
        const next: FileAttachment[] = [];
        for (let i = 0; i < files.length; i++) {
            if (files[i].id === id) {
                this.repo.deleteAttachment(files[i].localPath);
            }
            else {
                next.push(files[i]);
            }
        }
        this.setDraftFiles(next);
    }
    // ---------------------------------------------------------------------------
    // Session lifecycle
    // ---------------------------------------------------------------------------
    newChat(): void {
        this.activeId = '';
        this.bump();
    }
    selectSession(id: string): void {
        this.activeId = id;
        this.bump();
    }
    renameSession(id: string, title: string): void {
        const session = this.sessionById(id);
        if (session === null) {
            return;
        }
        session.title = title;
        session.updatedAt = Date.now();
        this.sortSessions();
        this.bump();
        this.scheduleSave();
    }
    deleteSession(id: string): boolean {
        this.stopReply(id);
        const next: Session[] = [];
        for (let i = 0; i < this.sessions.length; i++) {
            if (this.sessions[i].id === id) {
                for (let j = 0; j < this.sessions[i].messages.length; j++) {
                    const msg = this.sessions[i].messages[j];
                    for (let k = 0; k < msg.files.length; k++) {
                        this.repo.deleteAttachment(msg.files[k].localPath);
                    }
                }
            }
            else {
                next.push(this.sessions[i]);
            }
        }
        this.sessions = next;
        if (this.activeId === id) {
            this.activeId = '';
        }
        this.bump();
        this.saveNow();
        return true;
    }
    async deleteAllSessions(): Promise<void> {
        const active = this.activeId;
        this.stopReply(active);
        for (let i = 0; i < this.sessions.length; i++) {
            for (let j = 0; j < this.sessions[i].messages.length; j++) {
                const msg = this.sessions[i].messages[j];
                for (let k = 0; k < msg.files.length; k++) {
                    this.repo.deleteAttachment(msg.files[k].localPath);
                }
            }
        }
        this.sessions = [];
        this.activeId = '';
        this.drafts.clear();
        this.draftFiles.clear();
        this.repo.clearAttachments();
        this.bump();
        this.saveNow();
    }
    /** Replaces the whole local history after a successful import. */
    replaceSessions(sessions: Session[]): void {
        this.stopReply();
        this.sessions = sessions;
        this.sessions.sort((a: Session, b: Session) => b.updatedAt - a.updatedAt);
        this.activeId = '';
        this.drafts.clear();
        this.draftFiles.clear();
        this.bump();
        this.saveNow();
    }
    private sortSessions(): void {
        this.sessions.sort((a: Session, b: Session) => b.updatedAt - a.updatedAt);
    }
    groups(now: number): SessionGroup[] {
        const groups: SessionGroup[] = [];
        const day: number = 86400000;
        for (let i = 0; i < this.sessions.length; i++) {
            const session = this.sessions[i];
            const diff = Math.floor((now - this.startOfDay(session.updatedAt)) / day);
            let key = '';
            let label = '';
            if (diff <= 0) {
                key = 'today';
                label = I18n.t('today');
            }
            else if (diff <= 1) {
                key = 'yesterday';
                label = I18n.t('yesterday');
            }
            else if (diff < 7) {
                key = '7d';
                label = I18n.t('sevenDays');
            }
            else if (diff < 30) {
                key = '30d';
                label = I18n.t('thirtyDays');
            }
            else {
                const date = new Date(session.updatedAt);
                const month = date.getMonth() + 1;
                key = `${date.getFullYear()}-${month}`;
                label = key;
            }
            let group: SessionGroup | null = groups.length > 0 ? groups[groups.length - 1] : null;
            if (group === null || group.key !== key) {
                group = { key: key, label: label, sessions: [] };
                groups.push(group);
            }
            group.sessions.push(session);
        }
        return groups;
    }
    private startOfDay(time: number): number {
        const date = new Date(time);
        date.setHours(0, 0, 0, 0);
        return date.getTime();
    }
    // ---------------------------------------------------------------------------
    // Sending and branching
    // ---------------------------------------------------------------------------
    private createSession(): Session {
        const now = Date.now();
        const session: Session = {
            id: `s_${now}_${Math.floor(Math.random() * 100000)}`,
            title: '',
            createdAt: now,
            updatedAt: now,
            rootMessageId: '',
            messages: []
        };
        this.sessions.unshift(session);
        this.activeId = session.id;
        return session;
    }
    private reminder(): string {
        const settings = SettingsStore.get();
        const date = new Date();
        const weekdaysZh: string[] = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
        const weekdaysEn: string[] = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const weekday = settings.locale === LocaleValue.ZH ? weekdaysZh[date.getDay()] : weekdaysEn[date.getDay()];
        const y = date.getFullYear();
        const m = date.getMonth() + 1 < 10 ? `0${date.getMonth() + 1}` : `${date.getMonth() + 1}`;
        const d = date.getDate() < 10 ? `0${date.getDate()}` : `${date.getDate()}`;
        let location = '';
        if (settings.location !== null) {
            location = this.locationName(settings.location.region);
        }
        const lang = settings.locale === LocaleValue.ZH ? '中文' : 'English';
        return `${y}-${m}-${d},${weekday},${location},Web,${lang}`;
    }
    private locationName(region: string): string {
        const zh = I18n.isZh();
        if (region === 'CN') {
            return zh ? '中国' : 'China';
        }
        if (region === 'US') {
            return zh ? '美国' : 'United States';
        }
        if (region === 'JP') {
            return zh ? '日本' : 'Japan';
        }
        if (region === 'DE') {
            return zh ? '德国' : 'Germany';
        }
        if (region === 'GB') {
            return zh ? '英国' : 'United Kingdom';
        }
        if (region === 'SG') {
            return zh ? '新加坡' : 'Singapore';
        }
        return region;
    }
    canSend(): boolean {
        const text = this.getDraftText().trim();
        return (text.length > 0 || this.getDraftFiles().length > 0) && !this.isStreaming();
    }
    async sendMessage(): Promise<boolean> {
        if (this.isStreaming()) {
            return false;
        }
        const text = this.getDraftText().trim();
        const files = this.getDraftFiles();
        if (text.length === 0 && files.length === 0) {
            return false;
        }
        if (SettingsStore.get().apiKey.length === 0) {
            this.toast(I18n.t('apiKeyRequired'));
            return false;
        }
        await this.ensureUploaded(files);
        let session: Session | null = this.activeSession();
        if (session === null) {
            session = this.createSession();
        }
        const target = session;
        const path = ChatTree.visible(target);
        const parentId = path.length > 0 ? path[path.length - 1].id : '';
        const now = Date.now();
        const question = ModelFactory.newUser(`m_${now}_u`, parentId, text, files, now);
        const reply = ModelFactory.newAssistant(`m_${now}_a`, question.id, now + 1, MODEL_DEFAULT, SettingsStore.get().thinking, SettingsStore.get().search, this.reminder());
        reply.requestStartedAt = now;
        ChatTree.appendBranch(target, parentId, [question, reply]);
        this.activeId = target.id;
        this.drafts.delete(this.activeId);
        this.draftFiles.delete(this.activeId);
        this.drafts.delete(KEY_NEW);
        this.draftFiles.delete(KEY_NEW);
        this.bump();
        this.scheduleSave();
        this.startStream(target, path, question, reply, null);
        return true;
    }
    private async ensureUploaded(files: FileAttachment[]): Promise<void> {
        const key = SettingsStore.get().apiKey;
        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            if (file.serverId.length > 0) {
                continue;
            }
            if (key.length === 0 || file.localPath.length === 0) {
                continue;
            }
            file.uploadState = UploadState.UPLOADING;
            this.bump();
            try {
                const serverId = await DeepSeekApi.uploadFile(key, file.localPath, file.name, file.mimeType, this.purposeOf(file));
                file.serverId = serverId;
                file.uploadState = UploadState.DONE;
            }
            catch (e) {
                file.uploadState = UploadState.ERROR;
                file.uploadError = I18n.t('uploadFileStatusFailed');
            }
            this.bump();
        }
    }
    private startStream(session: Session, history: ChatMessage[], question: ChatMessage, reply: ChatMessage, prefix: ChatMessage | null): void {
        const apiKey = SettingsStore.get().apiKey;
        const withTitle = session.title.length === 0;
        const thinking = prefix !== null ? prefix.thinkingEnabled : reply.thinkingEnabled;
        const search = prefix !== null ? prefix.searchEnabled : reply.searchEnabled;
        const reminder = prefix !== null ? prefix.latestReminder : reply.latestReminder;
        const request = RequestBuilder.build(history, question, prefix, thinking, search, reminder, withTitle);
        const body = RequestBuilder.toJson(request);
        const hasFiles = RequestBuilder.hasFiles(request);
        reply.status = ReplyStatus.STREAMING;
        this.bump();
        let lastBump = 0;
        let lastSave = 0;
        const blockIndexes = new Map<number, number>();
        const callbacks: StreamCallbacks = {
            onEvent: (event: StreamEvent) => {
                this.applyEvent(session, reply, event, blockIndexes);
                const now = Date.now();
                if (now - lastBump > 50) {
                    lastBump = now;
                    this.bump();
                }
                if (now - lastSave > 2000) {
                    lastSave = now;
                    session.updatedAt = now;
                    this.repo.save(this.sessions);
                }
            },
            onError: (error) => {
                this.streaming.delete(session.id);
                this.settleReply(reply, ReplyStatus.ERROR, error.message, error.kind, error.status);
                session.updatedAt = Date.now();
                this.sortSessions();
                this.bump();
                this.saveNow();
            },
            onDone: () => {
                this.streaming.delete(session.id);
                this.settleReply(reply, ReplyStatus.DONE, '', '', 0);
                if (session.title.length === 0) {
                    session.title = this.fallbackTitle(session);
                }
                session.updatedAt = Date.now();
                this.sortSessions();
                this.bump();
                this.saveNow();
            }
        };
        const handle = DeepSeekApi.streamMessage(apiKey, body, hasFiles, callbacks);
        this.streaming.set(session.id, handle);
        this.bump();
    }
    private fallbackTitle(session: Session): string {
        const path = ChatTree.visible(session);
        for (let i = 0; i < path.length; i++) {
            if (path[i].role === 'user' && path[i].content.trim().length > 0) {
                let title = path[i].content.trim().replace(/[\r\n]+/g, ' ');
                if (title.length > 30) {
                    title = `${title.substring(0, 30)}…`;
                }
                return title;
            }
        }
        return I18n.t('untitledChat');
    }
    private settleReply(reply: ChatMessage, status: string, errorMessage: string, errorKind: string, errorStatus: number): void {
        reply.status = status;
        reply.errorMessage = errorMessage;
        reply.errorKind = errorKind;
        reply.errorStatus = errorStatus;
        const now = Date.now();
        for (let i = 0; i < reply.blocks.length; i++) {
            const block = reply.blocks[i];
            if (block.type === 'thinking' && block.endedAt !== undefined && block.endedAt === 0) {
                block.endedAt = now;
            }
        }
        if (status === ReplyStatus.DONE && reply.stopReason === 'refusal') {
            const kept: ReplyBlock[] = [];
            for (let i = 0; i < reply.blocks.length; i++) {
                const block = reply.blocks[i];
                if (block.type !== 'text' && block.type !== 'thinking') {
                    kept.push(block);
                }
            }
            reply.blocks = kept;
        }
    }
    private errorLabel(message: string, kind: string, status: number): string {
        if (kind === 'network') {
            return I18n.t('commonNetworkErrorToast');
        }
        if (status === 401 || status === 403) {
            return I18n.t('replyInvalidApiKey');
        }
        if (status === 402) {
            return I18n.t('replyInsufficientBalance');
        }
        if (status === 429) {
            return I18n.t('replyRateLimited');
        }
        if (status >= 500) {
            return I18n.t('completionServerBusyToast');
        }
        if (message.length > 0) {
            return message;
        }
        return I18n.t('unknownError');
    }
    private applyEvent(session: Session, reply: ChatMessage, event: StreamEvent, blockIndexes: Map<number, number>): void {
        if (event.type === 'message_start') {
            if (event.message !== undefined && event.message.usage !== undefined) {
                this.updateUsage(reply, event.message.usage);
            }
            return;
        }
        if (event.type === 'content_block_start') {
            if (event.index === undefined || event.content_block === undefined) {
                return;
            }
            const block = this.convertBlock(event.content_block, Date.now());
            if (block === null) {
                return;
            }
            blockIndexes.set(event.index, reply.blocks.length);
            reply.blocks.push(block);
            return;
        }
        if (event.type === 'content_block_delta') {
            if (event.index === undefined || event.delta === undefined) {
                return;
            }
            const targetIndex = blockIndexes.get(event.index);
            if (targetIndex === undefined) {
                return;
            }
            const block = reply.blocks[targetIndex];
            const delta = event.delta;
            if (delta.type === 'text_delta' && block.type === 'text') {
                block.text = `${block.text !== undefined ? block.text : ''}${delta.text !== undefined ? delta.text : ''}`;
            }
            else if (delta.type === 'thinking_delta' && block.type === 'thinking') {
                block.thinking = `${block.thinking !== undefined ? block.thinking : ''}${delta.thinking !== undefined ? delta.thinking : ''}`;
            }
            else if (delta.type === 'signature_delta' && block.type === 'thinking') {
                block.signature = `${block.signature !== undefined ? block.signature : ''}${delta.signature !== undefined ? delta.signature : ''}`;
            }
            else if (delta.type === 'citations_delta' && block.type === 'text' && delta.citation !== undefined) {
                if (block.citations === undefined) {
                    block.citations = [];
                }
                block.citations.push({
                    url: delta.citation.url !== undefined ? delta.citation.url : '',
                    title: delta.citation.title !== undefined ? delta.citation.title : '',
                    citedText: delta.citation.cited_text !== undefined ? delta.citation.cited_text : ''
                });
            }
            return;
        }
        if (event.type === 'content_block_stop') {
            if (event.index === undefined) {
                return;
            }
            const target = blockIndexes.get(event.index);
            if (target !== undefined) {
                const block = reply.blocks[target];
                if (block.type === 'thinking' && block.endedAt === 0) {
                    block.endedAt = Date.now();
                }
                blockIndexes.delete(event.index);
            }
            return;
        }
        if (event.type === 'message_delta') {
            if (event.delta !== undefined) {
                if (event.delta.stop_reason !== undefined) {
                    reply.stopReason = event.delta.stop_reason;
                }
                if (event.delta.title !== undefined && event.delta.title.length > 0) {
                    session.title = event.delta.title;
                    this.bump();
                }
            }
            if (event.usage !== undefined) {
                this.updateUsage(reply, event.usage);
            }
        }
    }
    private updateUsage(reply: ChatMessage, usage: StreamUsage): void {
        reply.usage.inputTokens = usage.input_tokens !== undefined ? usage.input_tokens : reply.usage.inputTokens;
        reply.usage.outputTokens = usage.output_tokens !== undefined ? usage.output_tokens : reply.usage.outputTokens;
        reply.usage.cacheReadTokens = usage.cache_read_input_tokens !== undefined
            ? usage.cache_read_input_tokens : reply.usage.cacheReadTokens;
        if (usage.output_tokens_details !== undefined &&
            usage.output_tokens_details.thinking_tokens !== undefined) {
            reply.usage.thinkingTokens = usage.output_tokens_details.thinking_tokens;
        }
    }
    private convertBlock(block: StreamContentBlock, now: number): ReplyBlock | null {
        if (block.type === 'text') {
            return { type: 'text', text: block.text !== undefined ? block.text : '', citations: [] };
        }
        if (block.type === 'thinking') {
            return {
                type: 'thinking',
                thinking: block.thinking !== undefined ? block.thinking : '',
                signature: block.signature !== undefined ? block.signature : '',
                startedAt: now,
                endedAt: 0
            };
        }
        if (block.type === 'server_tool_use') {
            let action = '';
            let queries: string[] = [];
            let url = '';
            let pattern = '';
            if (block.input !== undefined) {
                action = block.input.action !== undefined ? block.input.action : '';
                queries = block.input.queries !== undefined ? block.input.queries : [];
                url = block.input.url !== undefined ? block.input.url : '';
                pattern = block.input.pattern !== undefined ? block.input.pattern : '';
            }
            return {
                type: 'server_tool_use',
                id: block.id !== undefined ? block.id : '',
                name: block.name !== undefined ? block.name : '',
                action: action,
                kind: block.kind !== undefined ? block.kind : '',
                queries: queries,
                url: url,
                pattern: pattern
            };
        }
        if (block.type === 'web_search_tool_result') {
            const items: SearchResultItem[] = [];
            let errorCode = '';
            if (block.content !== undefined && Array.isArray(block.content)) {
                const list = block.content as StreamBlockContent[];
                for (let i = 0; i < list.length; i++) {
                    const item = list[i];
                    if (item.type === 'web_search_tool_result_error') {
                        errorCode = item.error_code !== undefined ? item.error_code : 'unavailable';
                    }
                    else if (item.type === 'web_search_result') {
                        items.push({
                            title: item.title !== undefined ? item.title : '',
                            url: item.url !== undefined ? item.url : '',
                            snippet: item.snippet !== undefined ? item.snippet : '',
                            siteName: item.site_name !== undefined ? item.site_name : '',
                            siteIcon: item.site_icon !== undefined ? item.site_icon : '',
                            pageAge: item.page_age !== undefined ? item.page_age : '',
                            imageUrl: item.image_url !== undefined ? item.image_url : ''
                        });
                    }
                }
            }
            return {
                type: 'web_search_tool_result',
                toolUseId: block.tool_use_id !== undefined ? block.tool_use_id : '',
                kind: block.kind !== undefined ? block.kind : '',
                results: items,
                errorCode: errorCode
            };
        }
        if (block.type === 'web_fetch_tool_result') {
            let errorCode = '';
            let url = '';
            let title = '';
            let publishedAt = '';
            if (block.content !== undefined && !Array.isArray(block.content)) {
                const content = block.content as StreamBlockContent;
                if (content.type === 'web_fetch_tool_result_error') {
                    errorCode = content.error_code !== undefined ? content.error_code : 'unavailable';
                }
                else {
                    url = content.url !== undefined ? content.url : '';
                    publishedAt = content.published_at !== undefined ? content.published_at : '';
                    if (content.content !== undefined && content.content.title !== undefined) {
                        title = content.content.title;
                    }
                }
            }
            return {
                type: 'web_fetch_tool_result',
                toolUseId: block.tool_use_id !== undefined ? block.tool_use_id : '',
                kind: block.kind !== undefined ? block.kind : '',
                url: url,
                title: title,
                publishedAt: publishedAt,
                signature: block.signature !== undefined ? block.signature : '',
                errorCode: errorCode
            };
        }
        return null;
    }
    // ---------------------------------------------------------------------------
    // Stop, regenerate, edit, continue, branch switching
    // ---------------------------------------------------------------------------
    stopReply(sessionId?: string): void {
        const id = sessionId !== undefined ? sessionId : this.activeId;
        if (id.length === 0) {
            return;
        }
        const handle = this.streaming.get(id);
        if (handle === undefined) {
            return;
        }
        handle.cancel();
        this.streaming.delete(id);
        const session = this.sessionById(id);
        if (session !== null) {
            const path = ChatTree.visible(session);
            if (path.length > 0) {
                const last = path[path.length - 1];
                if (last.role === 'assistant') {
                    this.settleReply(last, ReplyStatus.STOPPED, '', '', 0);
                }
            }
            session.updatedAt = Date.now();
            this.sortSessions();
        }
        this.bump();
        this.saveNow();
    }
    regenerateReply(messageId: string): boolean {
        if (this.isStreaming()) {
            return false;
        }
        const session = this.activeSession();
        if (session === null) {
            return false;
        }
        const target = ChatTree.find(session, messageId);
        if (target === undefined || target.role !== 'assistant') {
            return false;
        }
        const parent = ChatTree.find(session, target.parentId);
        if (parent === undefined) {
            return false;
        }
        const history = ChatTree.pathBefore(session, parent.id);
        const now = Date.now();
        const reply = ModelFactory.newAssistant(`m_${now}_a`, parent.id, now, target.model, target.thinkingEnabled, target.searchEnabled, this.reminder());
        reply.requestStartedAt = now;
        ChatTree.appendBranch(session, parent.id, [reply]);
        this.bump();
        this.scheduleSave();
        this.startStream(session, history, parent, reply, null);
        return true;
    }
    continueReply(messageId: string): boolean {
        if (this.isStreaming()) {
            return false;
        }
        const session = this.activeSession();
        if (session === null) {
            return false;
        }
        const target = ChatTree.find(session, messageId);
        if (target === undefined || target.role !== 'assistant') {
            return false;
        }
        const parent = ChatTree.find(session, target.parentId);
        if (parent === undefined) {
            return false;
        }
        const history = ChatTree.pathBefore(session, parent.id);
        target.status = ReplyStatus.STREAMING;
        target.requestStartedAt = Date.now();
        this.bump();
        this.startStream(session, history, parent, target, target);
        return true;
    }
    editMessage(messageId: string, content: string): boolean {
        if (this.isStreaming()) {
            return false;
        }
        const session = this.activeSession();
        if (session === null) {
            return false;
        }
        const old = ChatTree.find(session, messageId);
        if (old === undefined || old.role !== 'user' || content.trim().length === 0) {
            return false;
        }
        const parentId = old.parentId;
        const history = ChatTree.pathBefore(session, old.id);
        const now = Date.now();
        const question = ModelFactory.newUser(`m_${now}_u`, parentId, content.trim(), old.files.slice(), now);
        const reply = ModelFactory.newAssistant(`m_${now}_a`, question.id, now + 1, MODEL_DEFAULT, SettingsStore.get().thinking, SettingsStore.get().search, this.reminder());
        reply.requestStartedAt = now;
        ChatTree.appendBranch(session, parentId, [question, reply]);
        this.bump();
        this.scheduleSave();
        this.startStream(session, history, question, reply, null);
        return true;
    }
    selectVersion(messageId: string): boolean {
        if (this.isStreaming()) {
            return false;
        }
        const session = this.activeSession();
        if (session === null) {
            return false;
        }
        const ok = ChatTree.selectVersion(session, messageId);
        if (ok) {
            this.bump();
            this.scheduleSave();
        }
        return ok;
    }
    setThinking(value: boolean): void {
        void SettingsStore.get().setThinking(value);
        this.bump();
    }
    setSearch(value: boolean): void {
        void SettingsStore.get().setSearch(value);
        this.bump();
    }
    private toast(message: string): void {
        AppStorage.setOrCreate<string>('toastMessage', message);
        AppStorage.setOrCreate<number>('toastId', Date.now());
    }
}
