import type { ChatMessage, Citation, ReplyBlock, SearchResultItem, SourceItem, WebFetchResultBlock, WebSearchResultBlock } from '../model/Models';
export interface ReplyStep {
    type: string;
    key: string;
    thinking: string;
    markdown: string;
    queries: string[];
    results: SourceItem[];
    pages: SourceItem[];
    patterns: string[];
    status: string;
    startedAt: number;
    endedAt: number;
}
export class ReplyView {
    steps: ReplyStep[] = [];
    answerMarkdown: string = '';
    answerText: string = '';
    sources: SourceItem[] = [];
    searchResults: SourceItem[] = [];
    thinkingSeconds: number = 0;
    hasAnswer: boolean = false;
    waiting: boolean = false;
}
class SourceRegistry {
    list: SourceItem[] = [];
    private byUrl: Map<string, SourceItem> = new Map<string, SourceItem>();
    add(url: string, title: string, publishedAt: string, snippet: string, siteName: string, siteIcon: string): SourceItem {
        if (url.length === 0) {
            return { url: '', title: title, siteName: siteName, snippet: snippet,
                siteIcon: siteIcon, pageAge: publishedAt, index: 0 };
        }
        const existing = this.byUrl.get(url);
        if (existing !== undefined) {
            if (existing.title.length === 0 || existing.title === existing.url) {
                if (title.length > 0) {
                    existing.title = title;
                }
            }
            if (existing.snippet.length === 0) {
                existing.snippet = snippet;
            }
            if (existing.siteName.length === 0) {
                existing.siteName = siteName;
            }
            if (existing.siteIcon.length === 0) {
                existing.siteIcon = siteIcon;
            }
            return existing;
        }
        const item: SourceItem = {
            url: url,
            title: title.length > 0 ? title : url,
            siteName: siteName,
            snippet: snippet,
            siteIcon: siteIcon,
            pageAge: publishedAt,
            index: this.list.length + 1
        };
        this.list.push(item);
        this.byUrl.set(url, item);
        return item;
    }
}
export class ReplyBuilder {
    private static sourceFromResult(item: SearchResultItem, registry: SourceRegistry): SourceItem {
        const siteName = item.siteName.length > 0 ? item.siteName : ReplyBuilder.hostOf(item.url);
        return registry.add(item.url, item.title, item.pageAge, item.snippet, siteName, item.siteIcon);
    }
    static hostOf(url: string): string {
        let value = url;
        const scheme = value.indexOf('://');
        if (scheme >= 0) {
            value = value.substring(scheme + 3);
        }
        const slash = value.indexOf('/');
        if (slash >= 0) {
            value = value.substring(0, slash);
        }
        if (value.startsWith('www.')) {
            value = value.substring(4);
        }
        return value;
    }
    private static toolStatus(block: WebSearchResultBlock | WebFetchResultBlock): string {
        if (block.errorCode.length > 0) {
            return 'failed';
        }
        return 'done';
    }
    static build(message: ChatMessage, streaming: boolean): ReplyView {
        const view = new ReplyView();
        const registry = new SourceRegistry();
        const resultsById: Map<string, ReplyBlock> = new Map<string, ReplyBlock>();
        for (let i = 0; i < message.blocks.length; i++) {
            const block = message.blocks[i];
            if (block.type === 'web_search_tool_result' || block.type === 'web_fetch_tool_result') {
                if (block.toolUseId !== undefined) {
                    resultsById.set(block.toolUseId, block);
                }
            }
        }
        // First pass: register search results in appearance order so citations use stable numbering.
        for (let i = 0; i < message.blocks.length; i++) {
            const block = message.blocks[i];
            if (block.type === 'web_search_tool_result' && block.results !== undefined) {
                for (let j = 0; j < block.results.length; j++) {
                    const source = ReplyBuilder.sourceFromResult(block.results[j], registry);
                    if (!view.searchResults.includes(source)) {
                        view.searchResults.push(source);
                    }
                }
            }
            if (block.type === 'web_fetch_tool_result' && block.kind === 'deep_search' &&
                block.url !== undefined && block.url.length > 0) {
                registry.add(block.url, block.title !== undefined ? block.title : '', '', '', '', '');
            }
        }
        let pendingText: string = '';
        let lastWasTool: boolean = false;
        const flushPreamble = (): void => {
            if (pendingText.trim().length > 0) {
                const step: ReplyStep = {
                    type: 'text', key: `preamble-${view.steps.length}`, thinking: '',
                    markdown: pendingText, queries: [], results: [], pages: [], patterns: [],
                    status: 'done', startedAt: 0, endedAt: 0
                };
                view.steps.push(step);
            }
            pendingText = '';
        };
        for (let i = 0; i < message.blocks.length; i++) {
            const block = message.blocks[i];
            if (block.type === 'thinking') {
                if (pendingText.length > 0) {
                    flushPreamble();
                }
                const thinking = block.thinking !== undefined ? block.thinking : '';
                const step: ReplyStep = {
                    type: 'thinking', key: `thinking-${i}`, thinking: thinking, markdown: '',
                    queries: [], results: [], pages: [], patterns: [],
                    status: 'done',
                    startedAt: block.startedAt !== undefined ? block.startedAt : 0,
                    endedAt: block.endedAt !== undefined ? block.endedAt : 0
                };
                view.steps.push(step);
                lastWasTool = true;
                continue;
            }
            if (block.type === 'text') {
                pendingText += block.text !== undefined ? block.text : '';
                lastWasTool = false;
                continue;
            }
            if (block.type === 'server_tool_use') {
                flushPreamble();
                lastWasTool = true;
                const action = block.action !== undefined ? block.action : '';
                const related = block.id !== undefined ? resultsById.get(block.id) : undefined;
                let status = streaming ? 'wip' : 'failed';
                if (related !== undefined) {
                    status = ReplyBuilder.toolStatus(related as WebSearchResultBlock);
                }
                if (action === 'search') {
                    const step: ReplyStep = {
                        type: 'search', key: block.id !== undefined ? block.id : `search-${i}`,
                        thinking: '', markdown: '',
                        queries: block.queries !== undefined ? block.queries.slice() : [],
                        results: [], pages: [], patterns: [],
                        status: status, startedAt: 0, endedAt: 0
                    };
                    if (related !== undefined && related.results !== undefined) {
                        for (let j = 0; j < related.results.length; j++) {
                            const source = ReplyBuilder.sourceFromResult(related.results[j], registry);
                            if (!step.results.includes(source)) {
                                step.results.push(source);
                            }
                        }
                    }
                    view.steps.push(step);
                }
                else if (action === 'read_link') {
                    if (status === 'wip') {
                        const page: SourceItem = {
                            url: block.url !== undefined ? block.url : '',
                            title: block.url !== undefined ? block.url : '',
                            siteName: '', snippet: '', siteIcon: '', pageAge: '', index: 0
                        };
                        if (related !== undefined && related.type === 'web_fetch_tool_result') {
                            if (related.url !== undefined && related.url.length > 0) {
                                page.url = related.url;
                            }
                            if (related.title !== undefined && related.title.length > 0) {
                                page.title = related.title;
                            }
                        }
                        const step: ReplyStep = {
                            type: 'read_link', key: `read-${i}`, thinking: '', markdown: '',
                            queries: [], results: [], pages: [page], patterns: [], status: status,
                            startedAt: 0, endedAt: 0
                        };
                        view.steps.push(step);
                    }
                }
                else if (action === 'open_page') {
                    const page: SourceItem = {
                        url: block.url !== undefined ? block.url : '',
                        title: block.url !== undefined ? block.url : '',
                        siteName: '', snippet: '', siteIcon: '', pageAge: '', index: 0
                    };
                    if (related !== undefined && related.type === 'web_fetch_tool_result') {
                        if (related.url !== undefined && related.url.length > 0) {
                            page.url = related.url;
                        }
                        if (related.title !== undefined && related.title.length > 0) {
                            page.title = related.title;
                        }
                    }
                    let target: ReplyStep | null = view.steps.length > 0 ? view.steps[view.steps.length - 1] : null;
                    if (target !== null && target.type === 'open') {
                        target.pages.push(page);
                    }
                    else {
                        view.steps.push({
                            type: 'open', key: `open-${i}`, thinking: '', markdown: '',
                            queries: [], results: [], pages: [page], patterns: [], status: status,
                            startedAt: 0, endedAt: 0
                        });
                    }
                }
                else if (action === 'find_in_page') {
                    let target: ReplyStep | null = view.steps.length > 0 ? view.steps[view.steps.length - 1] : null;
                    if (target !== null && target.type === 'find') {
                        if (block.pattern !== undefined) {
                            target.patterns.push(block.pattern);
                        }
                    }
                    else {
                        view.steps.push({
                            type: 'find', key: `find-${i}`, thinking: '', markdown: '',
                            queries: [], results: [], pages: [], patterns: block.pattern !== undefined ? [block.pattern] : [], status: status,
                            startedAt: 0, endedAt: 0
                        });
                    }
                }
                continue;
            }
        }
        // Remaining text after tools is the answer.
        view.answerText = pendingText;
        view.answerMarkdown = pendingText;
        view.hasAnswer = pendingText.trim().length > 0;
        view.sources = registry.list;
        if (message.blocks.length > 0) {
            let seconds = 0;
            let hasThinking = false;
            for (let i = 0; i < message.blocks.length; i++) {
                const block = message.blocks[i];
                if (block.type === 'thinking') {
                    hasThinking = true;
                    if (block.startedAt !== undefined && block.endedAt !== undefined &&
                        block.endedAt > block.startedAt) {
                        seconds += Math.max(1, Math.round((block.endedAt - block.startedAt) / 1000));
                    }
                    else {
                        seconds += 1;
                    }
                }
            }
            if (hasThinking) {
                view.thinkingSeconds = Math.max(1, seconds);
            }
        }
        view.waiting = streaming && !view.hasAnswer && view.steps.length === 0 &&
            message.blocks.length === 0;
        return view;
    }
    /** Concatenates all text blocks for copy/read-aloud. */
    static textOf(message: ChatMessage): string {
        let out = '';
        for (let i = 0; i < message.blocks.length; i++) {
            const block = message.blocks[i];
            if (block.type === 'text' && block.text !== undefined) {
                out += block.text;
            }
        }
        return out;
    }
    /** Every source cited by the response, deduplicated by URL. */
    static citedSources(message: ChatMessage): SourceItem[] {
        const registry = new SourceRegistry();
        for (let i = 0; i < message.blocks.length; i++) {
            const block = message.blocks[i];
            if (block.type === 'text' && block.citations !== undefined) {
                for (let j = 0; j < block.citations.length; j++) {
                    const citation: Citation = block.citations[j];
                    registry.add(citation.url, citation.title, '', '', '', '');
                }
            }
        }
        return registry.list;
    }
}
