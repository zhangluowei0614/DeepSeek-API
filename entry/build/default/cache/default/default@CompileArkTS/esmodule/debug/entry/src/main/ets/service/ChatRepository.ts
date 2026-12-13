import fs from "@ohos:file.fs";
import fileUri from "@ohos:file.fileuri";
import type common from "@ohos:app.ability.common";
import { ModelFactory, ModelNormalizer, APP_DATA_VERSION } from "@normalized:N&&&entry/src/main/ets/model/Models&";
import type { ChatDataFile, FileAttachment, Session } from "@normalized:N&&&entry/src/main/ets/model/Models&";
const DATA_FILE: string = 'chat-data.json';
const ATTACHMENTS_DIR: string = 'attachments';
export class ChatRepository {
    private static instance: ChatRepository | null = null;
    private baseDir: string = '';
    private attachmentsDir: string = '';
    private dataPath: string = '';
    private ready: boolean = false;
    static get(): ChatRepository {
        if (ChatRepository.instance === null) {
            ChatRepository.instance = new ChatRepository();
        }
        return ChatRepository.instance;
    }
    initialize(context: common.UIAbilityContext): void {
        if (this.ready) {
            return;
        }
        this.baseDir = context.filesDir;
        this.attachmentsDir = `${this.baseDir}/${ATTACHMENTS_DIR}`;
        this.dataPath = `${this.baseDir}/${DATA_FILE}`;
        try {
            if (!fs.accessSync(this.attachmentsDir)) {
                fs.mkdirSync(this.attachmentsDir, true);
            }
        }
        catch (e) {
            // Directory may already exist.
        }
        this.ready = true;
    }
    isReady(): boolean {
        return this.ready;
    }
    load(): Session[] {
        if (!this.ready) {
            return [];
        }
        try {
            if (!fs.accessSync(this.dataPath)) {
                return [];
            }
            const text = fs.readTextSync(this.dataPath);
            if (text.length === 0) {
                return [];
            }
            const parsed = JSON.parse(text) as ChatDataFile;
            if (parsed.sessions === undefined || parsed.sessions === null) {
                return [];
            }
            const sessions: Session[] = [];
            for (let i = 0; i < parsed.sessions.length; i++) {
                sessions.push(ModelNormalizer.session(parsed.sessions[i]));
            }
            return sessions;
        }
        catch (e) {
            return [];
        }
    }
    save(sessions: Session[]): boolean {
        if (!this.ready) {
            return false;
        }
        try {
            const data: ChatDataFile = { version: APP_DATA_VERSION, sessions: sessions };
            const text = JSON.stringify(data);
            const tempPath = `${this.dataPath}.tmp`;
            const file = fs.openSync(tempPath, fs.OpenMode.CREATE | fs.OpenMode.WRITE_ONLY |
                fs.OpenMode.TRUNC);
            fs.writeSync(file.fd, text);
            fs.closeSync(file);
            if (fs.accessSync(this.dataPath)) {
                fs.unlinkSync(this.dataPath);
            }
            fs.renameSync(tempPath, this.dataPath);
            return true;
        }
        catch (e) {
            return false;
        }
    }
    sanitizeName(name: string): string {
        let result = name.replace(/[\\/:*?"<>|]/g, '_').trim();
        if (result.length === 0) {
            result = 'file';
        }
        if (result.length > 80) {
            result = result.substring(0, 80);
        }
        return result;
    }
    extensionOf(name: string): string {
        const dot = name.lastIndexOf('.');
        if (dot <= 0 || dot === name.length - 1) {
            return '';
        }
        return name.substring(dot + 1).toLowerCase();
    }
    mimeOf(name: string): string {
        const ext = this.extensionOf(name);
        if (ext === 'png') {
            return 'image/png';
        }
        if (ext === 'jpg' || ext === 'jpeg') {
            return 'image/jpeg';
        }
        if (ext === 'gif') {
            return 'image/gif';
        }
        if (ext === 'webp') {
            return 'image/webp';
        }
        if (ext === 'bmp') {
            return 'image/bmp';
        }
        if (ext === 'heic' || ext === 'heif') {
            return 'image/heic';
        }
        if (ext === 'pdf') {
            return 'application/pdf';
        }
        if (ext === 'doc') {
            return 'application/msword';
        }
        if (ext === 'docx') {
            return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
        }
        if (ext === 'ppt') {
            return 'application/vnd.ms-powerpoint';
        }
        if (ext === 'pptx') {
            return 'application/vnd.openxmlformats-officedocument.presentationml.presentation';
        }
        if (ext === 'xls') {
            return 'application/vnd.ms-excel';
        }
        if (ext === 'xlsx') {
            return 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
        }
        if (ext === 'txt') {
            return 'text/plain';
        }
        if (ext === 'md') {
            return 'text/markdown';
        }
        if (ext === 'json') {
            return 'application/json';
        }
        if (ext === 'csv') {
            return 'text/csv';
        }
        if (ext === 'zip') {
            return 'application/zip';
        }
        return 'application/octet-stream';
    }
    isImageName(name: string): boolean {
        const ext = this.extensionOf(name);
        return ext === 'png' || ext === 'jpg' || ext === 'jpeg' || ext === 'gif' ||
            ext === 'webp' || ext === 'bmp' || ext === 'heic' || ext === 'heif';
    }
    /** Copies a picker URI into the app sandbox and returns local attachment metadata. */
    async copyPickedFile(uri: string, name: string, id: string): Promise<FileAttachment> {
        if (!this.ready) {
            throw new Error('Repository not initialized');
        }
        const ext = this.extensionOf(name);
        const suffix = ext.length > 0 ? `.${ext}` : '';
        const dest = `${this.attachmentsDir}/${id}${suffix}`;
        const source = fs.openSync(uri, fs.OpenMode.READ_ONLY);
        let size = 0;
        try {
            const stat = fs.statSync(source.fd);
            size = stat.size;
            fs.copyFileSync(source.fd, dest);
        }
        finally {
            fs.closeSync(source);
        }
        const mime = this.mimeOf(name);
        return ModelFactory.newAttachment(id, name, size, this.isImageName(name), mime, dest);
    }
    /** Copies an extracted/imported file into the managed attachment directory. */
    copyIntoAttachments(sourcePath: string, id: string, fileName: string): string {
        const ext = this.extensionOf(fileName);
        const suffix = ext.length > 0 ? `.${ext}` : '';
        const dest = `${this.attachmentsDir}/${id}${suffix}`;
        try {
            fs.copyFileSync(sourcePath, dest);
            return dest;
        }
        catch (e) {
            return '';
        }
    }
    /** Saves raw bytes as an attachment (e.g. generated export content). */
    writeManagedFile(id: string, fileName: string, data: string): string {
        const dest = `${this.attachmentsDir}/${id}_${this.sanitizeName(fileName)}`;
        const file = fs.openSync(dest, fs.OpenMode.CREATE | fs.OpenMode.WRITE_ONLY | fs.OpenMode.TRUNC);
        fs.writeSync(file.fd, data);
        fs.closeSync(file);
        return dest;
    }
    saveBuffer(id: string, fileName: string, buffer: ArrayBuffer): string {
        const dest = `${this.attachmentsDir}/${id}_${this.sanitizeName(fileName)}`;
        const file = fs.openSync(dest, fs.OpenMode.CREATE | fs.OpenMode.WRITE_ONLY | fs.OpenMode.TRUNC);
        fs.writeSync(file.fd, buffer);
        fs.closeSync(file);
        return dest;
    }
    fileUriFor(path: string): string {
        if (path.length === 0) {
            return '';
        }
        try {
            return fileUri.getUriFromPath(path);
        }
        catch (e) {
            return path;
        }
    }
    attachmentExists(path: string): boolean {
        if (path.length === 0) {
            return false;
        }
        try {
            return fs.accessSync(path);
        }
        catch (e) {
            return false;
        }
    }
    deleteAttachment(path: string): void {
        if (path.length === 0) {
            return;
        }
        try {
            if (fs.accessSync(path)) {
                fs.unlinkSync(path);
            }
        }
        catch (e) {
            // Ignore missing files.
        }
    }
    clearAttachments(): void {
        try {
            if (fs.accessSync(this.attachmentsDir)) {
                fs.rmdirSync(this.attachmentsDir);
            }
            fs.mkdirSync(this.attachmentsDir, true);
        }
        catch (e) {
            // Ignore cleanup failures.
        }
    }
    readBytes(path: string): ArrayBuffer | null {
        try {
            const file = fs.openSync(path, fs.OpenMode.READ_ONLY);
            const stat = fs.statSync(file.fd);
            const buffer = new ArrayBuffer(stat.size);
            fs.readSync(file.fd, buffer);
            fs.closeSync(file);
            return buffer;
        }
        catch (e) {
            return null;
        }
    }
    readText(path: string): string {
        try {
            return fs.readTextSync(path);
        }
        catch (e) {
            return '';
        }
    }
    /** Creates a path in cache dir for temp archives/audio. */
    tempPath(context: common.UIAbilityContext, name: string): string {
        return `${context.cacheDir}/${name}`;
    }
    basePath(): string {
        return this.baseDir;
    }
    attachmentsPath(): string {
        return this.attachmentsDir;
    }
}
