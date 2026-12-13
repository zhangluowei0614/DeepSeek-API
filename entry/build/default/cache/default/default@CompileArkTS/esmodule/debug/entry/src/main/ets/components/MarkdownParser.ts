export interface MdToken {
    kind: string;
    text: string;
    url: string;
}
export interface MdBlock {
    type: string;
    level: number;
    text: string;
    language: string;
    items: string[];
    tokens: MdToken[];
    rows: string[][];
    ordered: boolean;
}
class BlockBuilder {
    type: string = 'paragraph';
    level: number = 0;
    text: string = '';
    language: string = '';
    items: string[] = [];
    tokens: MdToken[] = [];
    rows: string[][] = [];
    ordered: boolean = false;
}
/**
 * Streaming-tolerant, linear Markdown parser. It intentionally keeps the AST
 * small: headings, paragraphs, lists, quotes, code fences, tables, math and
 * Mermaid fences are enough for the chat transcript and for graceful partial
 * input while tokens arrive.
 */
export class MarkdownParser {
    /** Converts a small TeX subset to readable Unicode for inline rendering. */
    static mathToText(formula: string): string {
        let value = formula.trim();
        value = value.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1)/($2)');
        value = value.replace(/\\sqrt\{([^{}]+)\}/g, '√($1)');
        value = value.replace(/\\left|\\right/g, '');
        value = value.replace(/\\times/g, '×').replace(/\\cdot/g, '·').replace(/\\div/g, '÷');
        value = value.replace(/\\pm/g, '±').replace(/\\infty/g, '∞').replace(/\\pi/g, 'π');
        value = value.replace(/\\alpha/g, 'α').replace(/\\beta/g, 'β').replace(/\\gamma/g, 'γ');
        value = value.replace(/\\delta/g, 'δ').replace(/\\theta/g, 'θ').replace(/\\lambda/g, 'λ');
        value = value.replace(/\\mu/g, 'μ').replace(/\\sigma/g, 'σ').replace(/\\phi/g, 'φ');
        value = value.replace(/\\omega/g, 'ω').replace(/\\sum/g, '∑').replace(/\\int/g, '∫');
        value = value.replace(/\\log/g, 'log').replace(/\\ln/g, 'ln').replace(/\\sin/g, 'sin');
        value = value.replace(/\\cos/g, 'cos').replace(/\\tan/g, 'tan').replace(/\\lim/g, 'lim');
        value = value.replace(/\\le/g, '≤').replace(/\\ge/g, '≥').replace(/\\neq/g, '≠');
        value = value.replace(/\\approx/g, '≈').replace(/\\to/g, '→').replace(/\\Rightarrow/g, '⇒');
        value = value.replace(/\\[a-zA-Z]+/g, (m: string) => m.substring(1));
        value = value.replace(/[{}]/g, '');
        value = value.replace(/\^2/g, '²').replace(/\^3/g, '³').replace(/\^n/g, 'ⁿ');
        value = value.replace(/\^([0-9])/g, (m: string) => {
            const digits: string[] = ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹'];
            return digits[Number(m.substring(1))];
        });
        value = value.replace(/_([0-9n])/g, (m: string) => {
            const map: string[] = ['₀', '₁', '₂', '₃', '₄', '₅', '₆', '₇', '₈', '₉'];
            return m.substring(1) === 'n' ? 'ₙ' : map[Number(m.substring(1))];
        });
        return value;
    }
    static parse(source: string): MdBlock[] {
        const blocks: MdBlock[] = [];
        const lines: string[] = source.replace(/\r\n/g, '\n').split('\n');
        let i = 0;
        let paragraph: string[] = [];
        const flushParagraph = (): void => {
            if (paragraph.length === 0) {
                return;
            }
            const text = paragraph.join('\n').trim();
            paragraph = [];
            if (text.length === 0) {
                return;
            }
            const block = new BlockBuilder();
            block.type = 'paragraph';
            block.text = text;
            MarkdownParser.fillInline(block);
            blocks.push(MarkdownParser.toBlock(block));
        };
        while (i < lines.length) {
            const line = lines[i];
            const trimmed = line.trim();
            if (trimmed.startsWith('```')) {
                flushParagraph();
                const language = trimmed.substring(3).trim().toLowerCase();
                const codeLines: string[] = [];
                i++;
                while (i < lines.length && !lines[i].trim().startsWith('```')) {
                    codeLines.push(lines[i]);
                    i++;
                }
                if (i < lines.length) {
                    i++;
                }
                const block = new BlockBuilder();
                block.language = language;
                block.text = codeLines.join('\n');
                block.type = language === 'mermaid' ? 'mermaid' : 'code';
                blocks.push(MarkdownParser.toBlock(block));
                continue;
            }
            if (trimmed === '$$' || trimmed.startsWith('$$') && trimmed.endsWith('$$') && trimmed.length > 4) {
                flushParagraph();
                if (trimmed.length > 4) {
                    const block = new BlockBuilder();
                    block.type = 'math';
                    block.text = trimmed.substring(2, trimmed.length - 2).trim();
                    blocks.push(MarkdownParser.toBlock(block));
                    i++;
                    continue;
                }
                const mathLines: string[] = [];
                i++;
                while (i < lines.length && lines[i].trim() !== '$$') {
                    mathLines.push(lines[i]);
                    i++;
                }
                if (i < lines.length) {
                    i++;
                }
                const block = new BlockBuilder();
                block.type = 'math';
                block.text = mathLines.join('\n');
                blocks.push(MarkdownParser.toBlock(block));
                continue;
            }
            if (trimmed.length === 0) {
                flushParagraph();
                i++;
                continue;
            }
            const heading = /^(#{1,6})\s+(.+)$/.exec(trimmed);
            if (heading !== null) {
                flushParagraph();
                const block = new BlockBuilder();
                block.type = 'heading';
                block.level = heading[1].length;
                block.text = heading[2].trim();
                MarkdownParser.fillInline(block);
                blocks.push(MarkdownParser.toBlock(block));
                i++;
                continue;
            }
            if (/^([-*_])\s*\1\s*\1[-\s*_]*$/.test(trimmed)) {
                flushParagraph();
                const block = new BlockBuilder();
                block.type = 'hr';
                blocks.push(MarkdownParser.toBlock(block));
                i++;
                continue;
            }
            if (trimmed.startsWith('>')) {
                flushParagraph();
                const quoteLines: string[] = [];
                while (i < lines.length && lines[i].trim().startsWith('>')) {
                    let value = lines[i].trim().substring(1);
                    if (value.startsWith(' ')) {
                        value = value.substring(1);
                    }
                    quoteLines.push(value);
                    i++;
                }
                const block = new BlockBuilder();
                block.type = 'quote';
                block.text = quoteLines.join('\n');
                MarkdownParser.fillInline(block);
                blocks.push(MarkdownParser.toBlock(block));
                continue;
            }
            const listMatch = /^([-*+]|\d{1,3}[.)])\s+(.+)$/.exec(trimmed);
            if (listMatch !== null) {
                flushParagraph();
                const block = new BlockBuilder();
                block.type = 'list';
                block.ordered = /^\d/.test(listMatch[1]);
                while (i < lines.length) {
                    const itemMatch = /^([-*+]|\d{1,3}[.)])\s+(.+)$/.exec(lines[i].trim());
                    if (itemMatch === null) {
                        break;
                    }
                    block.items.push(itemMatch[2].trim());
                    i++;
                }
                blocks.push(MarkdownParser.toBlock(block));
                continue;
            }
            if (trimmed.includes('|') && i + 1 < lines.length &&
                /^\s*\|?[\s:|-]+\|[\s:|-]*$/.test(lines[i + 1])) {
                flushParagraph();
                const rows: string[][] = [];
                rows.push(MarkdownParser.splitRow(trimmed));
                i += 2;
                while (i < lines.length && lines[i].includes('|') && lines[i].trim().length > 0) {
                    rows.push(MarkdownParser.splitRow(lines[i].trim()));
                    i++;
                }
                const block = new BlockBuilder();
                block.type = 'table';
                block.rows = rows;
                blocks.push(MarkdownParser.toBlock(block));
                continue;
            }
            paragraph.push(line);
            i++;
        }
        flushParagraph();
        return blocks;
    }
    static splitRow(line: string): string[] {
        let value = line;
        if (value.startsWith('|')) {
            value = value.substring(1);
        }
        if (value.endsWith('|')) {
            value = value.substring(0, value.length - 1);
        }
        return value.split('|').map((part: string) => part.trim());
    }
    static toBlock(builder: BlockBuilder): MdBlock {
        return {
            type: builder.type,
            level: builder.level,
            text: builder.text,
            language: builder.language,
            items: builder.items,
            tokens: builder.tokens,
            rows: builder.rows,
            ordered: builder.ordered
        };
    }
    static fillInline(builder: BlockBuilder): void {
        builder.tokens = MarkdownParser.tokenize(builder.text);
    }
    /** Small inline grammar. Unknown markup falls through as literal text. */
    static tokenize(text: string): MdToken[] {
        const tokens: MdToken[] = [];
        let i = 0;
        let plain = '';
        const pushPlain = (): void => {
            if (plain.length > 0) {
                tokens.push({ kind: 'text', text: plain, url: '' });
                plain = '';
            }
        };
        while (i < text.length) {
            const ch = text.charAt(i);
            if (ch === '\\' && i + 1 < text.length) {
                plain += text.charAt(i + 1);
                i += 2;
                continue;
            }
            if (ch === '`') {
                const end = text.indexOf('`', i + 1);
                if (end > i + 1) {
                    pushPlain();
                    tokens.push({ kind: 'code', text: text.substring(i + 1, end), url: '' });
                    i = end + 1;
                    continue;
                }
            }
            if (ch === '*' && i + 1 < text.length && text.charAt(i + 1) === '*') {
                const end = text.indexOf('**', i + 2);
                if (end > i + 2) {
                    pushPlain();
                    tokens.push({ kind: 'bold', text: text.substring(i + 2, end), url: '' });
                    i = end + 2;
                    continue;
                }
            }
            if (ch === '~' && i + 1 < text.length && text.charAt(i + 1) === '~') {
                const end = text.indexOf('~~', i + 2);
                if (end > i + 2) {
                    pushPlain();
                    tokens.push({ kind: 'strike', text: text.substring(i + 2, end), url: '' });
                    i = end + 2;
                    continue;
                }
            }
            if (ch === '*' && i + 1 < text.length) {
                const end = text.indexOf('*', i + 1);
                if (end > i + 1) {
                    pushPlain();
                    tokens.push({ kind: 'italic', text: text.substring(i + 1, end), url: '' });
                    i = end + 1;
                    continue;
                }
            }
            if (ch === '[') {
                const mid = text.indexOf('](', i + 1);
                const close = text.indexOf(')', mid + 2);
                if (mid > i && close > mid) {
                    pushPlain();
                    const label = text.substring(i + 1, mid);
                    const url = text.substring(mid + 2, close);
                    tokens.push({ kind: 'link', text: label, url: url });
                    i = close + 1;
                    continue;
                }
            }
            if (ch === '$') {
                const end = text.indexOf('$', i + 1);
                if (end > i + 1 && end - i < 160) {
                    pushPlain();
                    tokens.push({ kind: 'math', text: text.substring(i + 1, end), url: '' });
                    i = end + 1;
                    continue;
                }
            }
            plain += ch;
            i++;
        }
        pushPlain();
        return tokens;
    }
}
