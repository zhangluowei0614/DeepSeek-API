if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface Sidebar_Params {
    chatVersion?: number;
    themeVersion?: number;
    statusBarHeight?: number;
    menuSessionId?: string;
    renamingId?: string;
    renameText?: string;
    deleteId?: string;
    onClose?: () => void;
    onOpenSettings?: () => void;
}
import { AppTheme, Dimensions } from "@normalized:N&&&entry/src/main/ets/core/Theme&";
import type { ThemeColors } from "@normalized:N&&&entry/src/main/ets/core/Theme&";
import { I18n } from "@normalized:N&&&entry/src/main/ets/core/I18n&";
import { ChatStore } from "@normalized:N&&&entry/src/main/ets/service/ChatStore&";
import type { SessionGroup } from "@normalized:N&&&entry/src/main/ets/service/ChatStore&";
import type { Session } from '../model/Models';
export class Sidebar extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__chatVersion = this.createStorageLink('chatVersion', 0, "chatVersion");
        this.__themeVersion = this.createStorageProp('themeVersion', 0, "themeVersion");
        this.__statusBarHeight = this.createStorageProp('statusBarHeightVp', 0, "statusBarHeight");
        this.__menuSessionId = new ObservedPropertySimplePU('', this, "menuSessionId");
        this.__renamingId = new ObservedPropertySimplePU('', this, "renamingId");
        this.__renameText = new ObservedPropertySimplePU('', this, "renameText");
        this.__deleteId = new ObservedPropertySimplePU('', this, "deleteId");
        this.onClose = () => { };
        this.onOpenSettings = () => { };
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: Sidebar_Params) {
        if (params.menuSessionId !== undefined) {
            this.menuSessionId = params.menuSessionId;
        }
        if (params.renamingId !== undefined) {
            this.renamingId = params.renamingId;
        }
        if (params.renameText !== undefined) {
            this.renameText = params.renameText;
        }
        if (params.deleteId !== undefined) {
            this.deleteId = params.deleteId;
        }
        if (params.onClose !== undefined) {
            this.onClose = params.onClose;
        }
        if (params.onOpenSettings !== undefined) {
            this.onOpenSettings = params.onOpenSettings;
        }
    }
    updateStateVars(params: Sidebar_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__chatVersion.purgeDependencyOnElmtId(rmElmtId);
        this.__themeVersion.purgeDependencyOnElmtId(rmElmtId);
        this.__statusBarHeight.purgeDependencyOnElmtId(rmElmtId);
        this.__menuSessionId.purgeDependencyOnElmtId(rmElmtId);
        this.__renamingId.purgeDependencyOnElmtId(rmElmtId);
        this.__renameText.purgeDependencyOnElmtId(rmElmtId);
        this.__deleteId.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__chatVersion.aboutToBeDeleted();
        this.__themeVersion.aboutToBeDeleted();
        this.__statusBarHeight.aboutToBeDeleted();
        this.__menuSessionId.aboutToBeDeleted();
        this.__renamingId.aboutToBeDeleted();
        this.__renameText.aboutToBeDeleted();
        this.__deleteId.aboutToBeDeleted();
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
    private __menuSessionId: ObservedPropertySimplePU<string>;
    get menuSessionId() {
        return this.__menuSessionId.get();
    }
    set menuSessionId(newValue: string) {
        this.__menuSessionId.set(newValue);
    }
    private __renamingId: ObservedPropertySimplePU<string>;
    get renamingId() {
        return this.__renamingId.get();
    }
    set renamingId(newValue: string) {
        this.__renamingId.set(newValue);
    }
    private __renameText: ObservedPropertySimplePU<string>;
    get renameText() {
        return this.__renameText.get();
    }
    set renameText(newValue: string) {
        this.__renameText.set(newValue);
    }
    private __deleteId: ObservedPropertySimplePU<string>;
    get deleteId() {
        return this.__deleteId.get();
    }
    set deleteId(newValue: string) {
        this.__deleteId.set(newValue);
    }
    private onClose: () => void;
    private onOpenSettings: () => void;
    colors(): ThemeColors {
        return AppTheme.c();
    }
    groups(): SessionGroup[] {
        return ChatStore.get().groups(Date.now());
    }
    startRename(session: Session): void {
        this.menuSessionId = '';
        this.renamingId = session.id;
        this.renameText = session.title.length > 0 ? session.title : I18n.t('untitledChat');
    }
    finishRename(): void {
        if (this.renamingId.length > 0 && this.renameText.trim().length > 0) {
            ChatStore.get().renameSession(this.renamingId, this.renameText.trim());
        }
        this.renamingId = '';
    }
    sessionRow(session: Session, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.renamingId === session.id) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        TextInput.create({ text: this.renameText });
                        TextInput.fontSize(16);
                        TextInput.fontColor(this.colors().labelPrimary);
                        TextInput.height(44);
                        TextInput.width('100%');
                        TextInput.padding({ left: 12, right: 12 });
                        TextInput.borderRadius(16);
                        TextInput.borderWidth(1);
                        TextInput.borderColor(this.colors().brand);
                        TextInput.backgroundColor(this.colors().inputMajor);
                        TextInput.margin({ top: 2, bottom: 2 });
                        TextInput.onChange((value: string) => {
                            this.renameText = value;
                        });
                        TextInput.onSubmit(() => {
                            this.finishRename();
                        });
                        TextInput.onBlur(() => {
                            this.finishRename();
                        });
                    }, TextInput);
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.width('100%');
                        Row.height(44);
                        Row.padding({ left: 12, right: 6 });
                        Row.borderRadius(16);
                        Row.backgroundColor(session.id === ChatStore.get().activeId ?
                            this.colors().sidebarItemActive : Color.Transparent);
                        Row.onClick(() => {
                            ChatStore.get().selectSession(session.id);
                            this.menuSessionId = '';
                            this.onClose();
                        });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(session.title.length > 0 ? session.title : I18n.t('untitledChat'));
                        Text.fontSize(16);
                        Text.maxLines(1);
                        Text.textOverflow({ overflow: TextOverflow.Ellipsis });
                        Text.fontColor(session.id === ChatStore.get().activeId ? this.colors().brandInvert :
                            this.colors().labelPrimary);
                        Text.layoutWeight(1);
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithChild();
                        Button.width(32);
                        Button.height(32);
                        Button.padding(0);
                        Button.backgroundColor(Color.Transparent);
                        Button.onClick(() => {
                            this.menuSessionId = this.menuSessionId === session.id ? '' : session.id;
                        });
                    }, Button);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Image.create({ "id": 16777249, "type": 20000, params: [], "bundleName": "com.example.deepseekharmony", "moduleName": "entry" });
                        Image.width(18);
                        Image.height(18);
                        Image.fillColor(session.id === ChatStore.get().activeId ? this.colors().brandInvert :
                            this.colors().labelSecondary);
                    }, Image);
                    Button.pop();
                    Row.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        If.create();
                        if (this.menuSessionId === session.id) {
                            this.ifElseBranchUpdateFunction(0, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Row.create({ space: 4 });
                                    Row.width('100%');
                                    Row.padding({ left: 8, right: 8, bottom: 6 });
                                }, Row);
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Button.createWithLabel(I18n.t('rename'));
                                    Button.fontSize(14);
                                    Button.height(34);
                                    Button.layoutWeight(1);
                                    Button.fontColor(this.colors().labelPrimary);
                                    Button.backgroundColor(this.colors().inputMajor);
                                    Button.borderWidth(1);
                                    Button.borderColor(this.colors().borderL2);
                                }, Button);
                                Button.pop();
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Button.createWithLabel(I18n.t('delete'));
                                    Button.fontSize(14);
                                    Button.height(34);
                                    Button.layoutWeight(1);
                                    Button.fontColor(this.colors().error);
                                    Button.backgroundColor(this.colors().errorHover);
                                    Button.onClick(() => {
                                        this.deleteId = session.id;
                                        this.menuSessionId = '';
                                    });
                                }, Button);
                                Button.pop();
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Button.createWithLabel(I18n.t('cancel'));
                                    Button.fontSize(14);
                                    Button.height(34);
                                    Button.layoutWeight(1);
                                    Button.fontColor(this.colors().labelSecondary);
                                    Button.backgroundColor(Color.Transparent);
                                }, Button);
                                Button.pop();
                                Row.pop();
                            });
                        }
                        else {
                            this.ifElseBranchUpdateFunction(1, () => {
                            });
                        }
                    }, If);
                    If.pop();
                });
            }
        }, If);
        If.pop();
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Stack.create({ alignContent: Alignment.Center });
            Stack.width('100%');
            Stack.height('100%');
        }, Stack);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width(Dimensions.MOBILE_SIDEBAR_WIDTH);
            Column.height('100%');
            Column.padding({ left: 12, right: 12, top: this.statusBarHeight });
            Column.backgroundColor(this.colors().sidebarFill);
            Column.alignItems(HorizontalAlign.Start);
            Column.position({ x: 0, y: 0 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.padding({ left: 12, right: 8, top: 20, bottom: 10 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(I18n.t('appName'));
            Text.fontSize(20);
            Text.fontWeight(600);
            Text.fontColor(this.colors().brand);
            Text.layoutWeight(1);
            Text.maxLines(1);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithChild();
            Button.width(40);
            Button.height(40);
            Button.padding(0);
            Button.backgroundColor(Color.Transparent);
            Button.onClick(() => {
                this.onClose();
            });
        }, Button);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Image.create({ "id": 16777251, "type": 20000, params: [], "bundleName": "com.example.deepseekharmony", "moduleName": "entry" });
            Image.width(20);
            Image.height(20);
            Image.fillColor(this.colors().labelPrimary);
        }, Image);
        Button.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithChild();
            Button.width('100%');
            Button.height(40);
            Button.borderRadius(100);
            Button.backgroundColor(this.colors().buttonElevated);
            Button.shadow({ radius: 4, color: 'rgba(106,111,117,0.10)', offsetY: 2 });
            Button.onClick(() => {
                ChatStore.get().newChat();
                this.onClose();
            });
        }, Button);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create({ space: 6 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Image.create({ "id": 16777250, "type": 20000, params: [], "bundleName": "com.example.deepseekharmony", "moduleName": "entry" });
            Image.width(17);
            Image.height(17);
            Image.fillColor(this.colors().labelPrimary);
        }, Image);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(I18n.t('newChat'));
            Text.fontSize(15);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(this.colors().labelPrimary);
        }, Text);
        Text.pop();
        Row.pop();
        Button.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            List.create();
            List.width('100%');
            List.layoutWeight(1);
            List.margin({ top: 12 });
            List.scrollBar(BarState.Auto);
        }, List);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const group = _item;
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    ListItemGroup.create({ header: this.groupHeader.bind(this, group) });
                }, ListItemGroup);
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    ForEach.create();
                    const forEachItemGenFunction = _item => {
                        const session = _item;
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
                            };
                            const deepRenderFunction = (elmtId, isInitialRender) => {
                                itemCreation(elmtId, isInitialRender);
                                this.sessionRow.bind(this)(session);
                                ListItem.pop();
                            };
                            this.observeComponentCreation2(itemCreation2, ListItem);
                            ListItem.pop();
                        }
                    };
                    this.forEachUpdateFunction(elmtId, group.sessions, forEachItemGenFunction, (session: Session) => session.id + '_' + session.title, false, false);
                }, ForEach);
                ForEach.pop();
                ListItemGroup.pop();
            };
            this.forEachUpdateFunction(elmtId, this.groups(), forEachItemGenFunction, (group: SessionGroup) => group.key, false, false);
        }, ForEach);
        ForEach.pop();
        List.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.padding({ top: 10, bottom: 16 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithChild();
            Button.height(44);
            Button.width('100%');
            Button.backgroundColor(Color.Transparent);
            Button.padding({ left: 10 });
            Button.onClick(() => {
                this.onClose();
                this.onOpenSettings();
            });
        }, Button);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create({ space: 10 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Image.create({ "id": 16777258, "type": 20000, params: [], "bundleName": "com.example.deepseekharmony", "moduleName": "entry" });
            Image.width(20);
            Image.height(20);
            Image.fillColor(this.colors().labelPrimary);
        }, Image);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(I18n.t('settings'));
            Text.fontSize(16);
            Text.fontColor(this.colors().labelPrimary);
        }, Text);
        Text.pop();
        Row.pop();
        Button.pop();
        Row.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.deleteId.length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('100%');
                        Column.height('100%');
                        Column.justifyContent(FlexAlign.Center);
                        Column.backgroundColor(this.colors().scrim);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width(280);
                        Column.padding(20);
                        Column.borderRadius(18);
                        Column.backgroundColor(this.colors().bgBase);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(I18n.t('deleteSessionModalContentTitle'));
                        Text.fontSize(17);
                        Text.fontWeight(600);
                        Text.fontColor(this.colors().labelPrimary);
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(I18n.t('deleteSessionWithFilesDescription'));
                        Text.fontSize(14);
                        Text.lineHeight(22);
                        Text.fontColor(this.colors().labelSecondary);
                        Text.margin({ top: 10 });
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create({ space: 8 });
                        Row.width('100%');
                        Row.margin({ top: 20 });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Blank.create();
                    }, Blank);
                    Blank.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel(I18n.t('cancel'));
                        Button.fontSize(14);
                        Button.fontColor(this.colors().labelPrimary);
                        Button.backgroundColor(Color.Transparent);
                        Button.borderWidth(1);
                        Button.borderColor(this.colors().borderL2);
                        Button.height(36);
                        Button.onClick(() => {
                            this.deleteId = '';
                        });
                    }, Button);
                    Button.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel(I18n.t('delete'));
                        Button.fontSize(14);
                        Button.fontColor(Color.White);
                        Button.backgroundColor(this.colors().error);
                        Button.height(36);
                        Button.onClick(() => {
                            ChatStore.get().deleteSession(this.deleteId);
                            this.deleteId = '';
                        });
                    }, Button);
                    Button.pop();
                    Row.pop();
                    Column.pop();
                    Column.pop();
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
    groupHeader(group: SessionGroup, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(group.label);
            Text.fontSize(13);
            Text.fontColor(this.colors().labelTertiary);
            Text.padding({ left: 10, right: 10, top: 12, bottom: 5 });
        }, Text);
        Text.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    public __resetStateVarsOnReuse__Internal(params: Object): void {
        this.__themeVersion.resetSource();
        this.__statusBarHeight.resetSource();
    }
}
