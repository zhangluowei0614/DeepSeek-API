if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface Index_Params {
    chatVersion?: number;
    themeVersion?: number;
    statusBarHeight?: number;
    bottomSafeHeight?: number;
    requestOpenSettings?: boolean;
    toastId?: number;
    systemColorModeVersion?: number;
    toastMessage?: string;
    isDark?: boolean;
    ready?: boolean;
    sidebarOpen?: boolean;
    settingsOpen?: boolean;
    settingsSection?: string;
    searchOpen?: boolean;
    searchSources?: SourceItem[];
    lastCount?: number;
    showConversation?: boolean;
    screenWidth?: number;
    scroller?: Scroller;
}
import type common from "@ohos:app.ability.common";
import window from "@ohos:window";
import type { BusinessError } from "@ohos:base";
import { AppRuntime } from "@normalized:N&&&entry/src/main/ets/core/AppRuntime&";
import { AppTheme, Dimensions } from "@normalized:N&&&entry/src/main/ets/core/Theme&";
import type { ThemeColors } from "@normalized:N&&&entry/src/main/ets/core/Theme&";
import { I18n } from "@normalized:N&&&entry/src/main/ets/core/I18n&";
import { SettingsStore } from "@normalized:N&&&entry/src/main/ets/core/SettingsStore&";
import { ChatStore } from "@normalized:N&&&entry/src/main/ets/service/ChatStore&";
import type { ChatMessage, Session, SourceItem } from '../model/Models';
import { Composer } from "@normalized:N&&&entry/src/main/ets/components/Composer&";
import { MessageItem } from "@normalized:N&&&entry/src/main/ets/components/MessageItem&";
import { Sidebar } from "@normalized:N&&&entry/src/main/ets/components/Sidebar&";
import { SettingsSheet } from "@normalized:N&&&entry/src/main/ets/components/SettingsSheet&";
import { SearchPanel } from "@normalized:N&&&entry/src/main/ets/components/SearchPanel&";
class Index extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__chatVersion = this.createStorageLink('chatVersion', 0, "chatVersion");
        this.__themeVersion = this.createStorageLink('themeVersion', 0, "themeVersion");
        this.__statusBarHeight = this.createStorageLink('statusBarHeightVp', 0, "statusBarHeight");
        this.__bottomSafeHeight = this.createStorageLink('bottomSafeHeightVp', 0, "bottomSafeHeight");
        this.__requestOpenSettings = this.createStorageLink('requestOpenSettings', false, "requestOpenSettings");
        this.__toastId = this.createStorageLink('toastId', 0, "toastId");
        this.__systemColorModeVersion = this.createStorageLink('systemColorModeVersion', 0, "systemColorModeVersion");
        this.__toastMessage = this.createStorageProp('toastMessage', '', "toastMessage");
        this.__isDark = this.createStorageProp('isDark', false, "isDark");
        this.__ready = new ObservedPropertySimplePU(false, this, "ready");
        this.__sidebarOpen = new ObservedPropertySimplePU(false, this, "sidebarOpen");
        this.__settingsOpen = new ObservedPropertySimplePU(false, this, "settingsOpen");
        this.__settingsSection = new ObservedPropertySimplePU('general', this, "settingsSection");
        this.__searchOpen = new ObservedPropertySimplePU(false, this, "searchOpen");
        this.__searchSources = new ObservedPropertyObjectPU([], this, "searchSources");
        this.__lastCount = new ObservedPropertySimplePU(0, this, "lastCount");
        this.__showConversation = new ObservedPropertySimplePU(false, this, "showConversation");
        this.__screenWidth = new ObservedPropertySimplePU(400, this, "screenWidth");
        this.scroller = new Scroller();
        this.setInitiallyProvidedValue(params);
        this.declareWatch("chatVersion", this.onChatChanged);
        this.declareWatch("themeVersion", this.onThemeChanged);
        this.declareWatch("requestOpenSettings", this.onSettingsRequest);
        this.declareWatch("toastId", this.onToast);
        this.declareWatch("systemColorModeVersion", this.onSystemColorMode);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: Index_Params) {
        if (params.ready !== undefined) {
            this.ready = params.ready;
        }
        if (params.sidebarOpen !== undefined) {
            this.sidebarOpen = params.sidebarOpen;
        }
        if (params.settingsOpen !== undefined) {
            this.settingsOpen = params.settingsOpen;
        }
        if (params.settingsSection !== undefined) {
            this.settingsSection = params.settingsSection;
        }
        if (params.searchOpen !== undefined) {
            this.searchOpen = params.searchOpen;
        }
        if (params.searchSources !== undefined) {
            this.searchSources = params.searchSources;
        }
        if (params.lastCount !== undefined) {
            this.lastCount = params.lastCount;
        }
        if (params.showConversation !== undefined) {
            this.showConversation = params.showConversation;
        }
        if (params.screenWidth !== undefined) {
            this.screenWidth = params.screenWidth;
        }
        if (params.scroller !== undefined) {
            this.scroller = params.scroller;
        }
    }
    updateStateVars(params: Index_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__chatVersion.purgeDependencyOnElmtId(rmElmtId);
        this.__themeVersion.purgeDependencyOnElmtId(rmElmtId);
        this.__statusBarHeight.purgeDependencyOnElmtId(rmElmtId);
        this.__bottomSafeHeight.purgeDependencyOnElmtId(rmElmtId);
        this.__requestOpenSettings.purgeDependencyOnElmtId(rmElmtId);
        this.__toastId.purgeDependencyOnElmtId(rmElmtId);
        this.__systemColorModeVersion.purgeDependencyOnElmtId(rmElmtId);
        this.__toastMessage.purgeDependencyOnElmtId(rmElmtId);
        this.__isDark.purgeDependencyOnElmtId(rmElmtId);
        this.__ready.purgeDependencyOnElmtId(rmElmtId);
        this.__sidebarOpen.purgeDependencyOnElmtId(rmElmtId);
        this.__settingsOpen.purgeDependencyOnElmtId(rmElmtId);
        this.__settingsSection.purgeDependencyOnElmtId(rmElmtId);
        this.__searchOpen.purgeDependencyOnElmtId(rmElmtId);
        this.__searchSources.purgeDependencyOnElmtId(rmElmtId);
        this.__lastCount.purgeDependencyOnElmtId(rmElmtId);
        this.__showConversation.purgeDependencyOnElmtId(rmElmtId);
        this.__screenWidth.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__chatVersion.aboutToBeDeleted();
        this.__themeVersion.aboutToBeDeleted();
        this.__statusBarHeight.aboutToBeDeleted();
        this.__bottomSafeHeight.aboutToBeDeleted();
        this.__requestOpenSettings.aboutToBeDeleted();
        this.__toastId.aboutToBeDeleted();
        this.__systemColorModeVersion.aboutToBeDeleted();
        this.__toastMessage.aboutToBeDeleted();
        this.__isDark.aboutToBeDeleted();
        this.__ready.aboutToBeDeleted();
        this.__sidebarOpen.aboutToBeDeleted();
        this.__settingsOpen.aboutToBeDeleted();
        this.__settingsSection.aboutToBeDeleted();
        this.__searchOpen.aboutToBeDeleted();
        this.__searchSources.aboutToBeDeleted();
        this.__lastCount.aboutToBeDeleted();
        this.__showConversation.aboutToBeDeleted();
        this.__screenWidth.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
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
    private __statusBarHeight: ObservedPropertyAbstractPU<number>;
    get statusBarHeight() {
        return this.__statusBarHeight.get();
    }
    set statusBarHeight(newValue: number) {
        this.__statusBarHeight.set(newValue);
    }
    private __bottomSafeHeight: ObservedPropertyAbstractPU<number>;
    get bottomSafeHeight() {
        return this.__bottomSafeHeight.get();
    }
    set bottomSafeHeight(newValue: number) {
        this.__bottomSafeHeight.set(newValue);
    }
    private __requestOpenSettings: ObservedPropertyAbstractPU<boolean>;
    get requestOpenSettings() {
        return this.__requestOpenSettings.get();
    }
    set requestOpenSettings(newValue: boolean) {
        this.__requestOpenSettings.set(newValue);
    }
    private __toastId: ObservedPropertyAbstractPU<number>;
    get toastId() {
        return this.__toastId.get();
    }
    set toastId(newValue: number) {
        this.__toastId.set(newValue);
    }
    private __systemColorModeVersion: ObservedPropertyAbstractPU<number>;
    get systemColorModeVersion() {
        return this.__systemColorModeVersion.get();
    }
    set systemColorModeVersion(newValue: number) {
        this.__systemColorModeVersion.set(newValue);
    }
    private __toastMessage: ObservedPropertyAbstractPU<string>;
    get toastMessage() {
        return this.__toastMessage.get();
    }
    set toastMessage(newValue: string) {
        this.__toastMessage.set(newValue);
    }
    private __isDark: ObservedPropertyAbstractPU<boolean>;
    get isDark() {
        return this.__isDark.get();
    }
    set isDark(newValue: boolean) {
        this.__isDark.set(newValue);
    }
    private __ready: ObservedPropertySimplePU<boolean>;
    get ready() {
        return this.__ready.get();
    }
    set ready(newValue: boolean) {
        this.__ready.set(newValue);
    }
    private __sidebarOpen: ObservedPropertySimplePU<boolean>;
    get sidebarOpen() {
        return this.__sidebarOpen.get();
    }
    set sidebarOpen(newValue: boolean) {
        this.__sidebarOpen.set(newValue);
    }
    private __settingsOpen: ObservedPropertySimplePU<boolean>;
    get settingsOpen() {
        return this.__settingsOpen.get();
    }
    set settingsOpen(newValue: boolean) {
        this.__settingsOpen.set(newValue);
    }
    private __settingsSection: ObservedPropertySimplePU<string>;
    get settingsSection() {
        return this.__settingsSection.get();
    }
    set settingsSection(newValue: string) {
        this.__settingsSection.set(newValue);
    }
    private __searchOpen: ObservedPropertySimplePU<boolean>;
    get searchOpen() {
        return this.__searchOpen.get();
    }
    set searchOpen(newValue: boolean) {
        this.__searchOpen.set(newValue);
    }
    private __searchSources: ObservedPropertyObjectPU<SourceItem[]>;
    get searchSources() {
        return this.__searchSources.get();
    }
    set searchSources(newValue: SourceItem[]) {
        this.__searchSources.set(newValue);
    }
    private __lastCount: ObservedPropertySimplePU<number>;
    get lastCount() {
        return this.__lastCount.get();
    }
    set lastCount(newValue: number) {
        this.__lastCount.set(newValue);
    }
    private __showConversation: ObservedPropertySimplePU<boolean>;
    get showConversation() {
        return this.__showConversation.get();
    }
    set showConversation(newValue: boolean) {
        this.__showConversation.set(newValue);
    }
    private __screenWidth: ObservedPropertySimplePU<number>;
    get screenWidth() {
        return this.__screenWidth.get();
    }
    set screenWidth(newValue: number) {
        this.__screenWidth.set(newValue);
    }
    private scroller: Scroller;
    aboutToAppear(): void {
        this.initialize();
    }
    async initialize(): Promise<void> {
        const ctx = getContext(this) as common.UIAbilityContext;
        await AppRuntime.initialize(ctx);
        this.ready = true;
        this.lastCount = ChatStore.get().visibleMessages().length;
        this.showConversation = this.lastCount > 0;
        if (SettingsStore.get().apiKey.length === 0) {
            this.settingsOpen = true;
            this.settingsSection = 'data';
        }
        this.applySystemBars();
    }
    colors(): ThemeColors {
        return AppTheme.c();
    }
    activeSession(): Session | null {
        return ChatStore.get().activeSession();
    }
    messages(): ChatMessage[] {
        return ChatStore.get().visibleMessages();
    }
    sessionTitle(): string {
        const session = this.activeSession();
        if (session === null || session.title.length === 0) {
            return I18n.t('untitledChat');
        }
        return session.title;
    }
    hasMessages(): boolean {
        return this.messages().length > 0;
    }
    onChatChanged(): void {
        const count = this.messages().length;
        this.showConversation = count > 0;
        if (count !== this.lastCount) {
            this.lastCount = count;
            setTimeout(() => {
                this.scroller.scrollEdge(Edge.Bottom);
            }, 80);
        }
    }
    onThemeChanged(): void {
        this.applySystemBars();
    }
    onSystemColorMode(): void {
        SettingsStore.get().applyTheme();
        this.applySystemBars();
    }
    onSettingsRequest(): void {
        if (this.requestOpenSettings) {
            this.settingsSection = 'data';
            this.settingsOpen = true;
            this.requestOpenSettings = false;
        }
    }
    onToast(): void {
        if (this.toastMessage.length > 0) {
            try {
                this.getUIContext().getPromptAction().showToast({
                    message: this.toastMessage,
                    duration: 2200
                });
            }
            catch (e) {
                // Prompt service may not be available during page teardown.
            }
        }
    }
    async applySystemBars(): Promise<void> {
        try {
            const ctx = getContext(this) as common.UIAbilityContext;
            const win = await window.getLastWindow(ctx);
            await win.setWindowSystemBarProperties({
                statusBarColor: '#00000000',
                statusBarContentColor: AppTheme.isDark ? '#FFFFFF' : '#000000',
                navigationBarColor: '#00000000',
                navigationBarContentColor: AppTheme.isDark ? '#FFFFFF' : '#000000'
            });
        }
        catch (e) {
            const error = e as BusinessError;
            console.info(`system bar theme update failed: ${error.message}`);
        }
    }
    openSearch(sources: SourceItem[]): void {
        this.searchSources = sources;
        this.searchOpen = true;
    }
    topBar(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.height(Dimensions.MOBILE_HEADER_HEIGHT);
            Row.padding({ left: 6, right: 6, top: 8 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithChild();
            Button.width(44);
            Button.height(44);
            Button.padding(0);
            Button.backgroundColor(Color.Transparent);
            Button.onClick(() => {
                this.sidebarOpen = true;
            });
        }, Button);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Image.create({ "id": 16777246, "type": 20000, params: [], "bundleName": "com.example.deepseekharmony", "moduleName": "entry" });
            Image.width(20);
            Image.height(20);
            Image.fillColor(this.colors().labelPrimary);
        }, Image);
        Button.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.showConversation) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.sessionTitle());
                        Text.fontSize(16);
                        Text.fontWeight(FontWeight.Medium);
                        Text.maxLines(1);
                        Text.textOverflow({ overflow: TextOverflow.Ellipsis });
                        Text.fontColor(this.colors().labelPrimary);
                        Text.layoutWeight(1);
                        Text.margin({ left: 4, right: 4 });
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithChild();
                        Button.width(44);
                        Button.height(44);
                        Button.padding(0);
                        Button.backgroundColor(Color.Transparent);
                        Button.onClick(() => {
                            ChatStore.get().newChat();
                        });
                    }, Button);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Image.create({ "id": 16777250, "type": 20000, params: [], "bundleName": "com.example.deepseekharmony", "moduleName": "entry" });
                        Image.width(20);
                        Image.height(20);
                        Image.fillColor(this.colors().labelPrimary);
                    }, Image);
                    Button.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Blank.create();
                    }, Blank);
                    Blank.pop();
                });
            }
        }, If);
        If.pop();
        Row.pop();
    }
    welcome(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('100%');
            Column.layoutWeight(1);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
        }, Blank);
        Blank.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(I18n.t('welcomeMessageChat250808'));
            Text.fontSize(20);
            Text.fontWeight(FontWeight.Medium);
            Text.textAlign(TextAlign.Center);
            Text.fontColor(this.colors().labelPrimary);
            Text.width('100%');
            Text.padding({ left: 24, right: 24 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
        }, Blank);
        Blank.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('100%');
            Column.padding({ left: 16, right: 16 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            __Common__.create();
            __Common__.width('100%');
        }, __Common__);
        {
            this.observeComponentCreation2((elmtId, isInitialRender) => {
                if (isInitialRender) {
                    let componentCall = new Composer(this, { sessionId: ChatStore.get().activeId }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 192, col: 9 });
                    ViewPU.create(componentCall);
                    let paramsLambda = () => {
                        return {
                            sessionId: ChatStore.get().activeId
                        };
                    };
                    componentCall.paramsGenerator_ = paramsLambda;
                }
                else {
                    this.updateStateVarsOfChildByElmtId(elmtId, {
                        sessionId: ChatStore.get().activeId
                    });
                }
            }, { name: "Composer" });
        }
        __Common__.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(I18n.t('contentCaveat'));
            Text.fontSize(11);
            Text.lineHeight(16);
            Text.fontColor(this.colors().labelTertiary);
            Text.textAlign(TextAlign.Center);
            Text.width('100%');
            Text.margin({ top: 6, bottom: 8 });
        }, Text);
        Text.pop();
        Column.pop();
        Column.pop();
    }
    conversation(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('100%');
            Column.layoutWeight(1);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            List.create({ scroller: this.scroller, space: 0 });
            List.width('100%');
            List.layoutWeight(1);
            List.scrollBar(BarState.Off);
            List.edgeEffect(EdgeEffect.Spring);
        }, List);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = (_item, index: number) => {
                const message = _item;
                {
                    const itemCreation = (elmtId, isInitialRender) => {
                        ViewStackProcessor.StartGetAccessRecordingFor(elmtId);
                        ListItem.create(deepRenderFunction, true);
                        if (!isInitialRender) {
                            ListItem.pop();
                        }
                        ViewStackProcessor.StopGetAccessRecording();
                    };
                    const itemCreation2 = (elmtId, isInitialRender) => {
                        ListItem.create(deepRenderFunction, true);
                        ListItem.padding({ left: 20, right: 20 });
                    };
                    const deepRenderFunction = (elmtId, isInitialRender) => {
                        itemCreation(elmtId, isInitialRender);
                        {
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                if (isInitialRender) {
                                    let componentCall = new MessageItem(this, {
                                        message: message,
                                        sessionId: ChatStore.get().activeId,
                                        isLast: index === this.messages().length - 1,
                                        onOpenSources: (sources: SourceItem[]) => {
                                            this.openSearch(sources);
                                        }
                                    }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 215, col: 13 });
                                    ViewPU.create(componentCall);
                                    let paramsLambda = () => {
                                        return {
                                            message: message,
                                            sessionId: ChatStore.get().activeId,
                                            isLast: index === this.messages().length - 1,
                                            onOpenSources: (sources: SourceItem[]) => {
                                                this.openSearch(sources);
                                            }
                                        };
                                    };
                                    componentCall.paramsGenerator_ = paramsLambda;
                                }
                                else {
                                    this.updateStateVarsOfChildByElmtId(elmtId, {
                                        message: message,
                                        sessionId: ChatStore.get().activeId,
                                        isLast: index === this.messages().length - 1
                                    });
                                }
                            }, { name: "MessageItem" });
                        }
                        ListItem.pop();
                    };
                    this.observeComponentCreation2(itemCreation2, ListItem);
                    ListItem.pop();
                }
            };
            this.forEachUpdateFunction(elmtId, this.messages(), forEachItemGenFunction, (message: ChatMessage) => message.id + '_' + message.status + '_' + message.blocks.length, true, false);
        }, ForEach);
        ForEach.pop();
        List.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.justifyContent(FlexAlign.Center);
            Row.padding({ left: 16, right: 16, top: 8, bottom: this.bottomSafeHeight });
            Row.backgroundColor(this.colors().bgBase);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('100%');
            Column.constraintSize({ maxWidth: 776 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            __Common__.create();
            __Common__.width('100%');
        }, __Common__);
        {
            this.observeComponentCreation2((elmtId, isInitialRender) => {
                if (isInitialRender) {
                    let componentCall = new Composer(this, { sessionId: ChatStore.get().activeId }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 233, col: 11 });
                    ViewPU.create(componentCall);
                    let paramsLambda = () => {
                        return {
                            sessionId: ChatStore.get().activeId
                        };
                    };
                    componentCall.paramsGenerator_ = paramsLambda;
                }
                else {
                    this.updateStateVarsOfChildByElmtId(elmtId, {
                        sessionId: ChatStore.get().activeId
                    });
                }
            }, { name: "Composer" });
        }
        __Common__.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(I18n.t('contentCaveat'));
            Text.fontSize(11);
            Text.lineHeight(16);
            Text.fontColor(this.colors().labelTertiary);
            Text.textAlign(TextAlign.Center);
            Text.width('100%');
            Text.margin({ top: 6, bottom: 8 });
        }, Text);
        Text.pop();
        Column.pop();
        Row.pop();
        Column.pop();
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Stack.create({ alignContent: Alignment.Center });
            Stack.width('100%');
            Stack.height('100%');
            Stack.backgroundColor(this.colors().bgBase);
            Stack.onAreaChange((oldValue: Area, newValue: Area) => {
                this.screenWidth = Number(newValue.width);
            });
        }, Stack);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('100%');
            Column.height('100%');
            Column.backgroundColor(this.colors().bgBase);
            Column.padding({ top: this.statusBarHeight });
        }, Column);
        this.topBar.bind(this)();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.showConversation) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.conversation.bind(this)();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.welcome.bind(this)();
                });
            }
        }, If);
        If.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.sidebarOpen) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.width('100%');
                        Row.height('100%');
                    }, Row);
                    {
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            if (isInitialRender) {
                                let componentCall = new Sidebar(this, {
                                    onClose: () => {
                                        this.sidebarOpen = false;
                                    },
                                    onOpenSettings: () => {
                                        this.settingsSection = 'general';
                                        this.settingsOpen = true;
                                    }
                                }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 272, col: 11 });
                                ViewPU.create(componentCall);
                                let paramsLambda = () => {
                                    return {
                                        onClose: () => {
                                            this.sidebarOpen = false;
                                        },
                                        onOpenSettings: () => {
                                            this.settingsSection = 'general';
                                            this.settingsOpen = true;
                                        }
                                    };
                                };
                                componentCall.paramsGenerator_ = paramsLambda;
                            }
                            else {
                                this.updateStateVarsOfChildByElmtId(elmtId, {});
                            }
                        }, { name: "Sidebar" });
                    }
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.layoutWeight(1);
                        Column.height('100%');
                        Column.backgroundColor(this.colors().scrim);
                        Column.onClick(() => {
                            this.sidebarOpen = false;
                        });
                    }, Column);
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
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.searchOpen) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        __Common__.create();
                        __Common__.width('100%');
                        __Common__.height('100%');
                    }, __Common__);
                    {
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            if (isInitialRender) {
                                let componentCall = new SearchPanel(this, {
                                    sources: this.searchSources,
                                    onClose: () => {
                                        this.searchOpen = false;
                                    }
                                }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 294, col: 9 });
                                ViewPU.create(componentCall);
                                let paramsLambda = () => {
                                    return {
                                        sources: this.searchSources,
                                        onClose: () => {
                                            this.searchOpen = false;
                                        }
                                    };
                                };
                                componentCall.paramsGenerator_ = paramsLambda;
                            }
                            else {
                                this.updateStateVarsOfChildByElmtId(elmtId, {
                                    sources: this.searchSources
                                });
                            }
                        }, { name: "SearchPanel" });
                    }
                    __Common__.pop();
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
            if (this.settingsOpen) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        __Common__.create();
                        __Common__.width('100%');
                        __Common__.height('100%');
                    }, __Common__);
                    {
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            if (isInitialRender) {
                                let componentCall = new SettingsSheet(this, {
                                    initialSection: this.settingsSection,
                                    onClose: () => {
                                        this.settingsOpen = false;
                                    }
                                }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 305, col: 9 });
                                ViewPU.create(componentCall);
                                let paramsLambda = () => {
                                    return {
                                        initialSection: this.settingsSection,
                                        onClose: () => {
                                            this.settingsOpen = false;
                                        }
                                    };
                                };
                                componentCall.paramsGenerator_ = paramsLambda;
                            }
                            else {
                                this.updateStateVarsOfChildByElmtId(elmtId, {
                                    initialSection: this.settingsSection
                                });
                            }
                        }, { name: "SettingsSheet" });
                    }
                    __Common__.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        Stack.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    public __resetStateVarsOnReuse__Internal(params: Object): void {
        this.__toastMessage.resetSource();
        this.__isDark.resetSource();
    }
    static getEntryName(): string {
        return "Index";
    }
}
registerNamedRoute(() => new Index(undefined, {}), "", { bundleName: "com.example.deepseekharmony", moduleName: "entry", pagePath: "pages/Index", pageFullPath: "entry/src/main/ets/pages/Index", integratedHsp: "false", moduleType: "followWithHap" });
