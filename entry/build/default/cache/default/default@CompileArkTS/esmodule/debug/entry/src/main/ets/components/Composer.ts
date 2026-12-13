if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface Composer_Params {
    sessionId?: string;
    chatVersion?: number;
    themeVersion?: number;
    bottomSafeHeight?: number;
    isRecording?: boolean;
    isTranscribing?: boolean;
    recordingSeconds?: number;
    asrVersion?: number;
    asrTranscript?: string;
    text?: string;
}
import { AppTheme, Dimensions } from "@normalized:N&&&entry/src/main/ets/core/Theme&";
import type { ThemeColors } from "@normalized:N&&&entry/src/main/ets/core/Theme&";
import { I18n } from "@normalized:N&&&entry/src/main/ets/core/I18n&";
import { SettingsStore } from "@normalized:N&&&entry/src/main/ets/core/SettingsStore&";
import { ChatStore } from "@normalized:N&&&entry/src/main/ets/service/ChatStore&";
import { ChatRepository } from "@normalized:N&&&entry/src/main/ets/service/ChatRepository&";
import { UploadState } from "@normalized:N&&&entry/src/main/ets/model/Models&";
import type { FileAttachment } from "@normalized:N&&&entry/src/main/ets/model/Models&";
import { Actions } from "@normalized:N&&&entry/src/main/ets/core/Actions&";
import { SpeechService } from "@normalized:N&&&entry/src/main/ets/service/SpeechService&";
export class Composer extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__sessionId = new SynchedPropertySimpleOneWayPU(params.sessionId, this, "sessionId");
        this.__chatVersion = this.createStorageLink('chatVersion', 0, "chatVersion");
        this.__themeVersion = this.createStorageProp('themeVersion', 0, "themeVersion");
        this.__bottomSafeHeight = this.createStorageProp('bottomSafeHeightVp', 0, "bottomSafeHeight");
        this.__isRecording = this.createStorageLink('isRecording', false, "isRecording");
        this.__isTranscribing = this.createStorageLink('isTranscribing', false, "isTranscribing");
        this.__recordingSeconds = this.createStorageLink('recordingSeconds', 0, "recordingSeconds");
        this.__asrVersion = this.createStorageLink('asrVersion', 0, "asrVersion");
        this.__asrTranscript = this.createStorageProp('asrTranscript', '', "asrTranscript");
        this.__text = new ObservedPropertySimplePU('', this, "text");
        this.setInitiallyProvidedValue(params);
        this.declareWatch("sessionId", this.onSessionChanged);
        this.declareWatch("asrVersion", this.onAsrResult);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: Composer_Params) {
        if (params.sessionId === undefined) {
            this.__sessionId.set('');
        }
        if (params.text !== undefined) {
            this.text = params.text;
        }
    }
    updateStateVars(params: Composer_Params) {
        this.__sessionId.reset(params.sessionId);
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__sessionId.purgeDependencyOnElmtId(rmElmtId);
        this.__chatVersion.purgeDependencyOnElmtId(rmElmtId);
        this.__themeVersion.purgeDependencyOnElmtId(rmElmtId);
        this.__bottomSafeHeight.purgeDependencyOnElmtId(rmElmtId);
        this.__isRecording.purgeDependencyOnElmtId(rmElmtId);
        this.__isTranscribing.purgeDependencyOnElmtId(rmElmtId);
        this.__recordingSeconds.purgeDependencyOnElmtId(rmElmtId);
        this.__asrVersion.purgeDependencyOnElmtId(rmElmtId);
        this.__asrTranscript.purgeDependencyOnElmtId(rmElmtId);
        this.__text.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__sessionId.aboutToBeDeleted();
        this.__chatVersion.aboutToBeDeleted();
        this.__themeVersion.aboutToBeDeleted();
        this.__bottomSafeHeight.aboutToBeDeleted();
        this.__isRecording.aboutToBeDeleted();
        this.__isTranscribing.aboutToBeDeleted();
        this.__recordingSeconds.aboutToBeDeleted();
        this.__asrVersion.aboutToBeDeleted();
        this.__asrTranscript.aboutToBeDeleted();
        this.__text.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __sessionId: SynchedPropertySimpleOneWayPU<string>;
    get sessionId() {
        return this.__sessionId.get();
    }
    set sessionId(newValue: string) {
        this.__sessionId.set(newValue);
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
    private __bottomSafeHeight: ObservedPropertyAbstractPU<number>;
    get bottomSafeHeight() {
        return this.__bottomSafeHeight.get();
    }
    set bottomSafeHeight(newValue: number) {
        this.__bottomSafeHeight.set(newValue);
    }
    private __isRecording: ObservedPropertyAbstractPU<boolean>;
    get isRecording() {
        return this.__isRecording.get();
    }
    set isRecording(newValue: boolean) {
        this.__isRecording.set(newValue);
    }
    private __isTranscribing: ObservedPropertyAbstractPU<boolean>;
    get isTranscribing() {
        return this.__isTranscribing.get();
    }
    set isTranscribing(newValue: boolean) {
        this.__isTranscribing.set(newValue);
    }
    private __recordingSeconds: ObservedPropertyAbstractPU<number>;
    get recordingSeconds() {
        return this.__recordingSeconds.get();
    }
    set recordingSeconds(newValue: number) {
        this.__recordingSeconds.set(newValue);
    }
    private __asrVersion: ObservedPropertyAbstractPU<number>;
    get asrVersion() {
        return this.__asrVersion.get();
    }
    set asrVersion(newValue: number) {
        this.__asrVersion.set(newValue);
    }
    private __asrTranscript: ObservedPropertyAbstractPU<string>;
    get asrTranscript() {
        return this.__asrTranscript.get();
    }
    set asrTranscript(newValue: string) {
        this.__asrTranscript.set(newValue);
    }
    private __text: ObservedPropertySimplePU<string>;
    get text() {
        return this.__text.get();
    }
    set text(newValue: string) {
        this.__text.set(newValue);
    }
    aboutToAppear(): void {
        this.text = ChatStore.get().getDraftText();
    }
    onSessionChanged(): void {
        this.text = ChatStore.get().getDraftText();
    }
    onAsrResult(): void {
        if (this.asrTranscript.length === 0) {
            return;
        }
        const base = this.text.length === 0 ? '' : `${this.text} `;
        this.text = `${base}${this.asrTranscript}`;
        ChatStore.get().setDraftText(this.text);
        AppStorage.setOrCreate<string>('asrTranscript', '');
    }
    colors(): ThemeColors {
        return AppTheme.c();
    }
    files(): FileAttachment[] {
        return ChatStore.get().getDraftFiles();
    }
    isStreaming(): boolean {
        return ChatStore.get().isStreaming();
    }
    canSend(): boolean {
        return (this.text.trim().length > 0 || this.files().length > 0) && !this.isStreaming();
    }
    formatSize(bytes: number): string {
        if (bytes < 1024) {
            return `${bytes} B`;
        }
        let value = bytes / 1024;
        let unit = 'KB';
        if (value >= 1024) {
            value = value / 1024;
            unit = 'MB';
        }
        return `${value < 10 ? value.toFixed(1) : Math.round(value)} ${unit}`;
    }
    extOf(name: string): string {
        const dot = name.lastIndexOf('.');
        return dot > 0 ? name.substring(dot + 1).toUpperCase() : '';
    }
    async send(): Promise<void> {
        if (!this.canSend()) {
            return;
        }
        const store = ChatStore.get();
        if (SettingsStore.get().apiKey.length === 0) {
            Actions.toast(I18n.t('apiKeyRequired'));
            AppStorage.setOrCreate<boolean>('requestOpenSettings', true);
            return;
        }
        store.setDraftText(this.text);
        const ok = await store.sendMessage();
        if (ok) {
            this.text = '';
        }
    }
    attachmentView(file: FileAttachment, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (file.isImage) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Stack.create({ alignContent: Alignment.TopEnd });
                        Stack.width(64);
                        Stack.height(64);
                        Stack.borderRadius(16);
                        Stack.borderWidth(file.uploadState === UploadState.ERROR ? 1 : 0);
                        Stack.borderColor(this.colors().error);
                    }, Stack);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Image.create(ChatRepository.get().fileUriFor(file.localPath));
                        Image.width(64);
                        Image.height(64);
                        Image.borderRadius(16);
                        Image.objectFit(ImageFit.Cover);
                        Image.backgroundColor(this.colors().skeleton);
                    }, Image);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        If.create();
                        if (file.uploadState === UploadState.UPLOADING) {
                            this.ifElseBranchUpdateFunction(0, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Column.create();
                                    Column.width(64);
                                    Column.height(64);
                                    Column.borderRadius(16);
                                    Column.backgroundColor('rgba(0,0,0,0.3)');
                                    Column.justifyContent(FlexAlign.Center);
                                }, Column);
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    LoadingProgress.create();
                                    LoadingProgress.width(22);
                                    LoadingProgress.height(22);
                                    LoadingProgress.color(Color.White);
                                }, LoadingProgress);
                                Column.pop();
                            });
                        }
                        else {
                            this.ifElseBranchUpdateFunction(1, () => {
                            });
                        }
                    }, If);
                    If.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithChild();
                        Button.width(18);
                        Button.height(18);
                        Button.borderRadius(9);
                        Button.padding(0);
                        Button.backgroundColor(this.colors().buttonContrast);
                        Button.margin({ top: 3, right: 3 });
                        Button.onClick(() => {
                            ChatStore.get().removeDraftFile(file.id);
                        });
                    }, Button);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Image.create({ "id": 16777235, "type": 20000, params: [], "bundleName": "com.example.deepseekharmony", "moduleName": "entry" });
                        Image.width(12);
                        Image.height(12);
                        Image.fillColor(Color.White);
                    }, Image);
                    Button.pop();
                    Stack.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Stack.create({ alignContent: Alignment.TopEnd });
                    }, Stack);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.width(210);
                        Row.height(64);
                        Row.padding({ left: 12, right: 12 });
                        Row.borderRadius(16);
                        Row.borderWidth(1);
                        Row.borderColor(file.uploadState === UploadState.ERROR ? this.colors().error :
                            this.colors().borderL2);
                        Row.backgroundColor(this.colors().inputMajor);
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Image.create({ "id": 16777252, "type": 20000, params: [], "bundleName": "com.example.deepseekharmony", "moduleName": "entry" });
                        Image.width(22);
                        Image.height(22);
                        Image.fillColor(this.colors().labelTertiary);
                    }, Image);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.layoutWeight(1);
                        Column.margin({ left: 8 });
                        Column.alignItems(HorizontalAlign.Start);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(file.name);
                        Text.fontSize(13);
                        Text.maxLines(1);
                        Text.textOverflow({ overflow: TextOverflow.Ellipsis });
                        Text.fontColor(this.colors().labelPrimary);
                        Text.width('100%');
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(`${this.extOf(file.name)} ${this.formatSize(file.size)}`);
                        Text.fontSize(11);
                        Text.fontColor(file.uploadState === UploadState.ERROR ? this.colors().error :
                            this.colors().labelTertiary);
                        Text.margin({ top: 2 });
                    }, Text);
                    Text.pop();
                    Column.pop();
                    Row.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        If.create();
                        if (file.uploadState === UploadState.UPLOADING) {
                            this.ifElseBranchUpdateFunction(0, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    LoadingProgress.create();
                                    LoadingProgress.width(18);
                                    LoadingProgress.height(18);
                                    LoadingProgress.color(this.colors().labelTertiary);
                                    LoadingProgress.position({ x: 92, y: 6 });
                                }, LoadingProgress);
                            });
                        }
                        else {
                            this.ifElseBranchUpdateFunction(1, () => {
                            });
                        }
                    }, If);
                    If.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithChild();
                        Button.width(18);
                        Button.height(18);
                        Button.borderRadius(9);
                        Button.padding(0);
                        Button.backgroundColor(this.colors().buttonContrast);
                        Button.margin({ top: 4, right: 4 });
                        Button.onClick(() => {
                            ChatStore.get().removeDraftFile(file.id);
                        });
                    }, Button);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Image.create({ "id": 16777235, "type": 20000, params: [], "bundleName": "com.example.deepseekharmony", "moduleName": "entry" });
                        Image.width(12);
                        Image.height(12);
                        Image.fillColor(Color.White);
                    }, Image);
                    Button.pop();
                    Stack.pop();
                });
            }
        }, If);
        If.pop();
    }
    toggleChip(label: string, icon: Resource, selected: boolean, onTap: () => void, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create({ space: 4 });
            Row.height(Dimensions.TOGGLE_HEIGHT);
            Row.padding({ left: 12, right: 12 });
            Row.borderRadius(Dimensions.TOGGLE_RADIUS);
            Row.borderWidth(1);
            Row.borderColor(selected ? this.colors().toggleActiveBorder : this.colors().borderL2);
            Row.backgroundColor(selected ? this.colors().toggleActiveFill : Color.Transparent);
            Row.onClick(onTap);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Image.create(icon);
            Image.width(14);
            Image.height(14);
            Image.fillColor(selected ? this.colors().brandText : this.colors().labelPrimary);
        }, Image);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(label);
            Text.fontSize(13);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(selected ? this.colors().brandText : this.colors().labelPrimary);
        }, Text);
        Text.pop();
        Row.pop();
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('100%');
            Column.backgroundColor(this.colors().inputMajor);
            Column.borderRadius(Dimensions.COMPOSER_RADIUS);
            Column.borderWidth(1);
            Column.borderColor(this.colors().inputBorder);
            Column.clip(true);
            Column.shadow({ radius: 20, color: 'rgba(72,104,178,0.05)', offsetY: 6 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.files().length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Scroll.create();
                        Scroll.scrollable(ScrollDirection.Horizontal);
                        Scroll.width('100%');
                    }, Scroll);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create({ space: 10 });
                        Row.padding({ left: 12, right: 12, top: 12 });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = _item => {
                            const file = _item;
                            this.attachmentView.bind(this)(file);
                        };
                        this.forEachUpdateFunction(elmtId, this.files(), forEachItemGenFunction, (file: FileAttachment) => file.id + file.uploadState, false, false);
                    }, ForEach);
                    ForEach.pop();
                    Row.pop();
                    Scroll.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextArea.create({ text: this.text, placeholder: I18n.t('chatInputPlaceholderChat') });
            TextArea.fontSize(16);
            TextArea.fontColor(this.colors().labelPrimary);
            TextArea.placeholderColor(this.colors().labelCaption);
            TextArea.backgroundColor(Color.Transparent);
            TextArea.caretColor(this.colors().brandText);
            TextArea.width('100%');
            TextArea.constraintSize({ minHeight: 60, maxHeight: 132 });
            TextArea.padding({ left: 16, right: 12, top: 12 });
            TextArea.enterKeyType(EnterKeyType.Send);
            TextArea.onSubmit(() => {
                if (this.canSend()) {
                    void this.send();
                }
            });
            TextArea.onChange((value: string) => {
                this.text = value;
                ChatStore.get().setDraftText(value);
            });
        }, TextArea);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.isRecording || this.isTranscribing) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create({ space: 8 });
                        Row.width('100%');
                        Row.padding({ left: 16, right: 12, top: 8, bottom: 4 });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        If.create();
                        if (this.isRecording) {
                            this.ifElseBranchUpdateFunction(0, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Circle.create();
                                    Circle.width(8);
                                    Circle.height(8);
                                    Circle.fill(this.colors().error);
                                }, Circle);
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Text.create(I18n.t('voiceInputTimer', 0, `${this.recordingSeconds}`));
                                    Text.fontSize(14);
                                    Text.fontColor(this.colors().labelPrimary);
                                    Text.layoutWeight(1);
                                }, Text);
                                Text.pop();
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Button.createWithLabel(I18n.t('cancel'));
                                    Button.fontSize(12);
                                    Button.height(30);
                                    Button.fontColor(this.colors().labelSecondary);
                                    Button.backgroundColor(Color.Transparent);
                                    Button.onClick(() => {
                                        void SpeechService.cancelRecording();
                                    });
                                }, Button);
                                Button.pop();
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Button.createWithLabel(I18n.t('voiceInputStop'));
                                    Button.fontSize(12);
                                    Button.height(30);
                                    Button.fontColor(Color.White);
                                    Button.backgroundColor(this.colors().error);
                                    Button.onClick(() => {
                                        void SpeechService.stopAndTranscribe();
                                    });
                                }, Button);
                                Button.pop();
                            });
                        }
                        else {
                            this.ifElseBranchUpdateFunction(1, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    LoadingProgress.create();
                                    LoadingProgress.width(18);
                                    LoadingProgress.height(18);
                                    LoadingProgress.color(this.colors().brand);
                                }, LoadingProgress);
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Text.create(I18n.t('voiceInputCancel'));
                                    Text.fontSize(13);
                                    Text.fontColor(this.colors().labelSecondary);
                                }, Text);
                                Text.pop();
                            });
                        }
                    }, If);
                    If.pop();
                    Row.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.padding({ left: 12, right: 12, top: 4, bottom: 12 });
        }, Row);
        this.toggleChip.bind(this)(I18n.t('thinkingSwitch'), { "id": 16777261, "type": 20000, params: [], "bundleName": "com.example.deepseekharmony", "moduleName": "entry" }, SettingsStore.get().thinking, () => {
            ChatStore.get().setThinking(!SettingsStore.get().thinking);
        });
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width(10);
        }, Row);
        Row.pop();
        this.toggleChip.bind(this)(I18n.t('search'), { "id": 16777243, "type": 20000, params: [], "bundleName": "com.example.deepseekharmony", "moduleName": "entry" }, SettingsStore.get().search, () => {
            ChatStore.get().setSearch(!SettingsStore.get().search);
        });
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
        }, Blank);
        Blank.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithChild();
            Button.width(34);
            Button.height(34);
            Button.backgroundColor(Color.Transparent);
            Button.padding(0);
            Button.onClick(() => {
                void SpeechService.toggleRecording();
            });
        }, Button);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Image.create(this.isRecording ? { "id": 16777248, "type": 20000, params: [], "bundleName": "com.example.deepseekharmony", "moduleName": "entry" } : { "id": 16777247, "type": 20000, params: [], "bundleName": "com.example.deepseekharmony", "moduleName": "entry" });
            Image.width(20);
            Image.height(20);
            Image.fillColor(this.isRecording ? this.colors().error : this.colors().labelPrimary);
        }, Image);
        Button.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithChild();
            Button.width(34);
            Button.height(34);
            Button.backgroundColor(Color.Transparent);
            Button.padding(0);
            Button.onClick(() => {
                if (SettingsStore.get().apiKey.length === 0) {
                    Actions.toast(I18n.t('apiKeyRequired'));
                    AppStorage.setOrCreate<boolean>('requestOpenSettings', true);
                    return;
                }
                void ChatStore.get().pickFiles();
            });
        }, Button);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Image.create({ "id": 16777252, "type": 20000, params: [], "bundleName": "com.example.deepseekharmony", "moduleName": "entry" });
            Image.width(20);
            Image.height(20);
            Image.fillColor(this.colors().labelPrimary);
        }, Image);
        Button.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.isStreaming()) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithChild();
                        Button.width(Dimensions.SEND_BUTTON);
                        Button.height(Dimensions.SEND_BUTTON);
                        Button.borderRadius(17);
                        Button.backgroundColor(this.colors().brand);
                        Button.margin({ left: 6 });
                        Button.onClick(() => {
                            ChatStore.get().stopReply();
                        });
                    }, Button);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Image.create({ "id": 16777260, "type": 20000, params: [], "bundleName": "com.example.deepseekharmony", "moduleName": "entry" });
                        Image.width(16);
                        Image.height(16);
                        Image.fillColor(Color.White);
                    }, Image);
                    Button.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithChild();
                        Button.width(Dimensions.SEND_BUTTON);
                        Button.height(Dimensions.SEND_BUTTON);
                        Button.borderRadius(17);
                        Button.backgroundColor(this.colors().brand);
                        Button.opacity(this.canSend() ? 1 : 0.4);
                        Button.margin({ left: 6 });
                        Button.onClick(() => {
                            if (this.canSend()) {
                                void this.send();
                            }
                        });
                    }, Button);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Image.create({ "id": 16777257, "type": 20000, params: [], "bundleName": "com.example.deepseekharmony", "moduleName": "entry" });
                        Image.width(16);
                        Image.height(16);
                        Image.fillColor(Color.White);
                    }, Image);
                    Button.pop();
                });
            }
        }, If);
        If.pop();
        Row.pop();
        Column.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    public __resetStateVarsOnReuse__Internal(params: Object): void {
        this.__themeVersion.resetSource();
        this.__bottomSafeHeight.resetSource();
        this.__asrTranscript.resetSource();
    }
}
