if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface SettingsSheet_Params {
    initialSection?: string;
    chatVersion?: number;
    themeVersion?: number;
    statusBarHeight?: number;
    bottomSafeHeight?: number;
    section?: string;
    apiKeyDraft?: string;
    editingKey?: boolean;
    verifying?: boolean;
    keyError?: string;
    importBusy?: boolean;
    importStatus?: string;
    exportBusy?: boolean;
    exportStatus?: string;
    showDeleteConfirm?: boolean;
    onClose?: () => void;
}
import { AppTheme } from "@normalized:N&&&entry/src/main/ets/core/Theme&";
import type { ThemeColors } from "@normalized:N&&&entry/src/main/ets/core/Theme&";
import { I18n } from "@normalized:N&&&entry/src/main/ets/core/I18n&";
import { SettingsStore } from "@normalized:N&&&entry/src/main/ets/core/SettingsStore&";
import { ChatStore } from "@normalized:N&&&entry/src/main/ets/service/ChatStore&";
import { DeepSeekApi, ApiException } from "@normalized:N&&&entry/src/main/ets/service/DeepSeekApi&";
import { BackupService } from "@normalized:N&&&entry/src/main/ets/service/BackupService&";
import { LocaleValue, ThemeValue } from "@normalized:N&&&entry/src/main/ets/model/Models&";
import type { UserLocation } from "@normalized:N&&&entry/src/main/ets/model/Models&";
import { Actions } from "@normalized:N&&&entry/src/main/ets/core/Actions&";
export class SettingsSheet extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__initialSection = new SynchedPropertySimpleOneWayPU(params.initialSection, this, "initialSection");
        this.__chatVersion = this.createStorageLink('chatVersion', 0, "chatVersion");
        this.__themeVersion = this.createStorageProp('themeVersion', 0, "themeVersion");
        this.__statusBarHeight = this.createStorageProp('statusBarHeightVp', 0, "statusBarHeight");
        this.__bottomSafeHeight = this.createStorageProp('bottomSafeHeightVp', 0, "bottomSafeHeight");
        this.__section = new ObservedPropertySimplePU('general', this, "section");
        this.__apiKeyDraft = new ObservedPropertySimplePU('', this, "apiKeyDraft");
        this.__editingKey = new ObservedPropertySimplePU(false, this, "editingKey");
        this.__verifying = new ObservedPropertySimplePU(false, this, "verifying");
        this.__keyError = new ObservedPropertySimplePU('', this, "keyError");
        this.__importBusy = new ObservedPropertySimplePU(false, this, "importBusy");
        this.__importStatus = new ObservedPropertySimplePU('', this, "importStatus");
        this.__exportBusy = new ObservedPropertySimplePU(false, this, "exportBusy");
        this.__exportStatus = new ObservedPropertySimplePU('', this, "exportStatus");
        this.__showDeleteConfirm = new ObservedPropertySimplePU(false, this, "showDeleteConfirm");
        this.onClose = () => { };
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: SettingsSheet_Params) {
        if (params.initialSection === undefined) {
            this.__initialSection.set('general');
        }
        if (params.section !== undefined) {
            this.section = params.section;
        }
        if (params.apiKeyDraft !== undefined) {
            this.apiKeyDraft = params.apiKeyDraft;
        }
        if (params.editingKey !== undefined) {
            this.editingKey = params.editingKey;
        }
        if (params.verifying !== undefined) {
            this.verifying = params.verifying;
        }
        if (params.keyError !== undefined) {
            this.keyError = params.keyError;
        }
        if (params.importBusy !== undefined) {
            this.importBusy = params.importBusy;
        }
        if (params.importStatus !== undefined) {
            this.importStatus = params.importStatus;
        }
        if (params.exportBusy !== undefined) {
            this.exportBusy = params.exportBusy;
        }
        if (params.exportStatus !== undefined) {
            this.exportStatus = params.exportStatus;
        }
        if (params.showDeleteConfirm !== undefined) {
            this.showDeleteConfirm = params.showDeleteConfirm;
        }
        if (params.onClose !== undefined) {
            this.onClose = params.onClose;
        }
    }
    updateStateVars(params: SettingsSheet_Params) {
        this.__initialSection.reset(params.initialSection);
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__initialSection.purgeDependencyOnElmtId(rmElmtId);
        this.__chatVersion.purgeDependencyOnElmtId(rmElmtId);
        this.__themeVersion.purgeDependencyOnElmtId(rmElmtId);
        this.__statusBarHeight.purgeDependencyOnElmtId(rmElmtId);
        this.__bottomSafeHeight.purgeDependencyOnElmtId(rmElmtId);
        this.__section.purgeDependencyOnElmtId(rmElmtId);
        this.__apiKeyDraft.purgeDependencyOnElmtId(rmElmtId);
        this.__editingKey.purgeDependencyOnElmtId(rmElmtId);
        this.__verifying.purgeDependencyOnElmtId(rmElmtId);
        this.__keyError.purgeDependencyOnElmtId(rmElmtId);
        this.__importBusy.purgeDependencyOnElmtId(rmElmtId);
        this.__importStatus.purgeDependencyOnElmtId(rmElmtId);
        this.__exportBusy.purgeDependencyOnElmtId(rmElmtId);
        this.__exportStatus.purgeDependencyOnElmtId(rmElmtId);
        this.__showDeleteConfirm.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__initialSection.aboutToBeDeleted();
        this.__chatVersion.aboutToBeDeleted();
        this.__themeVersion.aboutToBeDeleted();
        this.__statusBarHeight.aboutToBeDeleted();
        this.__bottomSafeHeight.aboutToBeDeleted();
        this.__section.aboutToBeDeleted();
        this.__apiKeyDraft.aboutToBeDeleted();
        this.__editingKey.aboutToBeDeleted();
        this.__verifying.aboutToBeDeleted();
        this.__keyError.aboutToBeDeleted();
        this.__importBusy.aboutToBeDeleted();
        this.__importStatus.aboutToBeDeleted();
        this.__exportBusy.aboutToBeDeleted();
        this.__exportStatus.aboutToBeDeleted();
        this.__showDeleteConfirm.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __initialSection: SynchedPropertySimpleOneWayPU<string>;
    get initialSection() {
        return this.__initialSection.get();
    }
    set initialSection(newValue: string) {
        this.__initialSection.set(newValue);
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
    private __section: ObservedPropertySimplePU<string>;
    get section() {
        return this.__section.get();
    }
    set section(newValue: string) {
        this.__section.set(newValue);
    }
    private __apiKeyDraft: ObservedPropertySimplePU<string>;
    get apiKeyDraft() {
        return this.__apiKeyDraft.get();
    }
    set apiKeyDraft(newValue: string) {
        this.__apiKeyDraft.set(newValue);
    }
    private __editingKey: ObservedPropertySimplePU<boolean>;
    get editingKey() {
        return this.__editingKey.get();
    }
    set editingKey(newValue: boolean) {
        this.__editingKey.set(newValue);
    }
    private __verifying: ObservedPropertySimplePU<boolean>;
    get verifying() {
        return this.__verifying.get();
    }
    set verifying(newValue: boolean) {
        this.__verifying.set(newValue);
    }
    private __keyError: ObservedPropertySimplePU<string>;
    get keyError() {
        return this.__keyError.get();
    }
    set keyError(newValue: string) {
        this.__keyError.set(newValue);
    }
    private __importBusy: ObservedPropertySimplePU<boolean>;
    get importBusy() {
        return this.__importBusy.get();
    }
    set importBusy(newValue: boolean) {
        this.__importBusy.set(newValue);
    }
    private __importStatus: ObservedPropertySimplePU<string>;
    get importStatus() {
        return this.__importStatus.get();
    }
    set importStatus(newValue: string) {
        this.__importStatus.set(newValue);
    }
    private __exportBusy: ObservedPropertySimplePU<boolean>;
    get exportBusy() {
        return this.__exportBusy.get();
    }
    set exportBusy(newValue: boolean) {
        this.__exportBusy.set(newValue);
    }
    private __exportStatus: ObservedPropertySimplePU<string>;
    get exportStatus() {
        return this.__exportStatus.get();
    }
    set exportStatus(newValue: string) {
        this.__exportStatus.set(newValue);
    }
    private __showDeleteConfirm: ObservedPropertySimplePU<boolean>;
    get showDeleteConfirm() {
        return this.__showDeleteConfirm.get();
    }
    set showDeleteConfirm(newValue: boolean) {
        this.__showDeleteConfirm.set(newValue);
    }
    private onClose: () => void;
    aboutToAppear(): void {
        this.section = this.initialSection;
        this.apiKeyDraft = SettingsStore.get().apiKey;
    }
    colors(): ThemeColors {
        return AppTheme.c();
    }
    async saveApiKey(): Promise<void> {
        const value = this.apiKeyDraft.trim();
        if (value.length === 0) {
            return;
        }
        this.verifying = true;
        this.keyError = '';
        // Persist first: the key is the user's property and must not be lost just
        // because an online preflight check is unavailable or rejects it.
        await SettingsStore.get().setApiKey(value);
        try {
            await DeepSeekApi.verifyApiKey(value);
            this.editingKey = false;
            this.keyError = '';
            Actions.toast(I18n.t('apiKeySaved'));
        }
        catch (e) {
            if (e instanceof ApiException) {
                this.keyError = e.status === 401 ? I18n.t('apiKeyInvalid')
                    : I18n.t('apiKeyVerificationFailed', undefined, e.message);
            }
            else {
                this.keyError = I18n.t('apiKeyVerificationFailed', undefined, `${e}`);
            }
        }
        finally {
            this.verifying = false;
        }
    }
    locationName(region: string): string {
        if (region === 'CN') {
            return I18n.isZh() ? '中国大陆' : 'Chinese mainland';
        }
        if (region === 'US') {
            return I18n.isZh() ? '美国' : 'United States';
        }
        if (region === 'JP') {
            return I18n.isZh() ? '日本' : 'Japan';
        }
        if (region === 'DE') {
            return I18n.isZh() ? '德国' : 'Germany';
        }
        if (region === 'SG') {
            return I18n.isZh() ? '新加坡' : 'Singapore';
        }
        if (region === 'GB') {
            return I18n.isZh() ? '英国' : 'United Kingdom';
        }
        return I18n.isZh() ? '其他' : 'Other';
    }
    selectRegion(region: string): void {
        const location: UserLocation = { region: region, province: '', city: '' };
        SettingsStore.get().setLocation(location);
    }
    async doExport(): Promise<void> {
        if (this.exportBusy) {
            return;
        }
        this.exportBusy = true;
        this.exportStatus = '';
        try {
            const ok = await BackupService.exportAll();
            this.exportStatus = ok ? I18n.t('exportAllDownload') : I18n.t('historyExportFailed', 0, I18n.t('unknownError'));
        }
        catch (e) {
            this.exportStatus = I18n.t('historyExportFailed', 0, `${e}`);
        }
        finally {
            this.exportBusy = false;
        }
    }
    async doImport(): Promise<void> {
        if (this.importBusy) {
            return;
        }
        this.importBusy = true;
        this.importStatus = '';
        try {
            const count = await BackupService.importHistory();
            if (count >= 0) {
                this.importStatus = count === 1 ? I18n.t('historyImportedOne')
                    : I18n.t('historyImported', count);
            }
        }
        catch (e) {
            this.importStatus = I18n.t('historyImportFailed');
        }
        finally {
            this.importBusy = false;
        }
    }
    tabButton(label: string, icon: Resource, value: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create({ space: 8 });
            Row.height(44);
            Row.layoutWeight(1);
            Row.justifyContent(FlexAlign.Center);
            Row.borderRadius(12);
            Row.backgroundColor(this.section === value ? this.colors().interactiveHover : Color.Transparent);
            Row.onClick(() => {
                this.section = value;
            });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Image.create(icon);
            Image.width(18);
            Image.height(18);
            Image.fillColor(this.section === value ? this.colors().labelPrimary : this.colors().labelSecondary);
        }, Image);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(label);
            Text.fontSize(14);
            Text.fontColor(this.section === value ? this.colors().labelPrimary : this.colors().labelSecondary);
            Text.fontWeight(this.section === value ? FontWeight.Medium : FontWeight.Normal);
        }, Text);
        Text.pop();
        Row.pop();
    }
    themeTile(label: string, icon: Resource, value: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create({ space: 8 });
            Column.height(78);
            Column.layoutWeight(1);
            Column.justifyContent(FlexAlign.Center);
            Column.borderRadius(12);
            Column.borderWidth(1);
            Column.borderColor(SettingsStore.get().themePreference === value ? this.colors().borderL3 :
                this.colors().borderL2);
            Column.backgroundColor(SettingsStore.get().themePreference === value ? this.colors().selector :
                Color.Transparent);
            Column.onClick(() => {
                void SettingsStore.get().setThemePreference(value).then(() => {
                    this.applySystemBars();
                });
            });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Image.create(icon);
            Image.width(20);
            Image.height(20);
            Image.fillColor(this.colors().labelPrimary);
        }, Image);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(label);
            Text.fontSize(13);
            Text.fontColor(this.colors().labelPrimary);
        }, Text);
        Text.pop();
        Column.pop();
    }
    applySystemBars(): void {
        const dark = AppTheme.isDark;
        AppStorage.setOrCreate<string>('statusBarContentColor', dark ? '#FFFFFF' : '#000000');
        AppStorage.setOrCreate<number>('systemBarVersion', Date.now());
    }
    rowLabel(label: string, description: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(label);
            Text.fontSize(14);
            Text.fontColor(this.colors().labelPrimary);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (description.length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(description);
                        Text.fontSize(12);
                        Text.lineHeight(18);
                        Text.fontColor(this.colors().labelTertiary);
                        Text.margin({ top: 3 });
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
    }
    divider(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Divider.create();
            Divider.strokeWidth(1);
            Divider.color(this.colors().borderL2);
            Divider.margin({ top: 10, bottom: 10 });
        }, Divider);
    }
    generalSection(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('100%');
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(I18n.t('avatarMenuSettingsDialogThemeItemLabel'));
            Text.fontSize(14);
            Text.fontColor(this.colors().labelPrimary);
            Text.width('100%');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create({ space: 8 });
            Row.width('100%');
            Row.margin({ top: 10 });
        }, Row);
        this.themeTile.bind(this)(I18n.t('avatarMenuSettingsDialogThemeSelectLightOption'), { "id": 16777244, "type": 20000, params: [], "bundleName": "com.example.deepseekharmony", "moduleName": "entry" }, ThemeValue.LIGHT);
        this.themeTile.bind(this)(I18n.t('avatarMenuSettingsDialogThemeSelectDarkOption'), { "id": 16777237, "type": 20000, params: [], "bundleName": "com.example.deepseekharmony", "moduleName": "entry" }, ThemeValue.DARK);
        this.themeTile.bind(this)(I18n.t('avatarMenuSettingsDialogThemeSelectSystemOption'), { "id": 16777242, "type": 20000, params: [], "bundleName": "com.example.deepseekharmony", "moduleName": "entry" }, ThemeValue.SYSTEM);
        Row.pop();
        this.divider.bind(this)();
        this.rowLabel.bind(this)(I18n.t('settingsLocalePreference'), '');
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create({ space: 8 });
            Row.width('100%');
            Row.margin({ top: 8 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel(I18n.t('settingsLocaleZhCN'));
            Button.height(36);
            Button.layoutWeight(1);
            Button.fontSize(13);
            Button.fontColor(SettingsStore.get().locale === LocaleValue.ZH ? this.colors().brandText :
                this.colors().labelPrimary);
            Button.backgroundColor(SettingsStore.get().locale === LocaleValue.ZH ?
                this.colors().toggleActiveFill : Color.Transparent);
            Button.borderWidth(1);
            Button.borderColor(SettingsStore.get().locale === LocaleValue.ZH ?
                this.colors().toggleActiveBorder : this.colors().borderL2);
            Button.onClick(() => {
                void SettingsStore.get().setLocale(LocaleValue.ZH);
            });
        }, Button);
        Button.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel(I18n.t('settingsLocaleEnUS'));
            Button.height(36);
            Button.layoutWeight(1);
            Button.fontSize(13);
            Button.fontColor(SettingsStore.get().locale === LocaleValue.EN ? this.colors().brandText :
                this.colors().labelPrimary);
            Button.backgroundColor(SettingsStore.get().locale === LocaleValue.EN ?
                this.colors().toggleActiveFill : Color.Transparent);
            Button.borderWidth(1);
            Button.borderColor(SettingsStore.get().locale === LocaleValue.EN ?
                this.colors().toggleActiveBorder : this.colors().borderL2);
            Button.onClick(() => {
                void SettingsStore.get().setLocale(LocaleValue.EN);
            });
        }, Button);
        Button.pop();
        Row.pop();
        this.divider.bind(this)();
        this.rowLabel.bind(this)(I18n.t('settingsTtsVoice'), '');
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create({ space: 8 });
            Row.width('100%');
            Row.margin({ top: 8 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel(I18n.t('settingsTtsVoiceStella'));
            Button.height(36);
            Button.layoutWeight(1);
            Button.fontSize(13);
            Button.fontColor(SettingsStore.get().ttsVoice === 'stella' ? this.colors().brandText :
                this.colors().labelPrimary);
            Button.backgroundColor(SettingsStore.get().ttsVoice === 'stella' ?
                this.colors().toggleActiveFill : Color.Transparent);
            Button.borderWidth(1);
            Button.borderColor(SettingsStore.get().ttsVoice === 'stella' ?
                this.colors().toggleActiveBorder : this.colors().borderL2);
            Button.onClick(() => {
                void SettingsStore.get().setTtsVoice('stella');
            });
        }, Button);
        Button.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel(I18n.t('settingsTtsVoiceTide'));
            Button.height(36);
            Button.layoutWeight(1);
            Button.fontSize(13);
            Button.fontColor(SettingsStore.get().ttsVoice === 'tide' ? this.colors().brandText :
                this.colors().labelPrimary);
            Button.backgroundColor(SettingsStore.get().ttsVoice === 'tide' ?
                this.colors().toggleActiveFill : Color.Transparent);
            Button.borderWidth(1);
            Button.borderColor(SettingsStore.get().ttsVoice === 'tide' ?
                this.colors().toggleActiveBorder : this.colors().borderL2);
            Button.onClick(() => {
                void SettingsStore.get().setTtsVoice('tide');
            });
        }, Button);
        Button.pop();
        Row.pop();
        this.divider.bind(this)();
        this.rowLabel.bind(this)(I18n.t('settingsLocation'), I18n.isZh() ? '用于向模型提供日期、位置和语言信息' :
            'Shared with the model as date, location and language context');
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Flex.create({ wrap: FlexWrap.Wrap });
            Flex.width('100%');
            Flex.margin({ top: 8 });
        }, Flex);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const code = _item;
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Text.create(this.locationName(code));
                    Text.fontSize(12);
                    Text.fontColor(SettingsStore.get().location !== null &&
                        SettingsStore.get().location?.region === code ? this.colors().brandText :
                        this.colors().labelPrimary);
                    Text.padding({ left: 10, right: 10, top: 7, bottom: 7 });
                    Text.borderRadius(16);
                    Text.borderWidth(1);
                    Text.borderColor(SettingsStore.get().location !== null &&
                        SettingsStore.get().location?.region === code ? this.colors().toggleActiveBorder :
                        this.colors().borderL2);
                    Text.backgroundColor(SettingsStore.get().location !== null &&
                        SettingsStore.get().location?.region === code ? this.colors().toggleActiveFill :
                        Color.Transparent);
                    Text.margin({ right: 6, bottom: 6 });
                    Text.onClick(() => {
                        if (code === 'OTHER') {
                            SettingsStore.get().setLocation(null);
                        }
                        else {
                            this.selectRegion(code);
                        }
                    });
                }, Text);
                Text.pop();
            };
            this.forEachUpdateFunction(elmtId, ['CN', 'US', 'JP', 'DE', 'GB', 'SG', 'OTHER'], forEachItemGenFunction, (code: string) => code, false, false);
        }, ForEach);
        ForEach.pop();
        Flex.pop();
        Column.pop();
    }
    apiKeyCell(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('100%');
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.rowLabel.bind(this)(I18n.t('apiKeyStart'), '');
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (SettingsStore.get().apiKey.length > 0 && !this.editingKey) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.width('100%');
                        Row.height(44);
                        Row.padding({ left: 14, right: 4 });
                        Row.borderRadius(22);
                        Row.backgroundColor(this.colors().selector);
                        Row.margin({ top: 8 });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('*'.repeat(Math.min(32, SettingsStore.get().apiKey.length)));
                        Text.fontSize(14);
                        Text.fontColor(this.colors().labelCaption);
                        Text.layoutWeight(1);
                        Text.maxLines(1);
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithChild();
                        Button.width(34);
                        Button.height(34);
                        Button.padding(0);
                        Button.backgroundColor(Color.Transparent);
                        Button.onClick(() => {
                            this.apiKeyDraft = '';
                            this.editingKey = true;
                        });
                    }, Button);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Image.create({ "id": 16777240, "type": 20000, params: [], "bundleName": "com.example.deepseekharmony", "moduleName": "entry" });
                        Image.width(18);
                        Image.height(18);
                        Image.fillColor(this.colors().labelPrimary);
                    }, Image);
                    Button.pop();
                    Row.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create({ space: 8 });
                        Row.width('100%');
                        Row.padding({ left: 12, right: 6, top: 5, bottom: 5 });
                        Row.borderRadius(22);
                        Row.borderWidth(1);
                        Row.borderColor(this.colors().borderL2);
                        Row.margin({ top: 8 });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        TextInput.create({ text: this.apiKeyDraft, placeholder: I18n.t('apiKeyPlaceholder') });
                        TextInput.type(InputType.Password);
                        TextInput.fontSize(14);
                        TextInput.fontColor(this.colors().labelPrimary);
                        TextInput.placeholderColor(this.colors().labelCaption);
                        TextInput.backgroundColor(Color.Transparent);
                        TextInput.layoutWeight(1);
                        TextInput.height(44);
                        TextInput.onChange((value: string) => {
                            this.apiKeyDraft = value;
                        });
                    }, TextInput);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel(this.verifying ? I18n.t('apiKeyVerifying') : I18n.t('confirm'));
                        Button.fontSize(13);
                        Button.fontColor(Color.White);
                        Button.height(34);
                        Button.backgroundColor(this.colors().brand);
                        Button.enabled(!this.verifying && this.apiKeyDraft.trim().length > 0);
                        Button.onClick(() => {
                            void this.saveApiKey();
                        });
                    }, Button);
                    Button.pop();
                    Row.pop();
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.keyError.length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.keyError);
                        Text.fontSize(12);
                        Text.fontColor(this.colors().error);
                        Text.width('100%');
                        Text.margin({ top: 6 });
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
    }
    dataSection(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('100%');
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.apiKeyCell.bind(this)();
        this.divider.bind(this)();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.alignItems(VerticalAlign.Top);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(I18n.t('historyImport'));
            Text.fontSize(14);
            Text.fontColor(this.colors().labelPrimary);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(I18n.t('historyImportDescription'));
            Text.fontSize(12);
            Text.lineHeight(18);
            Text.fontColor(this.colors().labelTertiary);
            Text.margin({ top: 4 });
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create({ space: 4 });
            Column.margin({ left: 10 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel(I18n.t('upload'));
            Button.fontSize(13);
            Button.height(36);
            Button.backgroundColor(Color.Transparent);
            Button.borderWidth(1);
            Button.borderColor(this.colors().borderL2);
            Button.fontColor(this.colors().labelPrimary);
            Button.enabled(!this.importBusy);
            Button.onClick(() => {
                void this.doImport();
            });
        }, Button);
        Button.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.importStatus.length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.importStatus);
                        Text.fontSize(11);
                        Text.fontColor(this.colors().labelTertiary);
                        Text.width(120);
                        Text.textAlign(TextAlign.End);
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
        this.divider.bind(this)();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.alignItems(VerticalAlign.Top);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(I18n.t('exportAllLabel'));
            Text.fontSize(14);
            Text.fontColor(this.colors().labelPrimary);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(I18n.t('historyExportDescription'));
            Text.fontSize(12);
            Text.lineHeight(18);
            Text.fontColor(this.colors().labelTertiary);
            Text.margin({ top: 4 });
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create({ space: 4 });
            Column.margin({ left: 10 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel(this.exportBusy ? I18n.t('loading') : I18n.t('exportAllDownload'));
            Button.fontSize(13);
            Button.height(36);
            Button.backgroundColor(Color.Transparent);
            Button.borderWidth(1);
            Button.borderColor(this.colors().borderL2);
            Button.fontColor(this.colors().labelPrimary);
            Button.enabled(!this.exportBusy && ChatStore.get().sessions.length > 0);
            Button.onClick(() => {
                void this.doExport();
            });
        }, Button);
        Button.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.exportStatus.length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.exportStatus);
                        Text.fontSize(11);
                        Text.fontColor(this.colors().labelTertiary);
                        Text.width(140);
                        Text.textAlign(TextAlign.End);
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
        this.divider.bind(this)();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(I18n.t('deleteAllSessions'));
            Text.fontSize(14);
            Text.fontColor(this.colors().labelPrimary);
            Text.layoutWeight(1);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel(I18n.t('delete'));
            Button.fontSize(13);
            Button.height(36);
            Button.fontColor(this.colors().error);
            Button.backgroundColor(Color.Transparent);
            Button.borderWidth(1);
            Button.borderColor(this.colors().error);
            Button.onClick(() => {
                this.showDeleteConfirm = true;
            });
        }, Button);
        Button.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.showDeleteConfirm) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('100%');
                        Column.padding(16);
                        Column.borderRadius(14);
                        Column.backgroundColor(this.colors().bgLayer3);
                        Column.margin({ top: 12 });
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(I18n.t('deleteAllSessionsModalTitle'));
                        Text.fontSize(15);
                        Text.fontWeight(FontWeight.Medium);
                        Text.fontColor(this.colors().labelPrimary);
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(I18n.t('deleteAllSessionsModalDescription'));
                        Text.fontSize(13);
                        Text.lineHeight(20);
                        Text.fontColor(this.colors().labelSecondary);
                        Text.margin({ top: 8 });
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create({ space: 8 });
                        Row.width('100%');
                        Row.margin({ top: 16 });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Blank.create();
                    }, Blank);
                    Blank.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel(I18n.t('cancel'));
                        Button.fontSize(13);
                        Button.height(34);
                        Button.fontColor(this.colors().labelPrimary);
                        Button.backgroundColor(Color.Transparent);
                        Button.borderWidth(1);
                        Button.borderColor(this.colors().borderL2);
                        Button.onClick(() => {
                            this.showDeleteConfirm = false;
                        });
                    }, Button);
                    Button.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel(I18n.t('delete'));
                        Button.fontSize(13);
                        Button.height(34);
                        Button.fontColor(Color.White);
                        Button.backgroundColor(this.colors().error);
                        Button.onClick(() => {
                            ChatStore.get().deleteAllSessions();
                            this.showDeleteConfirm = false;
                        });
                    }, Button);
                    Button.pop();
                    Row.pop();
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
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Stack.create({ alignContent: Alignment.Bottom });
            Stack.width('100%');
            Stack.height('100%');
        }, Stack);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('100%');
            Column.height('100%');
            Column.backgroundColor(this.colors().scrim);
            Column.onClick(() => {
                this.onClose();
            });
        }, Column);
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('100%');
            Column.height('88%');
            Column.backgroundColor(this.colors().bgBase);
            Column.borderRadius({ topLeft: 24, topRight: 24 });
            Column.padding({ top: 4 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.height(56);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(I18n.t('settings'));
            Text.fontSize(17);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(this.colors().labelPrimary);
            Text.layoutWeight(1);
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
            Image.create({ "id": 16777234, "type": 20000, params: [], "bundleName": "com.example.deepseekharmony", "moduleName": "entry" });
            Image.width(22);
            Image.height(22);
            Image.fillColor(this.colors().labelPrimary);
        }, Image);
        Button.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create({ space: 8 });
            Row.width('100%');
            Row.padding({ left: 8, right: 8, bottom: 8 });
        }, Row);
        this.tabButton.bind(this)(I18n.t('settingDialogAsideGeneralOptionLabel'), { "id": 16777258, "type": 20000, params: [], "bundleName": "com.example.deepseekharmony", "moduleName": "entry" }, 'general');
        this.tabButton.bind(this)(I18n.t('settingDialogAsideDataOptionLabel'), { "id": 16777238, "type": 20000, params: [], "bundleName": "com.example.deepseekharmony", "moduleName": "entry" }, 'data');
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Scroll.create();
            Scroll.layoutWeight(1);
            Scroll.align(Alignment.TopStart);
            Scroll.scrollBar(BarState.Auto);
        }, Scroll);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('100%');
            Column.height('100%');
            Column.justifyContent(FlexAlign.Start);
            Column.alignItems(HorizontalAlign.Start);
            Column.padding({ left: 16, right: 16, top: 8, bottom: this.bottomSafeHeight + 20 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.section === 'general') {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.generalSection.bind(this)();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.dataSection.bind(this)();
                });
            }
        }, If);
        If.pop();
        Column.pop();
        Scroll.pop();
        Column.pop();
        Stack.pop();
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
