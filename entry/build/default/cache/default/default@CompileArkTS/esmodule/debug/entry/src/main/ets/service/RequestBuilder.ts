import { MODEL_DEFAULT } from "@normalized:N&&&entry/src/main/ets/model/Models&";
import type { ChatMessage, ReplyBlock } from "@normalized:N&&&entry/src/main/ets/model/Models&";
export interface ApiFileSource {
    type: string;
    file_id: string;
}
export interface ApiTextSource {
    type: string;
    media_type: string;
    data: string;
}
export interface ApiFetchDocument {
    type: string;
    source: ApiTextSource;
    title: string;
}
export interface ApiFetchContent {
    type: string;
    url: string;
    content: ApiFetchDocument;
    published_at: string;
}
export interface ApiToolInput {
    action?: string;
    queries?: string[];
    url?: string;
    pattern?: string;
}
export interface ApiContentBlock {
    type: string;
    text?: string;
    source?: ApiFileSource;
    thinking?: string;
    signature?: string;
    id?: string;
    name?: string;
    input?: ApiToolInput;
    kind?: string;
    tool_use_id?: string;
    content?: ApiFetchContent;
    url?: string;
    title?: string;
    published_at?: string;
}
export interface ApiMessage {
    role: string;
    content: string | ApiContentBlock[];
}
export interface ApiTool {
    type: string;
    name: string;
}
export interface ApiThinking {
    type: string;
}
export interface ApiSafety {
    level: string;
}
export interface ApiTitle {
    enabled: boolean;
}
export interface ApiChatRequest {
    model: string;
    system: string;
    messages: ApiMessage[];
    thinking: ApiThinking;
    tools: ApiTool[];
    safety_check: ApiSafety;
    title?: ApiTitle;
    stream?: boolean;
}
const SYSTEM_PROMPT: string = '该助手为DeepSeek，由深度求索公司创造。';
export class RequestBuilder {
    private static userContent(message: ChatMessage): string | ApiContentBlock[] {
        const blocks: ApiContentBlock[] = [];
        for (let i = 0; i < message.files.length; i++) {
            const file = message.files[i];
            if (file.serverId.length === 0) {
                continue;
            }
            const source: ApiFileSource = { type: 'file', file_id: file.serverId };
            blocks.push({ type: file.isImage ? 'image' : 'document', source: source });
        }
        if (blocks.length === 0) {
            return message.content;
        }
        if (message.content.length > 0) {
            blocks.push({ type: 'text', text: message.content });
        }
        return blocks;
    }
    private static assistantBlocks(message: ChatMessage, prefix: boolean): ApiContentBlock[] {
        const blocks: ApiContentBlock[] = [];
        let text: string = '';
        const flushText = (): void => {
            if (text.length > 0) {
                blocks.push({ type: 'text', text: text });
                text = '';
            }
        };
        for (let i = 0; i < message.blocks.length; i++) {
            const block: ReplyBlock = message.blocks[i];
            if (block.type === 'text') {
                const value = block.text !== undefined ? block.text : '';
                if (text.length > 0) {
                    text += '\n\n';
                }
                text += value;
            }
            else if (block.type === 'thinking') {
                if (!prefix) {
                    continue;
                }
                flushText();
                const signature = block.signature !== undefined ? block.signature : '';
                blocks.push({
                    type: 'thinking',
                    thinking: block.thinking !== undefined ? block.thinking : '',
                    signature: signature
                });
            }
            else if (block.type === 'server_tool_use' && block.kind === 'read_link') {
                flushText();
                const input: ApiToolInput = {
                    action: 'read_link',
                    url: block.url !== undefined ? block.url : ''
                };
                blocks.push({
                    type: 'server_tool_use',
                    id: block.id !== undefined ? block.id : '',
                    name: block.name !== undefined ? block.name : 'deepseek_read_url',
                    input: input,
                    kind: 'read_link'
                });
            }
            else if (block.type === 'web_fetch_tool_result' && block.kind === 'read_link' &&
                block.signature !== undefined && block.signature.length > 0) {
                flushText();
                const source: ApiTextSource = { type: 'text', media_type: 'text/plain', data: '' };
                const document: ApiFetchDocument = {
                    type: 'document',
                    source: source,
                    title: block.title !== undefined ? block.title : ''
                };
                const fetchContent: ApiFetchContent = {
                    type: 'web_fetch_result',
                    url: block.url !== undefined ? block.url : '',
                    content: document,
                    published_at: block.publishedAt !== undefined ? block.publishedAt : ''
                };
                blocks.push({
                    type: 'web_fetch_tool_result',
                    tool_use_id: block.toolUseId !== undefined ? block.toolUseId : '',
                    content: fetchContent,
                    kind: 'read_link',
                    signature: block.signature
                });
            }
            else if (block.type === 'web_search_tool_result') {
                // Search results never enter later context.
            }
        }
        flushText();
        return blocks;
    }
    private static isUsableReply(message: ChatMessage): boolean {
        if (message.role !== 'assistant') {
            return false;
        }
        if (message.status !== 'done' && message.status !== 'stopped') {
            return false;
        }
        if (message.stopReason === 'refusal') {
            return false;
        }
        for (let i = 0; i < message.blocks.length; i++) {
            const block = message.blocks[i];
            if (block.type === 'text' && block.text !== undefined && block.text.length > 0) {
                return true;
            }
        }
        return false;
    }
    static tools(search: boolean): ApiTool[] {
        const tools: ApiTool[] = [{ type: 'deepseek_read_url', name: 'deepseek_read_url' }];
        if (search) {
            tools.push({ type: 'deepseek_web_search', name: 'deepseek_web_search' });
        }
        return tools;
    }
    /**
     * Builds the complete request. Only completed Q/A rounds enter context.
     * When prefix is set, its content is appended as the final assistant message
     * to continue generation.
     */
    static build(history: ChatMessage[], question: ChatMessage, prefix: ChatMessage | null, thinking: boolean, search: boolean, reminder: string, withTitle: boolean): ApiChatRequest {
        const messages: ApiMessage[] = [];
        let previousReminder: string = '';
        let i = 0;
        while (i + 1 < history.length) {
            const user = history[i];
            const reply = history[i + 1];
            if (user.role === 'user' && RequestBuilder.isUsableReply(reply)) {
                if (reply.latestReminder.length > 0 && reply.latestReminder !== previousReminder) {
                    messages.push({ role: 'latest_reminder', content: reply.latestReminder });
                    previousReminder = reply.latestReminder;
                }
                messages.push({ role: 'user', content: RequestBuilder.userContent(user) });
                const assistantBlocks = RequestBuilder.assistantBlocks(reply, false);
                if (assistantBlocks.length > 0) {
                    messages.push({ role: 'assistant', content: assistantBlocks });
                }
                i += 2;
            }
            else {
                i++;
            }
        }
        if (reminder.length > 0 && reminder !== previousReminder) {
            messages.push({ role: 'latest_reminder', content: reminder });
        }
        messages.push({ role: 'user', content: RequestBuilder.userContent(question) });
        if (prefix !== null && prefix.prefix) {
            const blocks = RequestBuilder.assistantBlocks(prefix, true);
            if (blocks.length > 0) {
                messages.push({ role: 'assistant', content: blocks });
            }
        }
        const model: string = prefix !== null && prefix.model.length > 0 ? prefix.model : MODEL_DEFAULT;
        const request: ApiChatRequest = {
            model: model,
            system: SYSTEM_PROMPT,
            messages: messages,
            thinking: { type: thinking ? 'enabled' : 'disabled' },
            tools: RequestBuilder.tools(search),
            safety_check: { level: 'high' }
        };
        if (withTitle) {
            request.title = { enabled: true };
        }
        // Approximate context cap: keep the newest 60 protocol messages while
        // retaining the system prompt and the current question.
        while (request.messages.length > 61) {
            request.messages.shift();
        }
        return request;
    }
    static hasFiles(request: ApiChatRequest): boolean {
        for (let i = 0; i < request.messages.length; i++) {
            const content = request.messages[i].content;
            if (typeof content !== 'string') {
                const blocks = content as ApiContentBlock[];
                for (let j = 0; j < blocks.length; j++) {
                    if (blocks[j].type === 'image' || blocks[j].type === 'document') {
                        return true;
                    }
                }
            }
        }
        return false;
    }
    static toJson(request: ApiChatRequest): string {
        request.stream = true;
        return JSON.stringify(request);
    }
}
