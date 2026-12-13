/**
 * WHATWG-compatible Server-Sent Events decoder.
 * Byte streams are decoded as UTF-8 by the network service, then this class
 * splits complete lines and dispatches events on blank lines.
 */
export interface SseEvent {
    event: string;
    data: string;
}
export class SseParser {
    private buffer: string = '';
    private data: string = '';
    private hasData: boolean = false;
    private eventType: string = '';
    push(text: string): SseEvent[] {
        this.buffer += text;
        const events: SseEvent[] = [];
        let lineStart: number = 0;
        let index: number = 0;
        while (index < this.buffer.length) {
            const ch = this.buffer.charAt(index);
            let lineEnd = -1;
            let next = index + 1;
            if (ch === '\r') {
                if (index === this.buffer.length - 1) {
                    break;
                }
                lineEnd = index;
                next = this.buffer.charAt(index + 1) === '\n' ? index + 2 : index + 1;
            }
            else if (ch === '\n') {
                lineEnd = index;
                next = index + 1;
            }
            if (lineEnd >= 0) {
                const event = this.processLine(this.buffer.substring(lineStart, lineEnd));
                if (event !== null) {
                    events.push(event);
                }
                lineStart = next;
            }
            index = next;
        }
        this.buffer = this.buffer.substring(lineStart);
        return events;
    }
    end(): SseEvent[] {
        const events: SseEvent[] = [];
        if (this.buffer.length > 0) {
            const finalLine = this.buffer.endsWith('\r')
                ? this.buffer.substring(0, this.buffer.length - 1) : this.buffer;
            const event = this.processLine(finalLine);
            if (event !== null) {
                events.push(event);
            }
        }
        this.buffer = '';
        this.data = '';
        this.hasData = false;
        this.eventType = '';
        return events;
    }
    private processLine(line: string): SseEvent | null {
        if (line.length === 0) {
            return this.dispatch();
        }
        if (line.startsWith(':')) {
            return null;
        }
        let field = line;
        let value = '';
        const colon = line.indexOf(':');
        if (colon >= 0) {
            field = line.substring(0, colon);
            value = line.substring(colon + 1);
            if (value.startsWith(' ')) {
                value = value.substring(1);
            }
        }
        if (field === 'data') {
            this.data = this.hasData ? `${this.data}\n${value}` : value;
            this.hasData = true;
        }
        else if (field === 'event') {
            this.eventType = value;
        }
        return null;
    }
    private dispatch(): SseEvent | null {
        if (!this.hasData) {
            this.data = '';
            this.eventType = '';
            return null;
        }
        const event: SseEvent = { event: this.eventType.length > 0 ? this.eventType : 'message', data: this.data };
        this.data = '';
        this.hasData = false;
        this.eventType = '';
        return event;
    }
}
