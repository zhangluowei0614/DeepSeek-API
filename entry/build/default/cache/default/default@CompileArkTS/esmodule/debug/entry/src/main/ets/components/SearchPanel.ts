if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface SearchPanel_Params {
    sources?: SourceItem[];
    themeVersion?: number;
    statusBarHeight?: number;
    bottomSafeHeight?: number;
    onClose?: () => void;
}
import { AppTheme } from "@normalized:N&&&entry/src/main/ets/core/Theme&";
import type { ThemeColors } from "@normalized:N&&&entry/src/main/ets/core/Theme&";
import { I18n } from "@normalized:N&&&entry/src/main/ets/core/I18n&";
import { Actions } from "@normalized:N&&&entry/src/main/ets/core/Actions&";
import type { SourceItem } from '../model/Models';
export class SearchPanel extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__sources = new SynchedPropertyObjectOneWayPU(params.sources, this, "sources");
        this.__themeVersion = this.createStorageProp('themeVersion', 0, "themeVersion");
        this.__statusBarHeight = this.createStorageProp('statusBarHeightVp', 0, "statusBarHeight");
        this.__bottomSafeHeight = this.createStorageProp('bottomSafeHeightVp', 0, "bottomSafeHeight");
        this.onClose = () => { };
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: SearchPanel_Params) {
        if (params.sources === undefined) {
            this.__sources.set([]);
        }
        if (params.onClose !== undefined) {
            this.onClose = params.onClose;
        }
    }
    updateStateVars(params: SearchPanel_Params) {
        this.__sources.reset(params.sources);
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__sources.purgeDependencyOnElmtId(rmElmtId);
        this.__themeVersion.purgeDependencyOnElmtId(rmElmtId);
        this.__statusBarHeight.purgeDependencyOnElmtId(rmElmtId);
        this.__bottomSafeHeight.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__sources.aboutToBeDeleted();
        this.__themeVersion.aboutToBeDeleted();
        this.__statusBarHeight.aboutToBeDeleted();
        this.__bottomSafeHeight.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __sources: SynchedPropertySimpleOneWayPU<SourceItem[]>;
    get sources() {
        return this.__sources.get();
    }
    set sources(newValue: SourceItem[]) {
        this.__sources.set(newValue);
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
    private onClose: () => void;
    colors(): ThemeColors {
        return AppTheme.c();
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('100%');
            Column.height('100%');
            Column.backgroundColor(this.colors().bgBase);
            Column.padding({ top: this.statusBarHeight, bottom: this.bottomSafeHeight });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.height(60);
            Row.padding({ left: 20, right: 10, top: 12 });
            Row.border({ width: { bottom: 1 }, color: this.colors().borderL2 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(I18n.t('searchResult'));
            Text.fontSize(14);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(this.colors().labelPrimary);
            Text.layoutWeight(1);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithChild();
            Button.width(36);
            Button.height(36);
            Button.padding(0);
            Button.backgroundColor(Color.Transparent);
            Button.onClick(() => {
                this.onClose();
            });
        }, Button);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Image.create({ "id": 16777234, "type": 20000, params: [], "bundleName": "com.example.deepseekharmony", "moduleName": "entry" });
            Image.width(20);
            Image.height(20);
            Image.fillColor(this.colors().labelPrimary);
        }, Image);
        Button.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            List.create();
            List.width('100%');
            List.layoutWeight(1);
            List.scrollBar(BarState.Auto);
        }, List);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const source = _item;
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
                        ListItem.padding({ left: 8, right: 8, top: 4, bottom: 2 });
                        ListItem.onClick(() => {
                            Actions.openUrl(source.url);
                        });
                    };
                    const deepRenderFunction = (elmtId, isInitialRender) => {
                        itemCreation(elmtId, isInitialRender);
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            Column.create();
                            Column.width('100%');
                            Column.alignItems(HorizontalAlign.Start);
                            Column.padding(12);
                            Column.borderRadius(12);
                        }, Column);
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            Row.create();
                            Row.width('100%');
                        }, Row);
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            Text.create(source.siteName.length > 0 ? source.siteName : this.hostOf(source.url));
                            Text.fontSize(12);
                            Text.fontColor(this.colors().labelTertiary);
                            Text.maxLines(1);
                            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
                            Text.layoutWeight(1);
                        }, Text);
                        Text.pop();
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            If.create();
                            if (source.pageAge.length > 0) {
                                this.ifElseBranchUpdateFunction(0, () => {
                                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                                        Text.create(source.pageAge.substring(0, 10));
                                        Text.fontSize(11);
                                        Text.fontColor(this.colors().labelCaption);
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
                        Row.pop();
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            Text.create(source.title);
                            Text.fontSize(15);
                            Text.fontWeight(FontWeight.Medium);
                            Text.lineHeight(22);
                            Text.fontColor(this.colors().labelPrimary);
                            Text.width('100%');
                            Text.margin({ top: 4 });
                            Text.maxLines(2);
                            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
                        }, Text);
                        Text.pop();
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            If.create();
                            if (source.snippet.length > 0) {
                                this.ifElseBranchUpdateFunction(0, () => {
                                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                                        Text.create(source.snippet);
                                        Text.fontSize(13);
                                        Text.lineHeight(20);
                                        Text.fontColor(this.colors().labelSecondary);
                                        Text.width('100%');
                                        Text.margin({ top: 6 });
                                        Text.maxLines(3);
                                        Text.textOverflow({ overflow: TextOverflow.Ellipsis });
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
                        ListItem.pop();
                    };
                    this.observeComponentCreation2(itemCreation2, ListItem);
                    ListItem.pop();
                }
            };
            this.forEachUpdateFunction(elmtId, this.sources, forEachItemGenFunction, (source: SourceItem) => `${source.index}_${source.url}`, false, false);
        }, ForEach);
        ForEach.pop();
        List.pop();
        Column.pop();
    }
    hostOf(url: string): string {
        let value = url;
        const scheme = value.indexOf('://');
        if (scheme >= 0) {
            value = value.substring(scheme + 3);
        }
        const slash = value.indexOf('/');
        if (slash >= 0) {
            value = value.substring(0, slash);
        }
        return value.replace(/^www\./, '');
    }
    rerender() {
        this.updateDirtyElements();
    }
    public __resetStateVarsOnReuse__Internal(params: Object): void {
        this.__themeVersion.resetSource();
        this.__statusBarHeight.resetSource();
        this.__bottomSafeHeight.resetSource();
    }
}
