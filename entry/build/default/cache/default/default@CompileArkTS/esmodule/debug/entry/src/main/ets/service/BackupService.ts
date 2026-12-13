import zlib from "@ohos:zlib";
import picker from "@ohos:file.picker";
import fs from "@ohos:file.fs";
import type common from "@ohos:app.ability.common";
import { AppRuntime } from "@normalized:N&&&entry/src/main/ets/core/AppRuntime&";
import { ChatRepository } from "@normalized:N&&&entry/src/main/ets/service/ChatRepository&";
import { ChatStore } from "@normalized:N&&&entry/src/main/ets/service/ChatStore&";
import { ModelFactory, ModelNormalizer, ReplyStatus } from "@normalized:N&&&entry/src/main/ets/model/Models&";
import type { ChatDataFile, ChatMessage, FileAttachment, ReplyBlock, SearchResultItem, Session } from "@normalized:N&&&entry/src/main/ets/model/Models&";
interface DsFragmentFile {
    id?: string;
    file_name?: string;
    file_size?: number;
    export_path?: string | null;
    is_image?: boolean;
}
interface DsSearchResult {
    url?: string;
    title?: string;
    snippet?: string;
    published_at?: string | null;
    site_name?: string | null;
    site_icon?: string | null;
}
interface DsFragment {
    type?: string;
    content?: string;
    elapsed_secs?: number | null;
    files?: DsFragmentFile[];
    queries?: string[];
    results?: DsSearchResult[];
    status?: string;
}
interface DsMessage {
    id?: number;
    parent_id?: number | null;
    role?: string;
    status?: string;
    thinking_enabled?: boolean;
    search_enabled?: boolean;
    inserted_at?: string;
    fragments?: DsFragment[];
}
interface DsSession {
    id?: string;
    title?: string | null;
    current_message_id?: number;
    inserted_at?: string;
    updated_at?: string;
    messages?: DsMessage[];
}
interface DsManifest {
    export_format_version?: number;
}
export class BackupService {
    private static timestamp(): number {
        return Date.now();
    }
    private static dateString(): string {
        const date = new Date();
        const month = date.getMonth() + 1 < 10 ? `0${date.getMonth() + 1}` : `${date.getMonth() + 1}`;
        const day = date.getDate() < 10 ? `0${date.getDate()}` : `${date.getDate()}`;
        return `${date.getFullYear()}-${month}-${day}`;
    }
    private static sanitize(name: string): string {
        return name.replace(/[\\/:*?"<>|]/g, '_');
    }
    private static writeText(path: string, text: string): void {
        const file = fs.openSync(path, fs.OpenMode.CREATE | fs.OpenMode.WRITE_ONLY | fs.OpenMode.TRUNC);
        fs.writeSync(file.fd, text);
        fs.closeSync(file);
    }
    /** Exports all chats and locally available images into a ZIP selected by the user. */
    static async exportAll(): Promise<boolean> {
        const ctx = AppRuntime.ctx() as common.UIAbilityContext;
        const repo = ChatRepository.get();
        const tmp = `${ctx.cacheDir}/deepseek_export_${BackupService.timestamp()}`;
        try {
            if (fs.accessSync(tmp)) {
                fs.rmdirSync(tmp);
            }
        }
        catch (e) {
            // no stale directory
        }
        fs.mkdirSync(tmp, true);
        const imagesDir = `${tmp}/images`;
        fs.mkdirSync(imagesDir, true);
        const store = ChatStore.get();
        const cloned = JSON.parse(JSON.stringify(store.sessions)) as Session[];
        for (let i = 0; i < cloned.length; i++) {
            const messages = cloned[i].messages;
            for (let j = 0; j < messages.length; j++) {
                const files = messages[j].files;
                for (let k = 0; k < files.length; k++) {
                    const file = files[k];
                    if (!file.isImage || file.localPath.length === 0 || !repo.attachmentExists(file.localPath)) {
                        continue;
                    }
                    const name = `${file.id}_${BackupService.sanitize(file.name)}`;
                    const dest = `${imagesDir}/${name}`;
                    try {
                        fs.copyFileSync(file.localPath, dest);
                        file.localPath = `images/${name}`;
                        file.uploadState = 'idle';
                        file.serverId = '';
                    }
                    catch (e) {
                        file.localPath = '';
                    }
                }
            }
        }
        const chatData: ChatDataFile = { version: 1, sessions: cloned };
        BackupService.writeText(`${tmp}/chats.json`, JSON.stringify(chatData));
        const zipPath = `${ctx.cacheDir}/deepseek_data-${BackupService.dateString()}.zip`;
        const zipOptions: zlib.Options = {
            level: zlib.CompressLevel.COMPRESS_LEVEL_DEFAULT_COMPRESSION,
            keepTopLevelFolder: false
        };
        await zlib.compressFile(tmp, zipPath, zipOptions);
        const documentPicker = new picker.DocumentViewPicker(ctx);
        const saveOptions = new picker.DocumentSaveOptions();
        saveOptions.newFileNames = [`deepseek_data-${BackupService.dateString()}.zip`];
        saveOptions.fileSuffixChoices = ['ZIP|.zip'];
        const uris = await documentPicker.save(saveOptions);
        if (uris.length === 0) {
            return false;
        }
        const source = fs.openSync(zipPath, fs.OpenMode.READ_ONLY);
        const dest = fs.openSync(uris[0], fs.OpenMode.CREATE | fs.OpenMode.WRITE_ONLY | fs.OpenMode.TRUNC);
        try {
            fs.copyFileSync(source.fd, dest.fd);
        }
        finally {
            fs.closeSync(source.fd);
            fs.closeSync(dest.fd);
        }
        return true;
    }
    /** Returns imported chat count, or -1 when the user cancelled the picker. */
    static async importHistory(): Promise<number> {
        const ctx = AppRuntime.ctx() as common.UIAbilityContext;
        const documentPicker = new picker.DocumentViewPicker(ctx);
        const selectOptions = new picker.DocumentSelectOptions();
        selectOptions.maxSelectNumber = 1;
        selectOptions.fileSuffixFilters = ['DeepSeek history ZIP|.zip'];
        const uris = await documentPicker.select(selectOptions);
        if (uris.length === 0) {
            return -1;
        }
        const cacheZip = `${ctx.cacheDir}/deepseek_import_${BackupService.timestamp()}.zip`;
        const source = fs.openSync(uris[0], fs.OpenMode.READ_ONLY);
        const dest = fs.openSync(cacheZip, fs.OpenMode.CREATE | fs.OpenMode.WRITE_ONLY | fs.OpenMode.TRUNC);
        try {
            fs.copyFileSync(source.fd, dest.fd);
        }
        finally {
            fs.closeSync(source.fd);
            fs.closeSync(dest.fd);
        }
        const outDir = `${ctx.cacheDir}/deepseek_import_${BackupService.timestamp()}`;
        fs.mkdirSync(outDir, true);
        const options: zlib.Options = {};
        await zlib.decompressFile(cacheZip, outDir, options);
        const chatsPath = BackupService.findFile(outDir, 'chats.json', 0);
        if (chatsPath.length > 0) {
            const text = fs.readTextSync(chatsPath);
            const data = JSON.parse(text) as ChatDataFile;
            if (data.sessions === undefined || data.sessions === null) {
                throw new Error('Invalid archive');
            }
            const baseDir = BackupService.parentOf(chatsPath);
            const sessions: Session[] = [];
            for (let i = 0; i < data.sessions.length; i++) {
                sessions.push(BackupService.restoreSession(ModelNormalizer.session(data.sessions[i]), baseDir));
            }
            ChatStore.get().replaceSessions(sessions);
            return sessions.length;
        }
        const manifestPath = BackupService.findFile(outDir, 'manifest.json', 0);
        if (manifestPath.length > 0) {
            const archiveRoot = BackupService.parentOf(manifestPath);
            const sessions = BackupService.importDeepSeek(archiveRoot);
            if (sessions.length > 0) {
                ChatStore.get().replaceSessions(sessions);
            }
            return sessions.length;
        }
        throw new Error('Unrecognized archive');
    }
    private static parentOf(path: string): string {
        const index = path.lastIndexOf('/');
        return index > 0 ? path.substring(0, index) : path;
    }
    private static findFile(dir: string, fileName: string, depth: number): string {
        if (depth > 5) {
            return '';
        }
        let names: string[] = [];
        try {
            names = fs.listFileSync(dir);
        }
        catch (e) {
            return '';
        }
        for (let i = 0; i < names.length; i++) {
            const full = `${dir}/${names[i]}`;
            if (names[i] === fileName) {
                return full;
            }
            try {
                const stat = fs.statSync(full);
                if (stat.isDirectory()) {
                    const found = BackupService.findFile(full, fileName, depth + 1);
                    if (found.length > 0) {
                        return found;
                    }
                }
            }
            catch (e) {
                // skip unreadable entry
            }
        }
        return '';
    }
    private static restoreSession(session: Session, baseDir: string): Session {
        const repo = ChatRepository.get();
        for (let i = 0; i < session.messages.length; i++) {
            const files = session.messages[i].files;
            for (let j = 0; j < files.length; j++) {
                const file = files[j];
                file.serverId = '';
                file.uploadState = 'idle';
                if (file.localPath.length === 0) {
                    continue;
                }
                let sourcePath = file.localPath;
                if (!sourcePath.startsWith('/') && sourcePath.indexOf(':') < 0) {
                    sourcePath = `${baseDir}/${file.localPath}`;
                }
                if (repo.attachmentExists(sourcePath)) {
                    const copied = repo.copyIntoAttachments(sourcePath, file.id, file.name);
                    file.localPath = copied;
                }
                else {
                    file.localPath = '';
                }
            }
        }
        return session;
    }
    // ---------------------------------------------------------------------------
    // DeepSeek web export (export_format_version 3)
    // ---------------------------------------------------------------------------
    private static importDeepSeek(root: string): Session[] {
        const sessions: Session[] = [];
        let names: string[] = [];
        try {
            names = fs.listFileSync(root);
        }
        catch (e) {
            return sessions;
        }
        for (let i = 0; i < names.length; i++) {
            const full = `${root}/${names[i]}`;
            try {
                const stat = fs.statSync(full);
                if (stat.isDirectory() && names[i].startsWith('chat_sessions')) {
                    BackupService.readDeepSeekFolder(full, root, sessions);
                }
            }
            catch (e) {
                // skip
            }
        }
        return sessions;
    }
    private static readDeepSeekFolder(dir: string, root: string, out: Session[]): void {
        let names: string[] = [];
        try {
            names = fs.listFileSync(dir);
        }
        catch (e) {
            return;
        }
        for (let i = 0; i < names.length; i++) {
            if (!names[i].endsWith('.json')) {
                continue;
            }
            try {
                const text = fs.readTextSync(`${dir}/${names[i]}`);
                const raw = JSON.parse(text) as DsSession;
                const session = BackupService.convertDeepSeekSession(raw, root);
                if (session !== null) {
                    out.push(session);
                }
            }
            catch (e) {
                // skip invalid session
            }
        }
    }
    private static convertTime(value: string | undefined): number {
        if (value === undefined || value.length === 0) {
            return Date.now();
        }
        const parsed = Date.parse(value);
        return Number.isNaN(parsed) ? Date.now() : parsed;
    }
    private static convertDeepSeekSession(raw: DsSession, root: string): Session | null {
        if (raw.id === undefined || raw.messages === undefined) {
            return null;
        }
        const sid = raw.id;
        const repo = ChatRepository.get();
        const createdAt = BackupService.convertTime(raw.inserted_at);
        const updatedAt = BackupService.convertTime(raw.updated_at);
        const messages: ChatMessage[] = [];
        const byNumber = new Map<number, ChatMessage>();
        const order: number[] = [];
        for (let i = 0; i < raw.messages.length; i++) {
            const source = raw.messages[i];
            if (source.id === undefined) {
                continue;
            }
            const id = `ds_${sid}_${source.id}`;
            const parentId = source.parent_id === null || source.parent_id === undefined
                ? '' : `ds_${sid}_${source.parent_id}`;
            const time = BackupService.convertTime(source.inserted_at);
            let message: ChatMessage;
            if (source.role === 'USER') {
                let content = '';
                const files: FileAttachment[] = [];
                const fragments = source.fragments !== undefined ? source.fragments : [];
                for (let j = 0; j < fragments.length; j++) {
                    const fragment = fragments[j];
                    if (fragment.type === 'REQUEST' && fragment.content !== undefined) {
                        content += fragment.content;
                    }
                    else if (fragment.type === 'FILE' && fragment.files !== undefined) {
                        for (let k = 0; k < fragment.files.length; k++) {
                            const f = fragment.files[k];
                            let localPath = '';
                            if (f.export_path !== undefined && f.export_path !== null) {
                                const sourcePath = `${root}/${f.export_path}`;
                                if (repo.attachmentExists(sourcePath)) {
                                    localPath = repo.copyIntoAttachments(sourcePath, `dsfile_${sid}_${f.id !== undefined ? f.id : k}`, f.file_name !== undefined ? f.file_name : 'file');
                                }
                            }
                            files.push({
                                id: `dsfile_${sid}_${f.id !== undefined ? f.id : k}`,
                                serverId: '',
                                name: f.file_name !== undefined ? f.file_name : 'file',
                                size: f.file_size !== undefined ? f.file_size : 0,
                                isImage: f.is_image === true,
                                mimeType: '',
                                localPath: localPath,
                                uploadState: 'idle',
                                uploadError: ''
                            });
                        }
                    }
                }
                message = ModelFactory.newUser(id, parentId, content, files, time);
            }
            else {
                const blocks: ReplyBlock[] = [];
                const fragments = source.fragments !== undefined ? source.fragments : [];
                for (let j = 0; j < fragments.length; j++) {
                    const fragment = fragments[j];
                    if (fragment.type === 'RESPONSE' || fragment.type === 'TEMPLATE_RESPONSE' ||
                        fragment.type === 'TIP' || fragment.type === 'CONTENT_RISK') {
                        blocks.push({ type: 'text', text: fragment.content !== undefined ? fragment.content : '', citations: [] });
                    }
                    else if (fragment.type === 'THINK') {
                        const seconds = fragment.elapsed_secs !== undefined && fragment.elapsed_secs !== null
                            ? fragment.elapsed_secs : 0;
                        blocks.push({
                            type: 'thinking',
                            thinking: fragment.content !== undefined ? fragment.content : '',
                            signature: '',
                            startedAt: time,
                            endedAt: time + seconds * 1000
                        });
                    }
                    else if (fragment.type === 'TOOL_SEARCH') {
                        const toolId = `dstool_${sid}_${source.id}_${j}`;
                        blocks.push({
                            type: 'server_tool_use',
                            id: toolId,
                            name: 'deepseek_web_search',
                            action: 'search',
                            kind: 'search',
                            queries: fragment.queries !== undefined ? fragment.queries : [],
                            url: '',
                            pattern: ''
                        });
                        const results: SearchResultItem[] = [];
                        if (fragment.results !== undefined) {
                            for (let k = 0; k < fragment.results.length; k++) {
                                const r = fragment.results[k];
                                results.push({
                                    title: r.title !== undefined ? r.title : '',
                                    url: r.url !== undefined ? r.url : '',
                                    snippet: r.snippet !== undefined ? r.snippet : '',
                                    siteName: r.site_name !== undefined && r.site_name !== null ? r.site_name : '',
                                    siteIcon: r.site_icon !== undefined && r.site_icon !== null ? r.site_icon : '',
                                    pageAge: r.published_at !== undefined && r.published_at !== null ? r.published_at : '',
                                    imageUrl: ''
                                });
                            }
                        }
                        blocks.push({
                            type: 'web_search_tool_result',
                            toolUseId: toolId,
                            kind: 'search',
                            results: results,
                            errorCode: ''
                        });
                    }
                }
                let status = ReplyStatus.DONE;
                if (source.status === 'WIP' || source.status === 'INCOMPLETE') {
                    status = ReplyStatus.STOPPED;
                }
                else if (source.status === 'FAILED' || source.status === 'CONTEXT_LENGTH_EXCEEDED' ||
                    source.status === 'TIMEOUT') {
                    status = ReplyStatus.ERROR;
                }
                message = ModelFactory.newAssistant(id, parentId, time, 'deepseek-flash', source.thinking_enabled === true, source.search_enabled === true, '');
                message.blocks = blocks;
                message.status = status;
                message.prefix = false;
                if (source.status === 'CONTENT_FILTER') {
                    message.stopReason = 'refusal';
                }
                if (status === ReplyStatus.ERROR) {
                    message.errorKind = 'http';
                    message.errorMessage = '';
                }
            }
            byNumber.set(source.id, message);
            order.push(source.id);
            messages.push(message);
        }
        if (messages.length === 0) {
            return null;
        }
        // Default selections: last child per parent.
        for (let i = 0; i < raw.messages.length; i++) {
            const source = raw.messages[i];
            if (source.id === undefined) {
                continue;
            }
            const parentKey = source.parent_id === null || source.parent_id === undefined ? 0 : source.parent_id;
            let lastSibling: number = -1;
            for (let j = 0; j < raw.messages.length; j++) {
                const candidate = raw.messages[j];
                if (candidate.id === undefined) {
                    continue;
                }
                const candidateParent = candidate.parent_id === null || candidate.parent_id === undefined
                    ? 0 : candidate.parent_id;
                if (candidateParent === parentKey && candidate.id > lastSibling) {
                    lastSibling = candidate.id;
                }
            }
            const msg = byNumber.get(source.id);
            if (msg !== undefined && lastSibling >= 0 && lastSibling !== source.id) {
                msg.selectedChildId = `ds_${sid}_${lastSibling}`;
            }
        }
        // Walk from current_message_id to root, selecting the path.
        let current = raw.current_message_id !== undefined ? byNumber.get(raw.current_message_id) : undefined;
        const seen = new Set<string>();
        while (current !== undefined && !seen.has(current.id)) {
            seen.add(current.id);
            if (current.parentId.length === 0) {
                break;
            }
            const parent = messages.find((m: ChatMessage) => m.id === current?.parentId);
            if (parent === undefined) {
                break;
            }
            parent.selectedChildId = current.id;
            current = parent;
        }
        let rootId = '';
        for (let i = 0; i < messages.length; i++) {
            if (messages[i].parentId.length === 0) {
                rootId = messages[i].id;
                break;
            }
        }
        if (rootId.length === 0) {
            rootId = messages[0].id;
        }
        return {
            id: `ds_session_${sid}`,
            title: raw.title !== undefined && raw.title !== null ? raw.title : '',
            createdAt: createdAt,
            updatedAt: updatedAt,
            rootMessageId: rootId,
            messages: messages
        };
    }
}
