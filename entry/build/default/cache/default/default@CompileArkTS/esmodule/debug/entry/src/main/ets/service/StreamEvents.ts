/** Typed view of the Anthropic-compatible Messages streaming protocol. */
export interface StreamUsage {
    input_tokens?: number;
    output_tokens?: number;
    cache_read_input_tokens?: number;
    cache_creation_input_tokens?: number;
    output_tokens_details?: StreamTokenDetails;
}
export interface StreamTokenDetails {
    thinking_tokens?: number;
}
export interface StreamCitation {
    type?: string;
    url?: string;
    title?: string;
    cited_text?: string;
    encrypted_index?: string;
}
export interface StreamToolInput {
    action?: string;
    queries?: string[];
    query?: string;
    url?: string;
    pattern?: string;
}
export interface StreamFetchDocument {
    type?: string;
    title?: string;
}
export interface StreamBlockContent {
    type?: string;
    url?: string;
    title?: string;
    snippet?: string;
    site_name?: string;
    site_icon?: string;
    page_age?: string;
    published_at?: string;
    error_code?: string;
    image_url?: string;
    content?: StreamFetchDocument;
}
export interface StreamContentBlock {
    type?: string;
    text?: string;
    thinking?: string;
    signature?: string;
    citations?: StreamCitation[];
    id?: string;
    name?: string;
    input?: StreamToolInput;
    kind?: string;
    tool_use_id?: string;
    content?: StreamBlockContent | StreamBlockContent[];
}
export interface StreamMessageStart {
    id?: string;
    model?: string;
    usage?: StreamUsage;
}
export interface StreamEventDelta {
    type?: string;
    text?: string;
    thinking?: string;
    signature?: string;
    citation?: StreamCitation;
    stop_reason?: string;
    stop_details?: Object;
    title?: string;
}
export interface StreamEvent {
    type: string;
    index?: number;
    message?: StreamMessageStart;
    content_block?: StreamContentBlock;
    delta?: StreamEventDelta;
    usage?: StreamUsage;
    error?: StreamErrorDetail;
}
export interface StreamErrorDetail {
    type?: string;
    message?: string;
    code?: string;
}
export interface ApiErrorEnvelope {
    error?: StreamErrorDetail;
}
export class StreamEventParser {
    static parse(data: string): StreamEvent | null {
        if (data.length === 0) {
            return null;
        }
        try {
            return JSON.parse(data) as StreamEvent;
        }
        catch (e) {
            return null;
        }
    }
    static parseError(data: string): ApiErrorEnvelope | null {
        try {
            return JSON.parse(data) as ApiErrorEnvelope;
        }
        catch (e) {
            return null;
        }
    }
}
