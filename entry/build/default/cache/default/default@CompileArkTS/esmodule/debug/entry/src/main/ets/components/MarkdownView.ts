if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface MermaidCanvas_Params {
    code?: string;
    themeVersion?: number;
    settings?: RenderingContextSettings;
    context?: CanvasRenderingContext2D;
}
interface MermaidView_Params {
    code?: string;
    themeVersion?: number;
    showCode?: boolean;
}
interface CodeBlockView_Params {
    language?: string;
    code?: string;
    themeVersion?: number;
    copied?: boolean;
    timer?: number;
}
interface MarkdownView_Params {
    content?: string;
    thinking?: boolean;
    sourcesCount?: number;
    themeVersion?: number;
    blocks?: MdBlock[];
}
interface MathText_Params {
    formula?: string;
    color?: string;
    fontSize?: number;
}
import { AppTheme } from "@normalized:N&&&entry/src/main/ets/core/Theme&";
import type { ThemeColors } from "@normalized:N&&&entry/src/main/ets/core/Theme&";
import { Actions } from "@normalized:N&&&entry/src/main/ets/core/Actions&";
import { I18n } from "@normalized:N&&&entry/src/main/ets/core/I18n&";
import { MarkdownParser } from "@normalized:N&&&entry/src/main/ets/components/MarkdownParser&";
import type { MdBlock, MdToken } from "@normalized:N&&&entry/src/main/ets/components/MarkdownParser&";
class CodeBox {
    language: string = '';
    code: string = '';
    copied: boolean = false;
}
export class MathText extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__formula = new SynchedPropertySimpleOneWayPU(params.formula, this, "formula");
        this.__color = new SynchedPropertySimpleOneWayPU(params.color, this, "color");
        this.__fontSize = new SynchedPropertySimpleOneWayPU(params.fontSize, this, "fontSize");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: MathText_Params) {
        if (params.formula === undefined) {
            this.__formula.set('');
        }
        if (params.color === undefined) {
            this.__color.set('#0F1115');
        }
        if (params.fontSize === undefined) {
            this.__fontSize.set(17);
        }
    }
    updateStateVars(params: MathText_Params) {
        this.__formula.reset(params.formula);
        this.__color.reset(params.color);
        this.__fontSize.reset(params.fontSize);
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__formula.purgeDependencyOnElmtId(rmElmtId);
        this.__color.purgeDependencyOnElmtId(rmElmtId);
        this.__fontSize.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__formula.aboutToBeDeleted();
        this.__color.aboutToBeDeleted();
        this.__fontSize.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __formula: SynchedPropertySimpleOneWayPU<string>;
    get formula() {
        return this.__formula.get();
    }
    set formula(newValue: string) {
        this.__formula.set(newValue);
    }
    private __color: SynchedPropertySimpleOneWayPU<string>;
    get color() {
        return this.__color.get();
    }
    set color(newValue: string) {
        this.__color.set(newValue);
    }
    private __fontSize: SynchedPropertySimpleOneWayPU<number>;
    get fontSize() {
        return this.__fontSize.get();
    }
    set fontSize(newValue: number) {
        this.__fontSize.set(newValue);
    }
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
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.readable());
            Text.fontSize(this.fontSize);
            Text.fontFamily('HarmonyOS Sans');
            Text.fontStyle(FontStyle.Italic);
            Text.fontColor(this.color);
            Text.lineHeight(this.fontSize + 9);
        }, Text);
        Text.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    public __resetStateVarsOnReuse__Internal(params: Object): void {
    }
}
export class MarkdownView extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__content = new SynchedPropertySimpleOneWayPU(params.content, this, "content");
        this.__thinking = new SynchedPropertySimpleOneWayPU(params.thinking, this, "thinking");
        this.__sourcesCount = new SynchedPropertySimpleOneWayPU(params.sourcesCount, this, "sourcesCount");
        this.__themeVersion = this.createStorageProp('themeVersion', 0, "themeVersion");
        this.__blocks = new ObservedPropertyObjectPU([], this, "blocks");
        this.setInitiallyProvidedValue(params);
        this.declareWatch("content", this.onContentChanged);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: MarkdownView_Params) {
        if (params.content === undefined) {
            this.__content.set('');
        }
        if (params.thinking === undefined) {
            this.__thinking.set(false);
        }
        if (params.sourcesCount === undefined) {
            this.__sourcesCount.set(0);
        }
        if (params.blocks !== undefined) {
            this.blocks = params.blocks;
        }
    }
    updateStateVars(params: MarkdownView_Params) {
        this.__content.reset(params.content);
        this.__thinking.reset(params.thinking);
        this.__sourcesCount.reset(params.sourcesCount);
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__content.purgeDependencyOnElmtId(rmElmtId);
        this.__thinking.purgeDependencyOnElmtId(rmElmtId);
        this.__sourcesCount.purgeDependencyOnElmtId(rmElmtId);
        this.__themeVersion.purgeDependencyOnElmtId(rmElmtId);
        this.__blocks.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__content.aboutToBeDeleted();
        this.__thinking.aboutToBeDeleted();
        this.__sourcesCount.aboutToBeDeleted();
        this.__themeVersion.aboutToBeDeleted();
        this.__blocks.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __content: SynchedPropertySimpleOneWayPU<string>;
    get content() {
        return this.__content.get();
    }
    set content(newValue: string) {
        this.__content.set(newValue);
    }
    private __thinking: SynchedPropertySimpleOneWayPU<boolean>;
    get thinking() {
        return this.__thinking.get();
    }
    set thinking(newValue: boolean) {
        this.__thinking.set(newValue);
    }
    private __sourcesCount: SynchedPropertySimpleOneWayPU<number>;
    get sourcesCount() {
        return this.__sourcesCount.get();
    }
    set sourcesCount(newValue: number) {
        this.__sourcesCount.set(newValue);
    }
    private __themeVersion: ObservedPropertyAbstractPU<number>;
    get themeVersion() {
        return this.__themeVersion.get();
    }
    set themeVersion(newValue: number) {
        this.__themeVersion.set(newValue);
    }
    private __blocks: ObservedPropertyObjectPU<MdBlock[]>;
    get blocks() {
        return this.__blocks.get();
    }
    set blocks(newValue: MdBlock[]) {
        this.__blocks.set(newValue);
    }
    aboutToAppear(): void {
        this.blocks = MarkdownParser.parse(this.content);
    }
    onContentChanged(): void {
        this.blocks = MarkdownParser.parse(this.content);
    }
    colors(): ThemeColors {
        return AppTheme.c();
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('100%');
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = (_item, index: number) => {
                const block = _item;
                this.blockView.bind(this)(block, index);
            };
            this.forEachUpdateFunction(elmtId, this.blocks, forEachItemGenFunction, (block: MdBlock, index: number) => `${index}_${block.type}_${block.text.length}`, true, true);
        }, ForEach);
        ForEach.pop();
        Column.pop();
    }
    inlineText(tokens: MdToken[], parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create();
            Text.fontSize(this.thinking ? 14 : 16);
            Text.lineHeight(this.thinking ? 23 : 28);
            Text.fontColor(this.thinking ? this.colors().labelSecondary : this.colors().labelPrimary);
            Text.width('100%');
        }, Text);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const token = _item;
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    If.create();
                    if (token.kind === 'code') {
                        this.ifElseBranchUpdateFunction(0, () => {
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Span.create(token.text);
                                Span.fontFamily('monospace');
                                Span.fontColor(this.colors().brandText);
                                Span.fontSize(this.thinking ? 14 : 15);
                            }, Span);
                        });
                    }
                    else if (token.kind === 'bold') {
                        this.ifElseBranchUpdateFunction(1, () => {
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Span.create(token.text);
                                Span.fontWeight(FontWeight.Bold);
                            }, Span);
                        });
                    }
                    else if (token.kind === 'italic') {
                        this.ifElseBranchUpdateFunction(2, () => {
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Span.create(token.text);
                                Span.fontStyle(FontStyle.Italic);
                            }, Span);
                        });
                    }
                    else if (token.kind === 'strike') {
                        this.ifElseBranchUpdateFunction(3, () => {
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Span.create(token.text);
                                Span.decoration({ type: TextDecorationType.LineThrough, color: this.colors().labelSecondary });
                            }, Span);
                        });
                    }
                    else if (token.kind === 'link') {
                        this.ifElseBranchUpdateFunction(4, () => {
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Span.create(token.text);
                                Span.fontColor(this.colors().brandText);
                                Span.decoration({ type: TextDecorationType.None, color: this.colors().brandText });
                                Span.onClick(() => {
                                    Actions.openUrl(token.url);
                                });
                            }, Span);
                        });
                    }
                    else if (token.kind === 'math') {
                        this.ifElseBranchUpdateFunction(5, () => {
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Span.create(MarkdownParser.mathToText(token.text));
                                Span.fontStyle(FontStyle.Italic);
                                Span.fontColor(this.colors().brandText);
                            }, Span);
                        });
                    }
                    else {
                        this.ifElseBranchUpdateFunction(6, () => {
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Span.create(token.text);
                            }, Span);
                        });
                    }
                }, If);
                If.pop();
            };
            this.forEachUpdateFunction(elmtId, tokens, forEachItemGenFunction, (token: MdToken, index: number) => `${index}_${token.kind}_${token.text.length}`, false, true);
        }, ForEach);
        ForEach.pop();
        Text.pop();
    }
    blockView(block: MdBlock, index: number, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (block.type === 'heading') {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(block.text);
                        Text.fontSize(block.level === 1 ? 22 : block.level === 2 ? 20 : 18);
                        Text.fontWeight(FontWeight.Bold);
                        Text.fontColor(this.colors().labelPrimary);
                        Text.lineHeight(block.level === 1 ? 32 : 28);
                        Text.margin({ top: 18, bottom: 8 });
                        Text.width('100%');
                    }, Text);
                    Text.pop();
                });
            }
            else if (block.type === 'paragraph') {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('100%');
                        Column.margin({ top: this.thinking ? 3 : 8, bottom: this.thinking ? 3 : 8 });
                    }, Column);
                    this.inlineText.bind(this)(block.tokens);
                    Column.pop();
                });
            }
            else if (block.type === 'code') {
                this.ifElseBranchUpdateFunction(2, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('100%');
                        Column.margin({ top: 10, bottom: 10 });
                    }, Column);
                    {
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            if (isInitialRender) {
                                let componentCall = new CodeBlockView(this, { language: block.language, code: block.text }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/components/MarkdownView.ets", line: 133, col: 9 });
                                ViewPU.create(componentCall);
                                let paramsLambda = () => {
                                    return {
                                        language: block.language,
                                        code: block.text
                                    };
                                };
                                componentCall.paramsGenerator_ = paramsLambda;
                            }
                            else {
                                this.updateStateVarsOfChildByElmtId(elmtId, {
                                    language: block.language, code: block.text
                                });
                            }
                        }, { name: "CodeBlockView" });
                    }
                    Column.pop();
                });
            }
            else if (block.type === 'mermaid') {
                this.ifElseBranchUpdateFunction(3, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('100%');
                        Column.margin({ top: 10, bottom: 10 });
                    }, Column);
                    {
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            if (isInitialRender) {
                                let componentCall = new MermaidView(this, { code: block.text }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/components/MarkdownView.ets", line: 139, col: 9 });
                                ViewPU.create(componentCall);
                                let paramsLambda = () => {
                                    return {
                                        code: block.text
                                    };
                                };
                                componentCall.paramsGenerator_ = paramsLambda;
                            }
                            else {
                                this.updateStateVarsOfChildByElmtId(elmtId, {
                                    code: block.text
                                });
                            }
                        }, { name: "MermaidView" });
                    }
                    Column.pop();
                });
            }
            else if (block.type === 'math') {
                this.ifElseBranchUpdateFunction(4, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('100%');
                        Column.padding(12);
                        Column.backgroundColor(this.colors().codeBlock);
                        Column.borderRadius(10);
                        Column.margin({ top: 8, bottom: 8 });
                    }, Column);
                    {
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            if (isInitialRender) {
                                let componentCall = new MathText(this, { formula: block.text, color: this.colors().labelPrimary, fontSize: 18 }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/components/MarkdownView.ets", line: 145, col: 9 });
                                ViewPU.create(componentCall);
                                let paramsLambda = () => {
                                    return {
                                        formula: block.text,
                                        color: this.colors().labelPrimary,
                                        fontSize: 18
                                    };
                                };
                                componentCall.paramsGenerator_ = paramsLambda;
                            }
                            else {
                                this.updateStateVarsOfChildByElmtId(elmtId, {
                                    formula: block.text, color: this.colors().labelPrimary, fontSize: 18
                                });
                            }
                        }, { name: "MathText" });
                    }
                    Column.pop();
                });
            }
            else if (block.type === 'list') {
                this.ifElseBranchUpdateFunction(5, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('100%');
                        Column.margin({ top: 4, bottom: 6 });
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = (_item, itemIndex: number) => {
                            const item = _item;
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Row.create();
                                Row.width('100%');
                                Row.alignItems(VerticalAlign.Top);
                                Row.margin({ top: 2 });
                            }, Row);
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Text.create(block.ordered ? `${itemIndex + 1}.` : '•');
                                Text.fontSize(15);
                                Text.fontColor(this.colors().labelSecondary);
                                Text.width(22);
                                Text.lineHeight(26);
                            }, Text);
                            Text.pop();
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Text.create(MarkdownParser.tokenize(item).map((t: MdToken) => t.text).join(''));
                                Text.fontSize(this.thinking ? 14 : 16);
                                Text.lineHeight(this.thinking ? 23 : 26);
                                Text.fontColor(this.thinking ? this.colors().labelSecondary : this.colors().labelPrimary);
                                Text.layoutWeight(1);
                            }, Text);
                            Text.pop();
                            Row.pop();
                        };
                        this.forEachUpdateFunction(elmtId, block.items, forEachItemGenFunction, (item: string, itemIndex: number) => `${itemIndex}_${item.length}`, true, true);
                    }, ForEach);
                    ForEach.pop();
                    Column.pop();
                });
            }
            else if (block.type === 'quote') {
                this.ifElseBranchUpdateFunction(6, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.width('100%');
                        Row.alignItems(VerticalAlign.Top);
                        Row.margin({ top: 8, bottom: 8 });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Divider.create();
                        Divider.vertical(true);
                        Divider.height('100%');
                        Divider.strokeWidth(2);
                        Divider.color(this.colors().labelCaption);
                    }, Divider);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.layoutWeight(1);
                        Column.padding({ left: 12 });
                    }, Column);
                    this.inlineText.bind(this)(block.tokens);
                    Column.pop();
                    Row.pop();
                });
            }
            else if (block.type === 'table') {
                this.ifElseBranchUpdateFunction(7, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Scroll.create();
                        Scroll.scrollable(ScrollDirection.Horizontal);
                        Scroll.width('100%');
                        Scroll.margin({ top: 10, bottom: 10 });
                    }, Scroll);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.borderRadius(10);
                        Column.border({ width: 1, color: this.colors().borderL2 });
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = (_item, rowIndex: number) => {
                            const row = _item;
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Row.create();
                                Row.backgroundColor(rowIndex === 0 ? this.colors().codeBanner : Color.Transparent);
                            }, Row);
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                ForEach.create();
                                const forEachItemGenFunction = _item => {
                                    const cell = _item;
                                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                                        Text.create(cell);
                                        Text.fontSize(14);
                                        Text.lineHeight(23);
                                        Text.fontWeight(rowIndex === 0 ? FontWeight.Medium : FontWeight.Normal);
                                        Text.fontColor(this.colors().labelPrimary);
                                        Text.padding({ left: 12, right: 12, top: 8, bottom: 8 });
                                        Text.constraintSize({ minWidth: 100 });
                                        Text.border({
                                            width: { bottom: 1 },
                                            color: this.colors().borderL2
                                        });
                                    }, Text);
                                    Text.pop();
                                };
                                this.forEachUpdateFunction(elmtId, row, forEachItemGenFunction, (cell: string, cellIndex: number) => `${cellIndex}_${cell.length}`, false, true);
                            }, ForEach);
                            ForEach.pop();
                            Row.pop();
                        };
                        this.forEachUpdateFunction(elmtId, block.rows, forEachItemGenFunction, (row: string[], rowIndex: number) => `${rowIndex}_${row.length}`, true, true);
                    }, ForEach);
                    ForEach.pop();
                    Column.pop();
                    Scroll.pop();
                });
            }
            else if (block.type === 'hr') {
                this.ifElseBranchUpdateFunction(8, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Divider.create();
                        Divider.strokeWidth(1);
                        Divider.color(this.colors().borderL2);
                        Divider.margin({ top: 18, bottom: 18 });
                        Divider.width('100%');
                    }, Divider);
                });
            }
            else {
                this.ifElseBranchUpdateFunction(9, () => {
                });
            }
        }, If);
        If.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    public __resetStateVarsOnReuse__Internal(params: Object): void {
        this.__themeVersion.resetSource();
    }
}
export class CodeBlockView extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__language = new SynchedPropertySimpleOneWayPU(params.language, this, "language");
        this.__code = new SynchedPropertySimpleOneWayPU(params.code, this, "code");
        this.__themeVersion = this.createStorageProp('themeVersion', 0, "themeVersion");
        this.__copied = new ObservedPropertySimplePU(false, this, "copied");
        this.timer = -1;
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: CodeBlockView_Params) {
        if (params.language === undefined) {
            this.__language.set('');
        }
        if (params.code === undefined) {
            this.__code.set('');
        }
        if (params.copied !== undefined) {
            this.copied = params.copied;
        }
        if (params.timer !== undefined) {
            this.timer = params.timer;
        }
    }
    updateStateVars(params: CodeBlockView_Params) {
        this.__language.reset(params.language);
        this.__code.reset(params.code);
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__language.purgeDependencyOnElmtId(rmElmtId);
        this.__code.purgeDependencyOnElmtId(rmElmtId);
        this.__themeVersion.purgeDependencyOnElmtId(rmElmtId);
        this.__copied.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__language.aboutToBeDeleted();
        this.__code.aboutToBeDeleted();
        this.__themeVersion.aboutToBeDeleted();
        this.__copied.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __language: SynchedPropertySimpleOneWayPU<string>;
    get language() {
        return this.__language.get();
    }
    set language(newValue: string) {
        this.__language.set(newValue);
    }
    private __code: SynchedPropertySimpleOneWayPU<string>;
    get code() {
        return this.__code.get();
    }
    set code(newValue: string) {
        this.__code.set(newValue);
    }
    private __themeVersion: ObservedPropertyAbstractPU<number>;
    get themeVersion() {
        return this.__themeVersion.get();
    }
    set themeVersion(newValue: number) {
        this.__themeVersion.set(newValue);
    }
    private __copied: ObservedPropertySimplePU<boolean>;
    get copied() {
        return this.__copied.get();
    }
    set copied(newValue: boolean) {
        this.__copied.set(newValue);
    }
    private timer: number;
    colors(): ThemeColors {
        return AppTheme.c();
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('100%');
            Column.backgroundColor(this.colors().codeBlock);
            Column.borderRadius(12);
            Column.clip(true);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.height(34);
            Row.backgroundColor(this.colors().codeBanner);
            Row.borderRadius({ topLeft: 12, topRight: 12 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.language.length > 0 ? this.language : 'code');
            Text.fontSize(12);
            Text.fontFamily('monospace');
            Text.fontColor(this.colors().labelPrimary);
            Text.margin({ left: 8 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
        }, Blank);
        Blank.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create({ space: 4 });
            Row.padding({ left: 8, right: 8, top: 5, bottom: 5 });
            Row.borderRadius(8);
            Row.onClick(() => {
                Actions.copyText(this.code).then((ok: boolean) => {
                    if (ok) {
                        this.copied = true;
                        if (this.timer >= 0) {
                            clearTimeout(this.timer);
                        }
                        this.timer = setTimeout(() => {
                            this.copied = false;
                        }, 1500);
                    }
                    else {
                        Actions.toast(I18n.t('copyFailed'));
                    }
                });
            });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Image.create(this.copied ? { "id": 16777228, "type": 20000, params: [], "bundleName": "com.example.deepseekharmony", "moduleName": "entry" } : { "id": 16777236, "type": 20000, params: [], "bundleName": "com.example.deepseekharmony", "moduleName": "entry" });
            Image.width(14);
            Image.height(14);
            Image.fillColor(this.colors().labelSecondary);
        }, Image);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.copied ? I18n.t('copied') : I18n.t('copy'));
            Text.fontSize(12);
            Text.fontColor(this.colors().labelSecondary);
        }, Text);
        Text.pop();
        Row.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Scroll.create();
            Scroll.scrollable(ScrollDirection.Horizontal);
            Scroll.width('100%');
        }, Scroll);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.code);
            Text.fontSize(13);
            Text.lineHeight(22);
            Text.fontFamily('monospace');
            Text.fontColor(this.colors().labelPrimary);
            Text.textAlign(TextAlign.Start);
            Text.padding(14);
            Text.width('100%');
        }, Text);
        Text.pop();
        Scroll.pop();
        Column.pop();
    }
    aboutToDisappear(): void {
        if (this.timer >= 0) {
            clearTimeout(this.timer);
        }
    }
    rerender() {
        this.updateDirtyElements();
    }
    public __resetStateVarsOnReuse__Internal(params: Object): void {
        this.__themeVersion.resetSource();
    }
}
export class MermaidView extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__code = new SynchedPropertySimpleOneWayPU(params.code, this, "code");
        this.__themeVersion = this.createStorageProp('themeVersion', 0, "themeVersion");
        this.__showCode = new ObservedPropertySimplePU(false, this, "showCode");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: MermaidView_Params) {
        if (params.code === undefined) {
            this.__code.set('');
        }
        if (params.showCode !== undefined) {
            this.showCode = params.showCode;
        }
    }
    updateStateVars(params: MermaidView_Params) {
        this.__code.reset(params.code);
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__code.purgeDependencyOnElmtId(rmElmtId);
        this.__themeVersion.purgeDependencyOnElmtId(rmElmtId);
        this.__showCode.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__code.aboutToBeDeleted();
        this.__themeVersion.aboutToBeDeleted();
        this.__showCode.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __code: SynchedPropertySimpleOneWayPU<string>;
    get code() {
        return this.__code.get();
    }
    set code(newValue: string) {
        this.__code.set(newValue);
    }
    private __themeVersion: ObservedPropertyAbstractPU<number>;
    get themeVersion() {
        return this.__themeVersion.get();
    }
    set themeVersion(newValue: number) {
        this.__themeVersion.set(newValue);
    }
    private __showCode: ObservedPropertySimplePU<boolean>;
    get showCode() {
        return this.__showCode.get();
    }
    set showCode(newValue: boolean) {
        this.__showCode.set(newValue);
    }
    colors(): ThemeColors {
        return AppTheme.c();
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('100%');
            Column.backgroundColor(this.colors().codeBlock);
            Column.borderRadius(12);
            Column.clip(true);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.height(34);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('Mermaid');
            Text.fontSize(12);
            Text.fontFamily('monospace');
            Text.fontColor(this.colors().labelSecondary);
            Text.margin({ left: 10 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
        }, Blank);
        Blank.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.showCode ? I18n.t('mermaidDiagram') : I18n.t('mermaidCode'));
            Text.fontSize(12);
            Text.fontColor(this.colors().brandText);
            Text.padding({ left: 8, right: 10 });
            Text.onClick(() => {
                this.showCode = !this.showCode;
            });
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.showCode) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.code);
                        Text.fontSize(12);
                        Text.fontFamily('monospace');
                        Text.fontColor(this.colors().labelPrimary);
                        Text.padding(12);
                        Text.width('100%');
                    }, Text);
                    Text.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        __Common__.create();
                        __Common__.width('100%');
                        __Common__.height(180);
                    }, __Common__);
                    {
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            if (isInitialRender) {
                                let componentCall = new MermaidCanvas(this, { code: this.code }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/components/MarkdownView.ets", line: 343, col: 9 });
                                ViewPU.create(componentCall);
                                let paramsLambda = () => {
                                    return {
                                        code: this.code
                                    };
                                };
                                componentCall.paramsGenerator_ = paramsLambda;
                            }
                            else {
                                this.updateStateVarsOfChildByElmtId(elmtId, {
                                    code: this.code
                                });
                            }
                        }, { name: "MermaidCanvas" });
                    }
                    __Common__.pop();
                });
            }
        }, If);
        If.pop();
        Column.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    public __resetStateVarsOnReuse__Internal(params: Object): void {
        this.__themeVersion.resetSource();
    }
}
export class MermaidCanvas extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__code = new SynchedPropertySimpleOneWayPU(params.code, this, "code");
        this.__themeVersion = this.createStorageProp('themeVersion', 0, "themeVersion");
        this.settings = new RenderingContextSettings(true);
        this.context = new CanvasRenderingContext2D(this.settings);
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: MermaidCanvas_Params) {
        if (params.code === undefined) {
            this.__code.set('');
        }
        if (params.settings !== undefined) {
            this.settings = params.settings;
        }
        if (params.context !== undefined) {
            this.context = params.context;
        }
    }
    updateStateVars(params: MermaidCanvas_Params) {
        this.__code.reset(params.code);
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__code.purgeDependencyOnElmtId(rmElmtId);
        this.__themeVersion.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__code.aboutToBeDeleted();
        this.__themeVersion.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __code: SynchedPropertySimpleOneWayPU<string>;
    get code() {
        return this.__code.get();
    }
    set code(newValue: string) {
        this.__code.set(newValue);
    }
    private __themeVersion: ObservedPropertyAbstractPU<number>;
    get themeVersion() {
        return this.__themeVersion.get();
    }
    set themeVersion(newValue: number) {
        this.__themeVersion.set(newValue);
    }
    private settings: RenderingContextSettings;
    private context: CanvasRenderingContext2D;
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
            }
            else {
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
        }
        else {
            ctx.moveTo(x - 4, y - 7);
            ctx.lineTo(x, y);
            ctx.lineTo(x + 4, y - 7);
        }
        ctx.stroke();
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Canvas.create(this.context);
            Canvas.width('100%');
            Canvas.height('100%');
            Canvas.onReady(() => {
                this.draw();
            });
        }, Canvas);
        Canvas.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    public __resetStateVarsOnReuse__Internal(params: Object): void {
        this.__themeVersion.resetSource();
    }
}
