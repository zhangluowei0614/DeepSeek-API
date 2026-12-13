import http from "@ohos:net.http";
import util from "@ohos:util";
import type { BusinessError } from "@ohos:base";
import { I18n } from "@normalized:N&&&entry/src/main/ets/core/I18n&";
import { API_ORIGIN } from "@normalized:N&&&entry/src/main/ets/model/Models&";
import { SseParser } from "@normalized:N&&&entry/src/main/ets/service/SseParser&";
import type { SseEvent } from "@normalized:N&&&entry/src/main/ets/service/SseParser&";
import { StreamEventParser } from "@normalized:N&&&entry/src/main/ets/service/StreamEvents&";
import type { StreamEvent } from "@normalized:N&&&entry/src/main/ets/service/StreamEvents&";
const ANTHROPIC_BASE: string = `${API_ORIGIN}/anthropic/v1`;
const FILES_BETA: string = 'files-api-2025-04-14';
const TOOLS_BASE: string = `${API_ORIGIN}/v1/tools`;
export class ApiException extends Error {
    status: number = 0;
    kind: string = 'http';
    constructor(message: string, status: number, kind: string) {
        super(message);
        this.name = 'ApiException';
        this.status = status;
        this.kind = kind;
    }
    isNetwork(): boolean {
        return this.kind === 'network';
    }
    isUnauthorized(): boolean {
        return this.status === 401 || this.status === 403;
    }
}
export interface FileObjectResponse {
    id?: string;
    filename?: string;
    mime_type?: string;
    size_bytes?: number;
}
export interface AsrResponse {
    text?: string;
}
export interface StreamCallbacks {
    onEvent: (event: StreamEvent) => void;
    onError: (error: ApiException) => void;
    onDone: () => void;
}
export class StreamHandle {
    private request: http.HttpRequest | null = null;
    private finished: boolean = false;
    private cancelled: boolean = false;
    callbacks: StreamCallbacks | null = null;
    setRequest(request: http.HttpRequest): void {
        this.request = request;
    }
    isCancelled(): boolean {
        return this.cancelled;
    }
    isFinished(): boolean {
        return this.finished;
    }
    markFinished(): void {
        this.finished = true;
    }
    cancel(): void {
        this.cancelled = true;
        if (this.request !== null) {
            try {
                this.request.destroy();
            }
            catch (e) {
                // Ignore a request that has already completed.
            }
            this.request = null;
        }
    }
}
export class DeepSeekApi {
    private static headers(apiKey: string, json: boolean, files: boolean): Map<string, string> {
        const map: Map<string, string> = new Map<string, string>();
        map.set('x-api-key', apiKey);
        if (json) {
            map.set('Content-Type', 'application/json');
        }
        if (files) {
            map.set('anthropic-beta', FILES_BETA);
        }
        return map;
    }
    private static headerObject(apiKey: string, json: boolean, files: boolean): Object {
        const header: Record<string, string> = {};
        header['x-api-key'] = apiKey;
        if (json) {
            header['Content-Type'] = 'application/json';
        }
        if (files) {
            header['anthropic-beta'] = FILES_BETA;
        }
        return header;
    }
    private static errorMessage(status: number, body: string): string {
        const envelope = StreamEventParser.parseError(body);
        if (envelope !== null && envelope.error !== undefined && envelope.error.message !== undefined) {
            return envelope.error.message;
        }
        if (body.length > 0 && body.length < 1000) {
            return body;
        }
        return `HTTP ${status}`;
    }
    private static exceptionFrom(status: number, body: string): ApiException {
        return new ApiException(DeepSeekApi.errorMessage(status, body), status, 'http');
    }
    private static networkException(error: Object): ApiException {
        let message: string = '';
        const be = error as BusinessError;
        if (be !== undefined && be.message !== undefined) {
            message = be.message;
        }
        else {
            message = `${error}`;
        }
        return new ApiException(message, 0, 'network');
    }
    /** GET /models: validates a key without spending tokens. */
    static async verifyApiKey(apiKey: string): Promise<void> {
        const request = http.createHttp();
        try {
            const header: Record<string, string> = {};
            header['Authorization'] = `Bearer ${apiKey}`;
            const options: http.HttpRequestOptions = {
                method: http.RequestMethod.GET,
                header: header,
                connectTimeout: 20000,
                readTimeout: 20000,
                usingCache: false,
                expectDataType: http.HttpDataType.STRING
            };
            const response = await request.request(`${API_ORIGIN}/models`, options);
            if (response.responseCode >= 200 && response.responseCode < 300) {
                return;
            }
            const body = typeof response.result === 'string' ? response.result as string : '';
            throw DeepSeekApi.exceptionFrom(response.responseCode, body);
        }
        catch (e) {
            if (e instanceof ApiException) {
                throw e;
            }
            throw DeepSeekApi.networkException(e);
        }
        finally {
            request.destroy();
        }
    }
    /** POST /anthropic/v1/files with multipart form data. */
    static async uploadFile(apiKey: string, localPath: string, fileName: string, mimeType: string, purpose: string): Promise<string> {
        const request = http.createHttp();
        try {
            const multipart: http.MultiFormData[] = [];
            if (purpose.length > 0) {
                const purposePart: http.MultiFormData = {
                    name: 'purpose',
                    contentType: 'text/plain',
                    data: purpose
                };
                multipart.push(purposePart);
            }
            const filePart: http.MultiFormData = {
                name: 'file',
                contentType: mimeType.length > 0 ? mimeType : 'application/octet-stream',
                filePath: localPath,
                remoteFileName: fileName
            };
            multipart.push(filePart);
            const options: http.HttpRequestOptions = {
                method: http.RequestMethod.POST,
                header: DeepSeekApi.headerObject(apiKey, false, true),
                multiFormDataList: multipart,
                connectTimeout: 30000,
                readTimeout: 180000,
                usingCache: false,
                expectDataType: http.HttpDataType.STRING
            };
            const response = await request.request(`${ANTHROPIC_BASE}/files`, options);
            const body = typeof response.result === 'string' ? response.result as string : '';
            if (response.responseCode < 200 || response.responseCode >= 300) {
                throw DeepSeekApi.exceptionFrom(response.responseCode, body);
            }
            const parsed = JSON.parse(body) as FileObjectResponse;
            if (parsed.id === undefined || parsed.id.length === 0) {
                throw new ApiException(I18n.t('unknownError'), response.responseCode, 'protocol');
            }
            return parsed.id;
        }
        catch (e) {
            if (e instanceof ApiException) {
                throw e;
            }
            throw DeepSeekApi.networkException(e);
        }
        finally {
            request.destroy();
        }
    }
    /**
     * POST /anthropic/v1/messages with stream=true.
     * The returned handle can cancel the request at any point.
     */
    static streamMessage(apiKey: string, body: string, hasFiles: boolean, callbacks: StreamCallbacks): StreamHandle {
        const handle = new StreamHandle();
        handle.callbacks = callbacks;
        const request = http.createHttp();
        handle.setRequest(request);
        console.info(`DSAPI stream start files=${hasFiles} bodyLength=${body.length}`);
        request.on('headersReceive', (header: Object) => {
            console.info(`DSAPI headers=${JSON.stringify(header)}`);
        });
        const parser = new SseParser();
        const decoder = util.TextDecoder.create('utf-8');
        let rawErrorBody: string = '';
        let receivedAnyEvent: boolean = false;
        let finished: boolean = false;
        const fail = (error: ApiException): void => {
            if (finished) {
                return;
            }
            finished = true;
            handle.markFinished();
            callbacks.onError(error);
        };
        const complete = (): void => {
            if (finished) {
                return;
            }
            finished = true;
            handle.markFinished();
            callbacks.onDone();
        };
        const consume = (text: string): void => {
            const events: SseEvent[] = parser.push(text);
            for (let i = 0; i < events.length; i++) {
                if (handle.isCancelled()) {
                    return;
                }
                const event = events[i];
                const payload = StreamEventParser.parse(event.data);
                if (payload === null) {
                    if (event.event === 'error') {
                        fail(new ApiException(event.data, 200, 'stream'));
                        return;
                    }
                    continue;
                }
                if (payload.error !== undefined) {
                    const message = payload.error.message !== undefined ? payload.error.message : event.data;
                    fail(new ApiException(message, 200, 'stream'));
                    return;
                }
                if (event.event === 'error' || payload.type === 'error') {
                    fail(new ApiException(event.data, 200, 'stream'));
                    return;
                }
                receivedAnyEvent = true;
                callbacks.onEvent(payload);
                if (payload.type === 'message_stop') {
                    complete();
                    return;
                }
            }
        };
        request.on('dataReceive', (chunk: ArrayBuffer) => {
            if (finished || handle.isCancelled()) {
                return;
            }
            try {
                const bytes = new Uint8Array(chunk);
                const text = decoder.decodeToString(bytes, { stream: true });
                console.info(`DSAPI data len=${chunk.byteLength} text=${text.substring(0, 120)}`);
                rawErrorBody += text;
                consume(text);
            }
            catch (e) {
                fail(new ApiException(`${e}`, 0, 'protocol'));
            }
        });
        request.on('dataEnd', () => {
            console.info('DSAPI dataEnd');
            if (finished || handle.isCancelled()) {
                return;
            }
            try {
                const tail = parser.end();
                for (let i = 0; i < tail.length; i++) {
                    const payload = StreamEventParser.parse(tail[i].data);
                    if (payload !== null) {
                        callbacks.onEvent(payload);
                    }
                }
            }
            catch (e) {
                // Ignore a malformed tail.
            }
            complete();
        });
        const options: http.HttpRequestOptions = {
            method: http.RequestMethod.POST,
            header: DeepSeekApi.headerObject(apiKey, true, hasFiles),
            extraData: body,
            connectTimeout: 30000,
            readTimeout: 300000,
            usingCache: false,
            expectDataType: http.HttpDataType.STRING
        };
        try {
            request.requestInStream(`${ANTHROPIC_BASE}/messages`, options, (err: BusinessError, code: number) => {
                console.info(`DSAPI stream callback code=${code} err=${err !== undefined ? err.code : 0}`);
                if (handle.isCancelled()) {
                    return;
                }
                if (err !== undefined && err !== null && err.code !== 0) {
                    fail(DeepSeekApi.networkException(err));
                    return;
                }
                if (code >= 400) {
                    fail(DeepSeekApi.exceptionFrom(code, rawErrorBody));
                    return;
                }
                if (!finished) {
                    if (!receivedAnyEvent && rawErrorBody.trim().length > 0) {
                        fail(DeepSeekApi.exceptionFrom(code, rawErrorBody));
                    }
                    else {
                        complete();
                    }
                }
            });
        }
        catch (e) {
            fail(DeepSeekApi.networkException(e));
        }
        return handle;
    }
    static async transcribe(apiKey: string, wavPath: string): Promise<string> {
        const request = http.createHttp();
        try {
            const multipart: http.MultiFormData[] = [];
            const filePart: http.MultiFormData = {
                name: 'file',
                contentType: 'audio/wav',
                filePath: wavPath,
                remoteFileName: 'recording.wav'
            };
            multipart.push(filePart);
            const header: Record<string, string> = {};
            header['Authorization'] = `Bearer ${apiKey}`;
            const options: http.HttpRequestOptions = {
                method: http.RequestMethod.POST,
                header: header,
                multiFormDataList: multipart,
                connectTimeout: 30000,
                readTimeout: 120000,
                usingCache: false,
                expectDataType: http.HttpDataType.STRING
            };
            const response = await request.request(`${TOOLS_BASE}/asr`, options);
            const body = typeof response.result === 'string' ? response.result as string : '';
            if (response.responseCode < 200 || response.responseCode >= 300) {
                throw DeepSeekApi.exceptionFrom(response.responseCode, body);
            }
            const parsed = JSON.parse(body) as AsrResponse;
            return parsed.text !== undefined ? parsed.text : '';
        }
        catch (e) {
            if (e instanceof ApiException) {
                throw e;
            }
            throw DeepSeekApi.networkException(e);
        }
        finally {
            request.destroy();
        }
    }
    static async synthesize(apiKey: string, text: string, voice: string): Promise<ArrayBuffer> {
        const request = http.createHttp();
        try {
            const header: Record<string, string> = {};
            header['Authorization'] = `Bearer ${apiKey}`;
            header['Content-Type'] = 'application/json';
            const payload: Record<string, Object> = {};
            payload['text'] = text;
            payload['voice_id'] = voice;
            payload['format'] = 'pcm';
            payload['filter_markdown'] = true;
            const options: http.HttpRequestOptions = {
                method: http.RequestMethod.POST,
                header: header,
                extraData: JSON.stringify(payload),
                connectTimeout: 30000,
                readTimeout: 180000,
                usingCache: false,
                expectDataType: http.HttpDataType.ARRAY_BUFFER
            };
            const response = await request.request(`${TOOLS_BASE}/tts`, options);
            if (response.responseCode < 200 || response.responseCode >= 300) {
                const body = typeof response.result === 'string' ? response.result as string : '';
                throw DeepSeekApi.exceptionFrom(response.responseCode, body);
            }
            if (response.result instanceof ArrayBuffer) {
                return response.result as ArrayBuffer;
            }
            if (typeof response.result === 'string') {
                throw new ApiException(response.result as string, response.responseCode, 'protocol');
            }
            throw new ApiException(I18n.t('ttsFailed'), response.responseCode, 'protocol');
        }
        catch (e) {
            if (e instanceof ApiException) {
                throw e;
            }
            throw DeepSeekApi.networkException(e);
        }
        finally {
            request.destroy();
        }
    }
}
