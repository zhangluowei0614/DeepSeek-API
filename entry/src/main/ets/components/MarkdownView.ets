import { AppTheme, ThemeColors } from '../core/Theme';
import { Actions } from '../core/Actions';
import { I18n } from '../core/I18n';
import { MarkdownParser, MdBlock, MdToken } from './MarkdownParser';

class CodeBox {
  language: string = '';
  code: string = '';
  copied: boolean = false;
}

@Component
export struct MathText {
  @Prop formula: string = '';
  @Prop color: string = '#0F1115';
  @Prop fontSize: number = 17;

  private readable(): string {
    let value = this.formula.trim();
    value = value.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1)/($2)');
    value = value.replace(/\\sqrt\{([^{}]+)\}/g, '√($1)');
    value = value.replace(/\\left|\\right/g, '');
    value = value.replace(/\\times/g, '×').replace(/\\cdot/g, '·').replace(/\\div/g, '÷');
    value = value.replace(/\\pm/g, '±').replace(/\\infty/g, '∞').replace(/\\pi/g, 'π');
    value = value.replace(/\\alpha/g, 'α').replace(/\\beta/g, 'β').replace(/\\gamma/g, 'γ');
    value = value.replace(/\\delta/g, 'δ').replace(/\\theta/g, 'θ').replace(/\\lambda/g, 'λ');
    value = value.replace(/\\mu/g, 'μ').replace(/\\sigma/g, 'σ').replace(/\\phi/g, 'φ');
    value = value.replace(/\\omega/g, 'ω').replace(/\\sum/g, '∑').replace(/\\int/g, '∫');
    value = value.replace(/\\le/g, '≤').replace(/\\ge/g, '≥').replace(/\\neq/g, '≠');
    value = value.replace(/\\approx/g, '≈').replace(/\\to/g, '→').replace(/\\Rightarrow/g, '⇒');
    value = value.replace(/\\[a-zA-Z]+/g, (m: string) => m.substring(1));
    value = value.replace(/[{}]/g, '');
    value = value.replace(/\^([0-9a-zA-Z])/g, '^$1');
    return value;
  }

  build() {
    Text(this.readable())
      .fontSize(this.fontSize)
      .fontFamily('HarmonyOS Sans')
      .fontStyle(FontStyle.Italic)
      .fontColor(this.color)
      .lineHeight(this.fontSize + 9)
  }
}

@Component
export struct MarkdownView {
  @Prop @Watch('onContentChanged') content: string = '';
  @Prop thinking: boolean = false;
  @Prop sourcesCount: number = 0;
  @StorageProp('themeVersion') themeVersion: number = 0;
  @State blocks: MdBlock[] = [];

  aboutToAppear(): void {
    this.blocks = MarkdownParser.parse(this.content);
  }

  onContentChanged(): void {
    this.blocks = MarkdownParser.parse(this.content);
  }

  colors(): ThemeColors {
    return AppTheme.c();
  }

  build() {
    Column() {
      ForEach(this.blocks, (block: MdBlock, index: number) => {
        this.blockView(block, index)
      }, (block: MdBlock, index: number) => `${index}_${block.type}_${block.text.length}`)
    }
    .width('100%')
    .alignItems(HorizontalAlign.Start)
  }

  @Builder
  inlineText(tokens: MdToken[]) {
    Text() {
      ForEach(tokens, (token: MdToken) => {
        if (token.kind === 'code') {
          Span(token.text)
            .fontFamily('monospace')
            .fontColor(this.colors().brandText)
            .fontSize(this.thinking ? 14 : 15)
        } else if (token.kind === 'bold') {
          Span(token.text).fontWeight(FontWeight.Bold)
        } else if (token.kind === 'italic') {
          Span(token.text).fontStyle(FontStyle.Italic)
        } else if (token.kind === 'strike') {
          Span(token.text)
            .decoration({ type: TextDecorationType.LineThrough, color: this.colors().labelSecondary })
        } else if (token.kind === 'link') {
          Span(token.text)
            .fontColor(this.colors().brandText)
            .decoration({ type: TextDecorationType.None, color: this.colors().brandText })
            .onClick(() => {
              Actions.openUrl(token.url);
            })
        } else if (token.kind === 'math') {
          Span(MarkdownParser.mathToText(token.text))
            .fontStyle(FontStyle.Italic)
            .fontColor(this.colors().brandText)
        } else {
          Span(token.text)
        }
      }, (token: MdToken, index: number) => `${index}_${token.kind}_${token.text.length}`)
    }
    .fontSize(this.thinking ? 14 : 16)
    .lineHeight(this.thinking ? 23 : 28)
    .fontColor(this.thinking ? this.colors().labelSecondary : this.colors().labelPrimary)
    .width('100%')
  }

  @Builder
  blockView(block: MdBlock, index: number) {
    if (block.type === 'heading') {
      Text(block.text)
        .fontSize(block.level === 1 ? 22 : block.level === 2 ? 20 : 18)
        .fontWeight(FontWeight.Bold)
        .fontColor(this.colors().labelPrimary)
        .lineHeight(block.level === 1 ? 32 : 28)
        .margin({ top: 18, bottom: 8 })
        .width('100%')
    } else if (block.type === 'paragraph') {
      Column() {
        this.inlineText(block.tokens)
      }
      .width('100%')
      .margin({ top: this.thinking ? 3 : 8, bottom: this.thinking ? 3 : 8 })
    } else if (block.type === 'code') {
      Column() {
        CodeBlockView({ language: block.language, code: block.text })
      }
      .width('100%')
      .margin({ top: 10, bottom: 10 })
    } else if (block.type === 'mermaid') {
      Column() {
        MermaidView({ code: block.text })
      }
      .width('100%')
      .margin({ top: 10, bottom: 10 })
    } else if (block.type === 'math') {
      Column() {
        MathText({ formula: block.text, color: this.colors().labelPrimary, fontSize: 18 })
      }
      .width('100%')
      .padding(12)
      .backgroundColor(this.colors().codeBlock)
      .borderRadius(10)
      .margin({ top: 8, bottom: 8 })
    } else if (block.type === 'list') {
      Column() {
        ForEach(block.items, (item: string, itemIndex: number) => {
          Row() {
            Text(block.ordered ? `${itemIndex + 1}.` : '•')
              .fontSize(15)
              .fontColor(this.colors().labelSecondary)
              .width(22)
              .lineHeight(26)
            Text(MarkdownParser.tokenize(item).map((t: MdToken) => t.text).join(''))
              .fontSize(this.thinking ? 14 : 16)
              .lineHeight(this.thinking ? 23 : 26)
              .fontColor(this.thinking ? this.colors().labelSecondary : this.colors().labelPrimary)
              .layoutWeight(1)
          }
          .width('100%')
          .alignItems(VerticalAlign.Top)
          .margin({ top: 2 })
        }, (item: string, itemIndex: number) => `${itemIndex}_${item.length}`)
      }
      .width('100%')
      .margin({ top: 4, bottom: 6 })
    } else if (block.type === 'quote') {
      Row() {
        Divider()
          .vertical(true)
          .height('100%')
          .strokeWidth(2)
          .color(this.colors().labelCaption)
        Column() {
          this.inlineText(block.tokens)
        }
        .layoutWeight(1)
        .padding({ left: 12 })
      }
      .width('100%')
      .alignItems(VerticalAlign.Top)
      .margin({ top: 8, bottom: 8 })
    } else if (block.type === 'table') {
      Scroll() {
        Column() {
          ForEach(block.rows, (row: string[], rowIndex: number) => {
            Row() {
              ForEach(row, (cell: string) => {
                Text(cell)
                  .fontSize(14)
                  .lineHeight(23)
                  .fontWeight(rowIndex === 0 ? FontWeight.Medium : FontWeight.Normal)
                  .fontColor(this.colors().labelPrimary)
                  .padding({ left: 12, right: 12, top: 8, bottom: 8 })
                  .constraintSize({ minWidth: 100 })
                  .border({
                    width: { bottom: 1 },
                    color: this.colors().borderL2
                  })
              }, (cell: string, cellIndex: number) => `${cellIndex}_${cell.length}`)
            }
            .backgroundColor(rowIndex === 0 ? this.colors().codeBanner : Color.Transparent)
          }, (row: string[], rowIndex: number) => `${rowIndex}_${row.length}`)
        }
        .borderRadius(10)
        .border({ width: 1, color: this.colors().borderL2 })
      }
      .scrollable(ScrollDirection.Horizontal)
      .width('100%')
      .margin({ top: 10, bottom: 10 })
    } else if (block.type === 'hr') {
      Divider()
        .strokeWidth(1)
        .color(this.colors().borderL2)
        .margin({ top: 18, bottom: 18 })
        .width('100%')
    }
  }
}

@Component
export struct CodeBlockView {
  @Prop language: string = '';
  @Prop code: string = '';
  @StorageProp('themeVersion') themeVersion: number = 0;
  @State copied: boolean = false;
  private timer: number = -1;

  colors(): ThemeColors {
    return AppTheme.c();
  }

  build() {
    Column() {
      Row() {
        Text(this.language.length > 0 ? this.language : 'code')
          .fontSize(12)
          .fontFamily('monospace')
          .fontColor(this.colors().labelPrimary)
          .margin({ left: 8 })
        Blank()
        Row({ space: 4 }) {
          Image(this.copied ? $r('app.media.ic_check') : $r('app.media.ic_copy'))
            .width(14).height(14)
            .fillColor(this.colors().labelSecondary)
          Text(this.copied ? I18n.t('copied') : I18n.t('copy'))
            .fontSize(12)
            .fontColor(this.colors().labelSecondary)
        }
        .padding({ left: 8, right: 8, top: 5, bottom: 5 })
        .borderRadius(8)
        .onClick(() => {
          Actions.copyText(this.code).then((ok: boolean) => {
            if (ok) {
              this.copied = true;
              if (this.timer >= 0) {
                clearTimeout(this.timer);
              }
              this.timer = setTimeout(() => {
                this.copied = false;
              }, 1500);
            } else {
              Actions.toast(I18n.t('copyFailed'));
            }
          });
        })
      }
      .width('100%')
      .height(34)
      .backgroundColor(this.colors().codeBanner)
      .borderRadius({ topLeft: 12, topRight: 12 })

      Scroll() {
        Text(this.code)
          .fontSize(13)
          .lineHeight(22)
          .fontFamily('monospace')
          .fontColor(this.colors().labelPrimary)
          .textAlign(TextAlign.Start)
          .padding(14)
          .width('100%')
      }
      .scrollable(ScrollDirection.Horizontal)
      .width('100%')
    }
    .width('100%')
    .backgroundColor(this.colors().codeBlock)
    .borderRadius(12)
    .clip(true)
  }

  aboutToDisappear(): void {
    if (this.timer >= 0) {
      clearTimeout(this.timer);
    }
  }
}

@Component
export struct MermaidView {
  @Prop code: string = '';
  @StorageProp('themeVersion') themeVersion: number = 0;
  @State showCode: boolean = false;

  colors(): ThemeColors {
    return AppTheme.c();
  }

  build() {
    Column() {
      Row() {
        Text('Mermaid')
          .fontSize(12)
          .fontFamily('monospace')
          .fontColor(this.colors().labelSecondary)
          .margin({ left: 10 })
        Blank()
        Text(this.showCode ? I18n.t('mermaidDiagram') : I18n.t('mermaidCode'))
          .fontSize(12)
          .fontColor(this.colors().brandText)
          .padding({ left: 8, right: 10 })
          .onClick(() => {
            this.showCode = !this.showCode;
          })
      }
      .width('100%')
      .height(34)
      if (this.showCode) {
        Text(this.code)
          .fontSize(12)
          .fontFamily('monospace')
          .fontColor(this.colors().labelPrimary)
          .padding(12)
          .width('100%')
      } else {
        MermaidCanvas({ code: this.code })
          .width('100%')
          .height(180)
      }
    }
    .width('100%')
    .backgroundColor(this.colors().codeBlock)
    .borderRadius(12)
    .clip(true)
  }
}

/** Very small native flowchart renderer: supports `graph TD/LR` + A-->B labels. */
@Component
export struct MermaidCanvas {
  @Prop code: string = '';
  @StorageProp('themeVersion') themeVersion: number = 0;
  private settings: RenderingContextSettings = new RenderingContextSettings(true);
  private context: CanvasRenderingContext2D = new CanvasRenderingContext2D(this.settings);

  colors(): ThemeColors {
    return AppTheme.c();
  }

  private nodeLabel(id: string): string {
    const pattern = new RegExp(`(^|\\n)\\s*${id}(\\[|\\(|\\{)([^\\]\\)\\}]*)(\\]|\\)|\\})`);
    const result = pattern.exec(this.code);
    return result !== null ? result[3] : id;
  }

  private draw(): void {
    const ctx = this.context;
    const width = ctx.width;
    const height = ctx.height;
    const colors = this.colors();
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = colors.codeBlock;
    ctx.fillRect(0, 0, width, height);
    const isHorizontal = /graph\s+LR|flowchart\s+LR/.test(this.code);
    const edges: string[][] = [];
    const nodes: string[] = [];
    const lines = this.code.split('\n');
    for (let i = 0; i < lines.length; i++) {
      const match = /([A-Za-z0-9_]+)\s*[-=.]+>+\s*\|?([^|]*)\|?\s*([A-Za-z0-9_]+)/.exec(lines[i]);
      if (match !== null) {
        const from = match[1];
        const to = match[3];
        const label = match[2].trim();
        if (!nodes.includes(from)) {
          nodes.push(from);
        }
        if (!nodes.includes(to)) {
          nodes.push(to);
        }
        edges.push([from, to, label]);
      }
    }
    if (nodes.length === 0) {
      return;
    }
    ctx.font = '13px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const gap = isHorizontal ? width / (nodes.length + 1) : height / (nodes.length + 1);
    const positions = new Map<string, number>();
    for (let i = 0; i < nodes.length; i++) {
      positions.set(nodes[i], gap * (i + 1));
    }
    ctx.strokeStyle = colors.labelTertiary;
    ctx.lineWidth = 1.3;
    for (let i = 0; i < edges.length; i++) {
      const from = positions.get(edges[i][0]);
      const to = positions.get(edges[i][1]);
      if (from === undefined || to === undefined) {
        continue;
      }
      if (isHorizontal) {
        const y = height / 2;
        ctx.beginPath();
        ctx.moveTo(from + 54, y);
        ctx.lineTo(to - 54, y);
        ctx.stroke();
        this.arrow(ctx, to - 54, y, 1);
        if (edges[i][2].length > 0) {
          ctx.fillStyle = colors.labelSecondary;
          ctx.fillText(edges[i][2], (from + to) / 2, y - 10);
        }
      } else {
        const x = width / 2;
        ctx.beginPath();
        ctx.moveTo(x, from + 26);
        ctx.lineTo(x, to - 26);
        ctx.stroke();
        this.arrow(ctx, x, to - 26, 0);
        if (edges[i][2].length > 0) {
          ctx.fillStyle = colors.labelSecondary;
          ctx.fillText(edges[i][2], x + 42, (from + to) / 2);
        }
      }
    }
    for (let i = 0; i < nodes.length; i++) {
      const label = this.nodeLabel(nodes[i]);
      const pos = positions.get(nodes[i]);
      if (pos === undefined) {
        continue;
      }
      const boxW = Math.max(74, Math.min(150, label.length * 14 + 24));
      const boxH = 38;
      const x = isHorizontal ? pos - boxW / 2 : width / 2 - boxW / 2;
      const y = isHorizontal ? height / 2 - boxH / 2 : pos - boxH / 2;
      ctx.fillStyle = colors.bgLayer3;
      ctx.strokeStyle = colors.borderL2;
      ctx.beginPath();
      ctx.roundRect(x, y, boxW, boxH, 9);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = colors.labelPrimary;
      ctx.fillText(label.length > 18 ? `${label.substring(0, 18)}…` : label, x + boxW / 2, y + boxH / 2);
    }
  }

  private arrow(ctx: CanvasRenderingContext2D, x: number, y: number, direction: number): void {
    ctx.beginPath();
    if (direction === 1) {
      ctx.moveTo(x - 7, y - 4);
      ctx.lineTo(x, y);
      ctx.lineTo(x - 7, y + 4);
    } else {
      ctx.moveTo(x - 4, y - 7);
      ctx.lineTo(x, y);
      ctx.lineTo(x + 4, y - 7);
    }
    ctx.stroke();
  }

  build() {
    Canvas(this.context)
      .width('100%')
      .height('100%')
      .onReady(() => {
        this.draw();
      })
  }
}
