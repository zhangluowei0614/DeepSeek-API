if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface MessageItem_Params {
    message?: ChatMessage;
    sessionId?: string;
    isLast?: boolean;
    chatVersion?: number;
    themeVersion?: number;
    ttsMessageId?: string;
    editing?: boolean;
    editText?: string;
    reasoningOpen?: boolean;
    onOpenSources?: (sources: SourceItem[]) => void;
}
import { AppTheme } from "@normalized:N&&&entry/src/main/ets/core/Theme&";
import type { ThemeColors } from "@normalized:N&&&entry/src/main/ets/core/Theme&";
import { I18n } from "@normalized:N&&&entry/src/main/ets/core/I18n&";
import { Actions } from "@normalized:N&&&entry/src/main/ets/core/Actions&";
import { ChatStore } from "@normalized:N&&&entry/src/main/ets/service/ChatStore&";
import { ChatRepository } from "@normalized:N&&&entry/src/main/ets/service/ChatRepository&";
import { ChatTree } from "@normalized:N&&&entry/src/main/ets/service/ChatTree&";
import type { MessageVersions } from "@normalized:N&&&entry/src/main/ets/service/ChatTree&";
import { ReplyBuilder } from "@normalized:N&&&entry/src/main/ets/service/ReplyModel&";
import type { ReplyStep, ReplyView } from "@normalized:N&&&entry/src/main/ets/service/ReplyModel&";
import { SpeechService } from "@normalized:N&&&entry/src/main/ets/service/SpeechService&";
import { ReplyStatus } from "@normalized:N&&&entry/src/main/ets/model/Models&";
import type { ChatMessage, FileAttachment, SourceItem } from "@normalized:N&&&entry/src/main/ets/model/Models&";
import { MarkdownView } from "@normalized:N&&&entry/src/main/ets/components/MarkdownView&";
export class MessageItem extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__message = new SynchedPropertyObjectOneWayPU(params.message, this, "message");
        this.__sessionId = new SynchedPropertySimpleOneWayPU(params.sessionId, this, "sessionId");
        this.__isLast = new SynchedPropertySimpleOneWayPU(params.isLast, this, "isLast");
        this.__chatVersion = this.createStorageLink('chatVersion', 0, "chatVersion");
        this.__themeVersion = this.createStorageProp('themeVersion', 0, "themeVersion");
        this.__ttsMessageId = this.createStorageLink('ttsMessageId', '', "ttsMessageId");
        this.__editing = new ObservedPropertySimplePU(false, this, "editing");
        this.__editText = new ObservedPropertySimplePU('', this, "editText");
        this.__reasoningOpen = new ObservedPropertySimplePU(true, this, "reasoningOpen");
        this.onOpenSources = () => { };
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: MessageItem_Params) {
        if (params.message === undefined) {
            this.__message.set({} as ChatMessage);
        }
        if (params.sessionId === undefined) {
            this.__sessionId.set('');
        }
        if (params.isLast === undefined) {
            this.__isLast.set(false);
        }
        if (params.editing !== undefined) {
            this.editing = params.editing;
        }
        if (params.editText !== undefined) {
            this.editText = params.editText;
        }
        if (params.reasoningOpen !== undefined) {
            this.reasoningOpen = params.reasoningOpen;
        }
        if (params.onOpenSources !== undefined) {
            this.onOpenSources = params.onOpenSources;
        }
    }
    updateStateVars(params: MessageItem_Params) {
        this.__message.reset(params.message);
        this.__sessionId.reset(params.sessionId);
        this.__isLast.reset(params.isLast);
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__message.purgeDependencyOnElmtId(rmElmtId);
        this.__sessionId.purgeDependencyOnElmtId(rmElmtId);
        this.__isLast.purgeDependencyOnElmtId(rmElmtId);
        this.__chatVersion.purgeDependencyOnElmtId(rmElmtId);
        this.__themeVersion.purgeDependencyOnElmtId(rmElmtId);
        this.__ttsMessageId.purgeDependencyOnElmtId(rmElmtId);
        this.__editing.purgeDependencyOnElmtId(rmElmtId);
        this.__editText.purgeDependencyOnElmtId(rmElmtId);
        this.__reasoningOpen.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__message.aboutToBeDeleted();
        this.__sessionId.aboutToBeDeleted();
        this.__isLast.aboutToBeDeleted();
        this.__chatVersion.aboutToBeDeleted();
        this.__themeVersion.aboutToBeDeleted();
        this.__ttsMessageId.aboutToBeDeleted();
        this.__editing.aboutToBeDeleted();
        this.__editText.aboutToBeDeleted();
        this.__reasoningOpen.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __message: SynchedPropertySimpleOneWayPU<ChatMessage>;
    get message() {
        return this.__message.get();
    }
    set message(newValue: ChatMessage) {
        this.__message.set(newValue);
    }
    private __sessionId: SynchedPropertySimpleOneWayPU<string>;
    get sessionId() {
        return this.__sessionId.get();
    }
    set sessionId(newValue: string) {
        this.__sessionId.set(newValue);
    }
    private __isLast: SynchedPropertySimpleOneWayPU<boolean>;
    get isLast() {
        return this.__isLast.get();
    }
    set isLast(newValue: boolean) {
        this.__isLast.set(newValue);
    }
    private __chatVersion: ObservedPropertyAbstractPU<number>;
    get chatVersion() {
        return this.__chatVersion.get();
    }
    set chatVersion(newValue: number) {
        this.__chatVersion.set(newValue);
    }
    private __themeVersion: ObservedPropertyAbstractPU<number>;
    get themeVersion() {
        return this.__themeVersion.get();
    }
    set themeVersion(newValue: number) {
        this.__themeVersion.set(newValue);
    }
    private __ttsMessageId: ObservedPropertyAbstractPU<string>;
    get ttsMessageId() {
        return this.__ttsMessageId.get();
    }
    set ttsMessageId(newValue: string) {
        this.__ttsMessageId.set(newValue);
    }
    private __editing: ObservedPropertySimplePU<boolean>;
    get editing() {
        return this.__editing.get();
    }
    set editing(newValue: boolean) {
        this.__editing.set(newValue);
    }
    private __editText: ObservedPropertySimplePU<string>;
    get editText() {
        return this.__editText.get();
    }
    set editText(newValue: string) {
        this.__editText.set(newValue);
    }
    private __reasoningOpen: ObservedPropertySimplePU<boolean>;
    get reasoningOpen() {
        return this.__reasoningOpen.get();
    }
    set reasoningOpen(newValue: boolean) {
        this.__reasoningOpen.set(newValue);
    }
    private onOpenSources: (sources: SourceItem[]) => void;
    colors(): ThemeColors {
        return AppTheme.c();
    }
    view(): ReplyView {
        return ReplyBuilder.build(this.message, ChatStore.get().isStreaming());
    }
    versions(): MessageVersions {
        const session = ChatStore.get().activeSession();
        if (session === null) {
            return { ids: [], index: -1 };
        }
        return ChatTree.versions(session, this.message.id);
    }
    isStreaming(): boolean {
        return this.isLast && ChatStore.get().isStreaming();
    }
    shouldShowReasoning(): boolean {
        const view = this.view();
        return view.steps.length > 0 || (this.message.thinkingEnabled && this.isStreaming());
    }
    reasoningTitle(): string {
        const view = this.view();
        if (view.hasAnswer) {
            return I18n.t('messageThinkDuration', view.thinkingSeconds > 0 ? view.thinkingSeconds : 1);
        }
        if (!this.isStreaming()) {
            return I18n.t('messageThinkStopped');
        }
        let hasSearch = false;
        for (let i = 0; i < view.steps.length; i++) {
            if (view.steps[i].type === 'search' && view.steps[i].status === 'wip') {
                hasSearch = true;
            }
        }
        return hasSearch ? I18n.t('deepSearchSearching') : I18n.t('messageThinking');
    }
    canContinue(): boolean {
        if (!this.isLast || this.message.role !== 'assistant') {
            return false;
        }
        if (this.message.status !== ReplyStatus.STOPPED &&
            !(this.message.status === ReplyStatus.DONE && this.message.stopReason === 'max_tokens')) {
            return false;
        }
        if (this.message.stopReason === 'refusal') {
            return false;
        }
        for (let i = 0; i < this.message.blocks.length; i++) {
            const type = this.message.blocks[i].type;
            if (type === 'server_tool_use' || type === 'web_search_tool_result' ||
                type === 'web_fetch_tool_result') {
                return false;
            }
        }
        return true;
    }
    formatSize(bytes: number): string {
        if (bytes < 1024) {
            return `${bytes} B`;
        }
        const value = bytes / 1024;
        return `${value < 10 ? value.toFixed(1) : Math.round(value)} KB`;
    }
    extOf(name: string): string {
        const dot = name.lastIndexOf('.');
        return dot > 0 ? name.substring(dot + 1).toUpperCase() : 'FILE';
    }
    userFiles(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Flex.create({ wrap: FlexWrap.Wrap, justifyContent: FlexAlign.End, alignItems: ItemAlign.End });
            Flex.width('100%');
            Flex.constraintSize({ maxWidth: '86%' });
            Flex.margin({ bottom: 8 });
        }, Flex);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const file = _item;
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    If.create();
                    if (file.isImage) {
                        this.ifElseBranchUpdateFunction(0, () => {
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Image.create(ChatRepository.get().fileUriFor(file.localPath));
                                Image.width(this.message.files.length > 1 ? 90 : 120);
                                Image.height(this.message.files.length > 1 ? 90 : 120);
                                Image.borderRadius(14);
                                Image.objectFit(ImageFit.Cover);
                                Image.backgroundColor(this.colors().skeleton);
                                Image.onClick(() => {
                                    if (file.localPath.length > 0) {
                                        Actions.openUrl(ChatRepository.get().fileUriFor(file.localPath));
                                    }
                                });
                            }, Image);
                        });
                    }
                    else {
                        this.ifElseBranchUpdateFunction(1, () => {
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Row.create({ space: 8 });
                                Row.width(218);
                                Row.height(58);
                                Row.padding({ left: 12, right: 12 });
                                Row.backgroundColor(this.colors().inputMajor);
                                Row.borderRadius(14);
                                Row.borderWidth(1);
                                Row.borderColor(this.colors().borderL2);
                            }, Row);
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Image.create({ "id": 16777252, "type": 20000, params: [], "bundleName": "com.example.deepseekharmony", "moduleName": "entry" });
                                Image.width(20);
                                Image.height(20);
                                Image.fillColor(this.colors().labelTertiary);
                            }, Image);
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Column.create();
                                Column.layoutWeight(1);
                                Column.alignItems(HorizontalAlign.Start);
                            }, Column);
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Text.create(file.name);
                                Text.fontSize(13);
                                Text.maxLines(1);
                                Text.textOverflow({ overflow: TextOverflow.Ellipsis });
                                Text.fontColor(this.colors().labelPrimary);
                            }, Text);
                            Text.pop();
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Text.create(`${this.extOf(file.name)} ${this.formatSize(file.size)}`);
                                Text.fontSize(11);
                                Text.fontColor(this.colors().labelTertiary);
                                Text.margin({ top: 2 });
                            }, Text);
                            Text.pop();
                            Column.pop();
                            Row.pop();
                        });
                    }
                }, If);
                If.pop();
            };
            this.forEachUpdateFunction(elmtId, this.message.files, forEachItemGenFunction, (file: FileAttachment) => file.id, false, false);
        }, ForEach);
        ForEach.pop();
        Flex.pop();
    }
    branchSwitcher(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.versions().ids.length > 1) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create({ space: 2 });
                        Row.height(28);
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Image.create({ "id": 16777231, "type": 20000, params: [], "bundleName": "com.example.deepseekharmony", "moduleName": "entry" });
                        Image.width(16);
                        Image.height(16);
                        Image.fillColor(this.colors().labelTertiary);
                        Image.opacity(this.versions().index > 0 ? 1 : 0.25);
                        Image.onClick(() => {
                            const v = this.versions();
                            if (v.index > 0) {
                                ChatStore.get().selectVersion(v.ids[v.index - 1]);
                            }
                        });
                    }, Image);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(`${this.versions().index + 1} / ${this.versions().ids.length}`);
                        Text.fontSize(13);
                        Text.fontColor(this.colors().labelTertiary);
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Image.create({ "id": 16777232, "type": 20000, params: [], "bundleName": "com.example.deepseekharmony", "moduleName": "entry" });
                        Image.width(16);
                        Image.height(16);
                        Image.fillColor(this.colors().labelTertiary);
                        Image.opacity(this.versions().index < this.versions().ids.length - 1 ? 1 : 0.25);
                        Image.onClick(() => {
                            const v = this.versions();
                            if (v.index < v.ids.length - 1) {
                                ChatStore.get().selectVersion(v.ids[v.index + 1]);
                            }
                        });
                    }, Image);
                    Row.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
    }
    actionIcon(icon: Resource, onClick: () => void, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithChild();
            Button.width(30);
            Button.height(30);
            Button.padding(0);
            Button.backgroundColor(Color.Transparent);
            Button.onClick(onClick);
        }, Button);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Image.create(icon);
            Image.width(17);
            Image.height(17);
            Image.fillColor(this.colors().labelSecondary);
        }, Image);
        Button.pop();
    }
    stepRow(step: ReplyStep, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (step.type === 'thinking') {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.width('100%');
                        Row.alignItems(VerticalAlign.Top);
                        Row.padding({ top: 3, bottom: 5 });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width(16);
                        Column.padding({ top: 8 });
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Circle.create();
                        Circle.width(5);
                        Circle.height(5);
                        Circle.fill(this.colors().brand);
                    }, Circle);
                    Column.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.layoutWeight(1);
                    }, Column);
                    {
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            if (isInitialRender) {
                                let componentCall = new MarkdownView(this, { content: step.thinking, thinking: true }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/components/MessageItem.ets", line: 205, col: 11 });
                                ViewPU.create(componentCall);
                                let paramsLambda = () => {
                                    return {
                                        content: step.thinking,
                                        thinking: true
                                    };
                                };
                                componentCall.paramsGenerator_ = paramsLambda;
                            }
                            else {
                                this.updateStateVarsOfChildByElmtId(elmtId, {
                                    content: step.thinking, thinking: true
                                });
                            }
                        }, { name: "MarkdownView" });
                    }
                    Column.pop();
                    Row.pop();
                });
            }
            else if (step.type === 'search') {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create({ space: 7 });
                        Row.width('100%');
                        Row.height(34);
                        Row.onClick(() => {
                            if (step.results.length > 0) {
                                this.onOpenSources(step.results);
                            }
                        });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Image.create(step.status === 'failed' ? { "id": 16777265, "type": 20000, params: [], "bundleName": "com.example.deepseekharmony", "moduleName": "entry" } : { "id": 16777256, "type": 20000, params: [], "bundleName": "com.example.deepseekharmony", "moduleName": "entry" });
                        Image.width(15);
                        Image.height(15);
                        Image.fillColor(step.status === 'failed' ? this.colors().error : this.colors().labelSecondary);
                    }, Image);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.searchStepText(step));
                        Text.fontSize(14);
                        Text.lineHeight(22);
                        Text.fontColor(this.colors().labelSecondary);
                        Text.layoutWeight(1);
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        If.create();
                        if (step.results.length > 0) {
                            this.ifElseBranchUpdateFunction(0, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Image.create({ "id": 16777232, "type": 20000, params: [], "bundleName": "com.example.deepseekharmony", "moduleName": "entry" });
                                    Image.width(14);
                                    Image.height(14);
                                    Image.fillColor(this.colors().labelTertiary);
                                }, Image);
                            });
                        }
                        else {
                            this.ifElseBranchUpdateFunction(1, () => {
                            });
                        }
                    }, If);
                    If.pop();
                    Row.pop();
                });
            }
            else if (step.type === 'read_link' || step.type === 'open' || step.type === 'find') {
                this.ifElseBranchUpdateFunction(2, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create({ space: 7 });
                        Row.width('100%');
                        Row.padding({ top: 5, bottom: 5 });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Image.create(step.type === 'read_link' ? { "id": 16777245, "type": 20000, params: [], "bundleName": "com.example.deepseekharmony", "moduleName": "entry" } : { "id": 16777243, "type": 20000, params: [], "bundleName": "com.example.deepseekharmony", "moduleName": "entry" });
                        Image.width(15);
                        Image.height(15);
                        Image.fillColor(this.colors().labelSecondary);
                    }, Image);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.toolStepText(step));
                        Text.fontSize(14);
                        Text.lineHeight(22);
                        Text.fontColor(this.colors().labelSecondary);
                        Text.layoutWeight(1);
                        Text.maxLines(2);
                        Text.textOverflow({ overflow: TextOverflow.Ellipsis });
                    }, Text);
                    Text.pop();
                    Row.pop();
                });
            }
            else if (step.type === 'text') {
                this.ifElseBranchUpdateFunction(3, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        __Common__.create();
                        __Common__.width('100%');
                    }, __Common__);
                    {
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            if (isInitialRender) {
                                let componentCall = new MarkdownView(this, { content: step.markdown, thinking: true }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/components/MessageItem.ets", line: 249, col: 7 });
                                ViewPU.create(componentCall);
                                let paramsLambda = () => {
                                    return {
                                        content: step.markdown,
                                        thinking: true
                                    };
                                };
                                componentCall.paramsGenerator_ = paramsLambda;
                            }
                            else {
                                this.updateStateVarsOfChildByElmtId(elmtId, {
                                    content: step.markdown, thinking: true
                                });
                            }
                        }, { name: "MarkdownView" });
                    }
                    __Common__.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(4, () => {
                });
            }
        }, If);
        If.pop();
    }
    searchStepText(step: ReplyStep): string {
        if (step.status === 'wip') {
            if (step.queries.length > 0) {
                return `${I18n.t('toolSearchIntro')} ${step.queries[0]}`;
            }
            return I18n.t('messageSearching');
        }
        if (step.status === 'failed') {
            return I18n.t('toolSearchFail');
        }
        if (step.results.length === 0) {
            return I18n.t('toolSearchNoResult');
        }
        return step.results.length === 1
            ? I18n.t('messageSearchResult')
            : I18n.t('messageSearchResults', step.results.length);
    }
    toolStepText(step: ReplyStep): string {
        if (step.type === 'read_link') {
            if (step.pages.length > 0) {
                return `${I18n.t('readingLink')} ${step.pages[0].title}`;
            }
            return I18n.t('readingLink');
        }
        if (step.type === 'open') {
            return step.pages.length > 0
                ? `${step.pages.length} ${I18n.t('toolOpenViewAll')} · ${step.pages[0].title}`
                : I18n.t('toolOpensIntro', step.pages.length);
        }
        if (step.patterns.length > 0) {
            return `${I18n.t('toolFindIntro')} ${step.patterns[0]}`;
        }
        return I18n.t('toolFindFail');
    }
    reasoningArea(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('100%');
            Column.margin({ bottom: 6 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create({ space: 6 });
            Row.width('100%');
            Row.height(34);
            Row.onClick(() => {
                this.reasoningOpen = !this.reasoningOpen;
            });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Image.create({ "id": 16777261, "type": 20000, params: [], "bundleName": "com.example.deepseekharmony", "moduleName": "entry" });
            Image.width(16);
            Image.height(16);
            Image.fillColor(this.isStreaming() && !this.view().hasAnswer ? this.colors().brand :
                this.colors().labelSecondary);
        }, Image);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.reasoningTitle());
            Text.fontSize(16);
            Text.fontColor(this.colors().labelSecondary);
            Text.layoutWeight(1);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Image.create(this.reasoningOpen ? { "id": 16777230, "type": 20000, params: [], "bundleName": "com.example.deepseekharmony", "moduleName": "entry" } : { "id": 16777232, "type": 20000, params: [], "bundleName": "com.example.deepseekharmony", "moduleName": "entry" });
            Image.width(14);
            Image.height(14);
            Image.fillColor(this.colors().labelTertiary);
        }, Image);
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.reasoningOpen) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('100%');
                        Column.padding({ left: 4, right: 4, bottom: 4 });
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = (_item, index: number) => {
                            const step = _item;
                            this.stepRow.bind(this)(step);
                        };
                        this.forEachUpdateFunction(elmtId, this.view().steps, forEachItemGenFunction, (step: ReplyStep, index: number) => `${index}_${step.type}_${step.key}`, true, true);
                    }, ForEach);
                    ForEach.pop();
                    Column.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        Column.pop();
    }
    notice(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.message.status === ReplyStatus.ERROR && this.message.errorMessage.length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create({ space: 6 });
                        Row.width('100%');
                        Row.margin({ top: 8 });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Image.create({ "id": 16777265, "type": 20000, params: [], "bundleName": "com.example.deepseekharmony", "moduleName": "entry" });
                        Image.width(16);
                        Image.height(16);
                        Image.fillColor(this.colors().error);
                    }, Image);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.alignItems(HorizontalAlign.Start);
                        Column.layoutWeight(1);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.errorText());
                        Text.fontSize(14);
                        Text.lineHeight(22);
                        Text.fontColor(this.colors().error);
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        If.create();
                        if (this.message.errorStatus === 401 || this.message.errorStatus === 403) {
                            this.ifElseBranchUpdateFunction(0, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Text.create(I18n.t('changeApiKey'));
                                    Text.fontSize(14);
                                    Text.fontColor(this.colors().brandText);
                                    Text.margin({ top: 2 });
                                    Text.onClick(() => {
                                        AppStorage.setOrCreate<boolean>('requestOpenSettings', true);
                                    });
                                }, Text);
                                Text.pop();
                            });
                        }
                        else {
                            this.ifElseBranchUpdateFunction(1, () => {
                            });
                        }
                    }, If);
                    If.pop();
                    Column.pop();
                    Row.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
    }
    errorText(): string {
        if (this.message.errorKind === 'network') {
            return I18n.t('commonNetworkErrorToast');
        }
        if (this.message.errorStatus === 401 || this.message.errorStatus === 403) {
            return I18n.t('replyInvalidApiKey');
        }
        if (this.message.errorStatus === 402) {
            return I18n.t('replyInsufficientBalance');
        }
        if (this.message.errorStatus === 429) {
            return I18n.t('replyRateLimited');
        }
        if (this.message.errorStatus >= 500) {
            return I18n.t('completionServerBusyToast');
        }
        return this.message.errorMessage.length > 0 ? this.message.errorMessage : I18n.t('unknownError');
    }
    sourceSummary(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (!this.isStreaming() && this.view().searchResults.length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create({ space: 6 });
                        Row.height(30);
                        Row.padding({ left: 4, right: 10 });
                        Row.borderRadius(100);
                        Row.borderWidth(1);
                        Row.borderColor(this.colors().borderL2);
                        Row.margin({ top: 10 });
                        Row.onClick(() => {
                            this.onOpenSources(this.view().searchResults);
                        });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Stack.create();
                        Stack.width(44);
                        Stack.height(20);
                    }, Stack);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = (_item, index: number) => {
                            const source = _item;
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Text.create(source.siteName.length > 0 ? source.siteName.substring(0, 1).toUpperCase() : 'W');
                                Text.fontSize(10);
                                Text.fontColor(this.colors().labelPrimary);
                                Text.width(20);
                                Text.height(20);
                                Text.borderRadius(10);
                                Text.textAlign(TextAlign.Center);
                                Text.backgroundColor(this.colors().bgLayer3);
                                Text.borderWidth(1);
                                Text.borderColor(this.colors().bgBase);
                                Text.position({ x: index * 12, y: 0 });
                            }, Text);
                            Text.pop();
                        };
                        this.forEachUpdateFunction(elmtId, this.view().searchResults.slice(0, 3), forEachItemGenFunction, (source: SourceItem) => source.url, true, false);
                    }, ForEach);
                    ForEach.pop();
                    Stack.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(I18n.t('messageSearchSummaries', this.view().searchResults.length));
                        Text.fontSize(14);
                        Text.fontColor(this.colors().labelPrimary);
                    }, Text);
                    Text.pop();
                    Row.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
    }
    userMessage(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('100%');
            Column.alignItems(HorizontalAlign.End);
            Column.margin({ top: 18, bottom: 12 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.message.files.length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.userFiles.bind(this)();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.editing) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('100%');
                        Column.borderRadius(18);
                        Column.borderWidth(1);
                        Column.borderColor(this.colors().brand);
                        Column.backgroundColor(this.colors().bgBase);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        TextArea.create({ text: this.editText });
                        TextArea.fontSize(16);
                        TextArea.fontColor(this.colors().labelPrimary);
                        TextArea.backgroundColor(Color.Transparent);
                        TextArea.width('100%');
                        TextArea.constraintSize({ minHeight: 52, maxHeight: 150 });
                        TextArea.padding(12);
                        TextArea.onChange((value: string) => {
                            this.editText = value;
                        });
                    }, TextArea);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create({ space: 8 });
                        Row.width('100%');
                        Row.padding({ left: 8, right: 8, bottom: 8 });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Blank.create();
                    }, Blank);
                    Blank.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel(I18n.t('cancel'));
                        Button.fontSize(13);
                        Button.fontColor(this.colors().labelPrimary);
                        Button.height(32);
                        Button.backgroundColor(Color.Transparent);
                        Button.borderWidth(1);
                        Button.borderColor(this.colors().borderL2);
                        Button.onClick(() => {
                            this.editing = false;
                        });
                    }, Button);
                    Button.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel(I18n.t('send'));
                        Button.fontSize(13);
                        Button.fontColor(Color.White);
                        Button.height(32);
                        Button.backgroundColor(this.colors().brand);
                        Button.enabled(this.editText.trim().length > 0 && !ChatStore.get().isStreaming());
                        Button.onClick(() => {
                            if (ChatStore.get().editMessage(this.message.id, this.editText.trim())) {
                                this.editing = false;
                            }
                        });
                    }, Button);
                    Button.pop();
                    Row.pop();
                    Column.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        If.create();
                        if (this.message.content.length > 0) {
                            this.ifElseBranchUpdateFunction(0, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Text.create(this.message.content);
                                    Text.fontSize(16);
                                    Text.lineHeight(24);
                                    Text.fontColor(this.colors().labelPrimary);
                                    Text.padding({ left: 16, right: 16, top: 10, bottom: 10 });
                                    Text.backgroundColor(this.colors().bubble);
                                    Text.borderRadius(22);
                                    Text.constraintSize({ maxWidth: '82%' });
                                }, Text);
                                Text.pop();
                            });
                        }
                        else {
                            this.ifElseBranchUpdateFunction(1, () => {
                            });
                        }
                    }, If);
                    If.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create({ space: 2 });
                        Row.width('100%');
                        Row.height(30);
                        Row.margin({ top: 2 });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Blank.create();
                    }, Blank);
                    Blank.pop();
                    this.branchSwitcher.bind(this)();
                    this.actionIcon.bind(this)({ "id": 16777236, "type": 20000, params: [], "bundleName": "com.example.deepseekharmony", "moduleName": "entry" }, () => {
                        Actions.copyText(this.message.content).then((ok: boolean) => {
                            Actions.toast(ok ? I18n.t('copied') : I18n.t('copyFailed'));
                        });
                    });
                    this.actionIcon.bind(this)({ "id": 16777240, "type": 20000, params: [], "bundleName": "com.example.deepseekharmony", "moduleName": "entry" }, () => {
                        this.editText = this.message.content;
                        this.editing = true;
                    });
                    Row.pop();
                });
            }
        }, If);
        If.pop();
        Column.pop();
    }
    assistantMessage(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('100%');
            Column.alignItems(HorizontalAlign.Start);
            Column.margin({ top: 8, bottom: 18 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.message.stopReason === 'refusal') {
                this.ifElseBranchUpdateFunction(0, () => {
                    {
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            if (isInitialRender) {
                                let componentCall = new MarkdownView(this, { content: I18n.t('replyRefused') }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/components/MessageItem.ets", line: 494, col: 9 });
                                ViewPU.create(componentCall);
                                let paramsLambda = () => {
                                    return {
                                        content: I18n.t('replyRefused')
                                    };
                                };
                                componentCall.paramsGenerator_ = paramsLambda;
                            }
                            else {
                                this.updateStateVarsOfChildByElmtId(elmtId, {
                                    content: I18n.t('replyRefused')
                                });
                            }
                        }, { name: "MarkdownView" });
                    }
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        If.create();
                        if (this.shouldShowReasoning()) {
                            this.ifElseBranchUpdateFunction(0, () => {
                                this.reasoningArea.bind(this)();
                            });
                        }
                        else {
                            this.ifElseBranchUpdateFunction(1, () => {
                            });
                        }
                    }, If);
                    If.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        If.create();
                        if (this.view().hasAnswer) {
                            this.ifElseBranchUpdateFunction(0, () => {
                                {
                                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                                        if (isInitialRender) {
                                            let componentCall = new MarkdownView(this, { content: this.view().answerMarkdown }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/components/MessageItem.ets", line: 500, col: 11 });
                                            ViewPU.create(componentCall);
                                            let paramsLambda = () => {
                                                return {
                                                    content: this.view().answerMarkdown
                                                };
                                            };
                                            componentCall.paramsGenerator_ = paramsLambda;
                                        }
                                        else {
                                            this.updateStateVarsOfChildByElmtId(elmtId, {
                                                content: this.view().answerMarkdown
                                            });
                                        }
                                    }, { name: "MarkdownView" });
                                }
                            });
                        }
                        else if (this.isStreaming()) {
                            this.ifElseBranchUpdateFunction(1, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Row.create({ space: 5 });
                                    Row.height(32);
                                }, Row);
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Circle.create();
                                    Circle.width(6);
                                    Circle.height(6);
                                    Circle.fill(this.colors().labelDimmed);
                                }, Circle);
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Circle.create();
                                    Circle.width(6);
                                    Circle.height(6);
                                    Circle.fill(this.colors().labelDimmed);
                                }, Circle);
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Circle.create();
                                    Circle.width(6);
                                    Circle.height(6);
                                    Circle.fill(this.colors().labelDimmed);
                                }, Circle);
                                Row.pop();
                            });
                        }
                        else {
                            this.ifElseBranchUpdateFunction(2, () => {
                            });
                        }
                    }, If);
                    If.pop();
                    this.notice.bind(this)();
                    this.sourceSummary.bind(this)();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create({ space: 4 });
                        Row.width('100%');
                        Row.height(36);
                        Row.margin({ top: 6 });
                    }, Row);
                    this.branchSwitcher.bind(this)();
                    this.actionIcon.bind(this)({ "id": 16777236, "type": 20000, params: [], "bundleName": "com.example.deepseekharmony", "moduleName": "entry" }, () => {
                        Actions.copyText(ReplyBuilder.textOf(ObservedObject.GetRawObject(this.message))).then((ok: boolean) => {
                            Actions.toast(ok ? I18n.t('copied') : I18n.t('copyFailed'));
                        });
                    });
                    this.actionIcon.bind(this)(this.ttsMessageId === this.message.id ? { "id": 16777260, "type": 20000, params: [], "bundleName": "com.example.deepseekharmony", "moduleName": "entry" } : { "id": 16777254, "type": 20000, params: [], "bundleName": "com.example.deepseekharmony", "moduleName": "entry" }, () => {
                        void SpeechService.readAloud(this.message.id, ReplyBuilder.textOf(ObservedObject.GetRawObject(this.message)));
                    });
                    this.actionIcon.bind(this)({ "id": 16777255, "type": 20000, params: [], "bundleName": "com.example.deepseekharmony", "moduleName": "entry" }, () => {
                        ChatStore.get().regenerateReply(this.message.id);
                    });
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Blank.create();
                    }, Blank);
                    Blank.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        If.create();
                        if (this.canContinue()) {
                            this.ifElseBranchUpdateFunction(0, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Button.createWithLabel(I18n.t('continueGenerating'));
                                    Button.fontSize(13);
                                    Button.fontColor(this.colors().labelPrimary);
                                    Button.height(32);
                                    Button.borderRadius(16);
                                    Button.borderWidth(1);
                                    Button.borderColor(this.colors().borderL2);
                                    Button.backgroundColor(Color.Transparent);
                                    Button.onClick(() => {
                                        ChatStore.get().continueReply(this.message.id);
                                    });
                                }, Button);
                                Button.pop();
                            });
                        }
                        else {
                            this.ifElseBranchUpdateFunction(1, () => {
                            });
                        }
                    }, If);
                    If.pop();
                    Row.pop();
                });
            }
        }, If);
        If.pop();
        Column.pop();
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('100%');
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.message.role === 'user') {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.userMessage.bind(this)();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.assistantMessage.bind(this)();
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
