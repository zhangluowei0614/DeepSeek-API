import { AppTheme, ThemeColors } from '../core/Theme';
import { I18n } from '../core/I18n';
import { SettingsStore } from '../core/SettingsStore';
import { ChatStore } from '../service/ChatStore';
import { DeepSeekApi, ApiException } from '../service/DeepSeekApi';
import { BackupService } from '../service/BackupService';
import { LocaleValue, ThemeValue, UserLocation } from '../model/Models';
import { Actions } from '../core/Actions';

@Component
export struct SettingsSheet {
  @Prop initialSection: string = 'general';
  @StorageLink('chatVersion') chatVersion: number = 0;
  @StorageProp('themeVersion') themeVersion: number = 0;
  @StorageProp('statusBarHeightVp') statusBarHeight: number = 0;
  @StorageProp('bottomSafeHeightVp') bottomSafeHeight: number = 0;
  @State section: string = 'general';
  @State apiKeyDraft: string = '';
  @State editingKey: boolean = false;
  @State verifying: boolean = false;
  @State keyError: string = '';
  @State importBusy: boolean = false;
  @State importStatus: string = '';
  @State exportBusy: boolean = false;
  @State exportStatus: string = '';
  @State showDeleteConfirm: boolean = false;
  onClose: () => void = () => {};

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
    } catch (e) {
      if (e instanceof ApiException) {
        this.keyError = e.status === 401 ? I18n.t('apiKeyInvalid')
          : I18n.t('apiKeyVerificationFailed', undefined, e.message);
      } else {
        this.keyError = I18n.t('apiKeyVerificationFailed', undefined, `${e}`);
      }
    } finally {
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
      this.exportStatus = ok ? I18n.t('exportAllDownload') : I18n.t('historyExportFailed', 0,
        I18n.t('unknownError'));
    } catch (e) {
      this.exportStatus = I18n.t('historyExportFailed', 0, `${e}`);
    } finally {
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
    } catch (e) {
      this.importStatus = I18n.t('historyImportFailed');
    } finally {
      this.importBusy = false;
    }
  }

  @Builder
  tabButton(label: string, icon: Resource, value: string) {
    Row({ space: 8 }) {
      Image(icon).width(18).height(18)
        .fillColor(this.section === value ? this.colors().labelPrimary : this.colors().labelSecondary)
      Text(label)
        .fontSize(14)
        .fontColor(this.section === value ? this.colors().labelPrimary : this.colors().labelSecondary)
        .fontWeight(this.section === value ? FontWeight.Medium : FontWeight.Normal)
    }
    .height(44)
    .layoutWeight(1)
    .justifyContent(FlexAlign.Center)
    .borderRadius(12)
    .backgroundColor(this.section === value ? this.colors().interactiveHover : Color.Transparent)
    .onClick(() => {
      this.section = value;
    })
  }

  @Builder
  themeTile(label: string, icon: Resource, value: string) {
    Column({ space: 8 }) {
      Image(icon).width(20).height(20)
        .fillColor(this.colors().labelPrimary)
      Text(label).fontSize(13).fontColor(this.colors().labelPrimary)
    }
    .height(78)
    .layoutWeight(1)
    .justifyContent(FlexAlign.Center)
    .borderRadius(12)
    .borderWidth(1)
    .borderColor(SettingsStore.get().themePreference === value ? this.colors().borderL3 :
      this.colors().borderL2)
    .backgroundColor(SettingsStore.get().themePreference === value ? this.colors().selector :
      Color.Transparent)
    .onClick(() => {
      void SettingsStore.get().setThemePreference(value).then(() => {
        this.applySystemBars();
      });
    })
  }

  applySystemBars(): void {
    const dark = AppTheme.isDark;
    AppStorage.setOrCreate<string>('statusBarContentColor', dark ? '#FFFFFF' : '#000000');
    AppStorage.setOrCreate<number>('systemBarVersion', Date.now());
  }

  @Builder
  rowLabel(label: string, description: string) {
    Column() {
      Text(label).fontSize(14).fontColor(this.colors().labelPrimary)
      if (description.length > 0) {
        Text(description)
          .fontSize(12)
          .lineHeight(18)
          .fontColor(this.colors().labelTertiary)
          .margin({ top: 3 })
      }
    }
    .alignItems(HorizontalAlign.Start)
  }

  @Builder
  divider() {
    Divider().strokeWidth(1).color(this.colors().borderL2).margin({ top: 10, bottom: 10 })
  }

  @Builder
  generalSection() {
    Column() {
      Text(I18n.t('avatarMenuSettingsDialogThemeItemLabel'))
        .fontSize(14)
        .fontColor(this.colors().labelPrimary)
        .width('100%')
      Row({ space: 8 }) {
        this.themeTile(I18n.t('avatarMenuSettingsDialogThemeSelectLightOption'),
          $r('app.media.ic_light'), ThemeValue.LIGHT)
        this.themeTile(I18n.t('avatarMenuSettingsDialogThemeSelectDarkOption'),
          $r('app.media.ic_dark'), ThemeValue.DARK)
        this.themeTile(I18n.t('avatarMenuSettingsDialogThemeSelectSystemOption'),
          $r('app.media.ic_follow_system'), ThemeValue.SYSTEM)
      }
      .width('100%')
      .margin({ top: 10 })
      this.divider()
      this.rowLabel(I18n.t('settingsLocalePreference'), '')
      Row({ space: 8 }) {
        Button(I18n.t('settingsLocaleZhCN'))
          .height(36)
          .layoutWeight(1)
          .fontSize(13)
          .fontColor(SettingsStore.get().locale === LocaleValue.ZH ? this.colors().brandText :
            this.colors().labelPrimary)
          .backgroundColor(SettingsStore.get().locale === LocaleValue.ZH ?
            this.colors().toggleActiveFill : Color.Transparent)
          .borderWidth(1)
          .borderColor(SettingsStore.get().locale === LocaleValue.ZH ?
            this.colors().toggleActiveBorder : this.colors().borderL2)
          .onClick(() => {
            void SettingsStore.get().setLocale(LocaleValue.ZH);
          })
        Button(I18n.t('settingsLocaleEnUS'))
          .height(36)
          .layoutWeight(1)
          .fontSize(13)
          .fontColor(SettingsStore.get().locale === LocaleValue.EN ? this.colors().brandText :
            this.colors().labelPrimary)
          .backgroundColor(SettingsStore.get().locale === LocaleValue.EN ?
            this.colors().toggleActiveFill : Color.Transparent)
          .borderWidth(1)
          .borderColor(SettingsStore.get().locale === LocaleValue.EN ?
            this.colors().toggleActiveBorder : this.colors().borderL2)
          .onClick(() => {
            void SettingsStore.get().setLocale(LocaleValue.EN);
          })
      }
      .width('100%')
      .margin({ top: 8 })
      this.divider()
      this.rowLabel(I18n.t('settingsTtsVoice'), '')
      Row({ space: 8 }) {
        Button(I18n.t('settingsTtsVoiceStella'))
          .height(36)
          .layoutWeight(1)
          .fontSize(13)
          .fontColor(SettingsStore.get().ttsVoice === 'stella' ? this.colors().brandText :
            this.colors().labelPrimary)
          .backgroundColor(SettingsStore.get().ttsVoice === 'stella' ?
            this.colors().toggleActiveFill : Color.Transparent)
          .borderWidth(1)
          .borderColor(SettingsStore.get().ttsVoice === 'stella' ?
            this.colors().toggleActiveBorder : this.colors().borderL2)
          .onClick(() => {
            void SettingsStore.get().setTtsVoice('stella');
          })
        Button(I18n.t('settingsTtsVoiceTide'))
          .height(36)
          .layoutWeight(1)
          .fontSize(13)
          .fontColor(SettingsStore.get().ttsVoice === 'tide' ? this.colors().brandText :
            this.colors().labelPrimary)
          .backgroundColor(SettingsStore.get().ttsVoice === 'tide' ?
            this.colors().toggleActiveFill : Color.Transparent)
          .borderWidth(1)
          .borderColor(SettingsStore.get().ttsVoice === 'tide' ?
            this.colors().toggleActiveBorder : this.colors().borderL2)
          .onClick(() => {
            void SettingsStore.get().setTtsVoice('tide');
          })
      }
      .width('100%')
      .margin({ top: 8 })
      this.divider()
      this.rowLabel(I18n.t('settingsLocation'), I18n.isZh() ? '用于向模型提供日期、位置和语言信息' :
        'Shared with the model as date, location and language context')
      Flex({ wrap: FlexWrap.Wrap }) {
        ForEach(['CN', 'US', 'JP', 'DE', 'GB', 'SG', 'OTHER'], (code: string) => {
          Text(this.locationName(code))
            .fontSize(12)
            .fontColor(SettingsStore.get().location !== null &&
              SettingsStore.get().location?.region === code ? this.colors().brandText :
              this.colors().labelPrimary)
            .padding({ left: 10, right: 10, top: 7, bottom: 7 })
            .borderRadius(16)
            .borderWidth(1)
            .borderColor(SettingsStore.get().location !== null &&
              SettingsStore.get().location?.region === code ? this.colors().toggleActiveBorder :
              this.colors().borderL2)
            .backgroundColor(SettingsStore.get().location !== null &&
              SettingsStore.get().location?.region === code ? this.colors().toggleActiveFill :
              Color.Transparent)
            .margin({ right: 6, bottom: 6 })
            .onClick(() => {
              if (code === 'OTHER') {
                SettingsStore.get().setLocation(null);
              } else {
                this.selectRegion(code);
              }
            })
        }, (code: string) => code)
      }
      .width('100%')
      .margin({ top: 8 })
    }
    .width('100%')
    .alignItems(HorizontalAlign.Start)
  }

  @Builder
  apiKeyCell() {
    Column() {
      this.rowLabel(I18n.t('apiKeyStart'), '')
      if (SettingsStore.get().apiKey.length > 0 && !this.editingKey) {
        Row() {
          Text('*'.repeat(Math.min(32, SettingsStore.get().apiKey.length)))
            .fontSize(14)
            .fontColor(this.colors().labelCaption)
            .layoutWeight(1)
            .maxLines(1)
          Button() {
            Image($r('app.media.ic_edit')).width(18).height(18)
              .fillColor(this.colors().labelPrimary)
          }
          .width(34).height(34).padding(0).backgroundColor(Color.Transparent)
          .onClick(() => {
            this.apiKeyDraft = '';
            this.editingKey = true;
          })
        }
        .width('100%')
        .height(44)
        .padding({ left: 14, right: 4 })
        .borderRadius(22)
        .backgroundColor(this.colors().selector)
        .margin({ top: 8 })
      } else {
        Row({ space: 8 }) {
          TextInput({ text: this.apiKeyDraft, placeholder: I18n.t('apiKeyPlaceholder') })
            .type(InputType.Password)
            .fontSize(14)
            .fontColor(this.colors().labelPrimary)
            .placeholderColor(this.colors().labelCaption)
            .backgroundColor(Color.Transparent)
            .layoutWeight(1)
            .height(44)
            .onChange((value: string) => {
              this.apiKeyDraft = value;
            })
          Button(this.verifying ? I18n.t('apiKeyVerifying') : I18n.t('confirm'))
            .fontSize(13)
            .fontColor(Color.White)
            .height(34)
            .backgroundColor(this.colors().brand)
            .enabled(!this.verifying && this.apiKeyDraft.trim().length > 0)
            .onClick(() => {
              void this.saveApiKey();
            })
        }
        .width('100%')
        .padding({ left: 12, right: 6, top: 5, bottom: 5 })
        .borderRadius(22)
        .borderWidth(1)
        .borderColor(this.colors().borderL2)
        .margin({ top: 8 })
      }
      if (this.keyError.length > 0) {
        Text(this.keyError)
          .fontSize(12)
          .fontColor(this.colors().error)
          .width('100%')
          .margin({ top: 6 })
      }
    }
    .width('100%')
    .alignItems(HorizontalAlign.Start)
  }

  @Builder
  dataSection() {
    Column() {
      this.apiKeyCell()
      this.divider()
      Row() {
        Column() {
          Text(I18n.t('historyImport')).fontSize(14).fontColor(this.colors().labelPrimary)
          Text(I18n.t('historyImportDescription'))
            .fontSize(12)
            .lineHeight(18)
            .fontColor(this.colors().labelTertiary)
            .margin({ top: 4 })
        }
        .layoutWeight(1)
        .alignItems(HorizontalAlign.Start)
        Column({ space: 4 }) {
          Button(I18n.t('upload'))
            .fontSize(13)
            .height(36)
            .backgroundColor(Color.Transparent)
            .borderWidth(1)
            .borderColor(this.colors().borderL2)
            .fontColor(this.colors().labelPrimary)
            .enabled(!this.importBusy)
            .onClick(() => {
              void this.doImport();
            })
          if (this.importStatus.length > 0) {
            Text(this.importStatus)
              .fontSize(11)
              .fontColor(this.colors().labelTertiary)
              .width(120)
              .textAlign(TextAlign.End)
          }
        }
        .margin({ left: 10 })
      }
      .width('100%')
      .alignItems(VerticalAlign.Top)
      this.divider()
      Row() {
        Column() {
          Text(I18n.t('exportAllLabel')).fontSize(14).fontColor(this.colors().labelPrimary)
          Text(I18n.t('historyExportDescription'))
            .fontSize(12)
            .lineHeight(18)
            .fontColor(this.colors().labelTertiary)
            .margin({ top: 4 })
        }
        .layoutWeight(1)
        .alignItems(HorizontalAlign.Start)
        Column({ space: 4 }) {
          Button(this.exportBusy ? I18n.t('loading') : I18n.t('exportAllDownload'))
            .fontSize(13)
            .height(36)
            .backgroundColor(Color.Transparent)
            .borderWidth(1)
            .borderColor(this.colors().borderL2)
            .fontColor(this.colors().labelPrimary)
            .enabled(!this.exportBusy && ChatStore.get().sessions.length > 0)
            .onClick(() => {
              void this.doExport();
            })
          if (this.exportStatus.length > 0) {
            Text(this.exportStatus)
              .fontSize(11)
              .fontColor(this.colors().labelTertiary)
              .width(140)
              .textAlign(TextAlign.End)
          }
        }
        .margin({ left: 10 })
      }
      .width('100%')
      .alignItems(VerticalAlign.Top)
      this.divider()
      Row() {
        Text(I18n.t('deleteAllSessions'))
          .fontSize(14)
          .fontColor(this.colors().labelPrimary)
          .layoutWeight(1)
        Button(I18n.t('delete'))
          .fontSize(13)
          .height(36)
          .fontColor(this.colors().error)
          .backgroundColor(Color.Transparent)
          .borderWidth(1)
          .borderColor(this.colors().error)
          .onClick(() => {
            this.showDeleteConfirm = true;
          })
      }
      .width('100%')
      if (this.showDeleteConfirm) {
        Column() {
          Text(I18n.t('deleteAllSessionsModalTitle'))
            .fontSize(15)
            .fontWeight(FontWeight.Medium)
            .fontColor(this.colors().labelPrimary)
          Text(I18n.t('deleteAllSessionsModalDescription'))
            .fontSize(13)
            .lineHeight(20)
            .fontColor(this.colors().labelSecondary)
            .margin({ top: 8 })
          Row({ space: 8 }) {
            Blank()
            Button(I18n.t('cancel'))
              .fontSize(13).height(34).fontColor(this.colors().labelPrimary)
              .backgroundColor(Color.Transparent).borderWidth(1)
              .borderColor(this.colors().borderL2)
              .onClick(() => {
                this.showDeleteConfirm = false;
              })
            Button(I18n.t('delete'))
              .fontSize(13).height(34).fontColor(Color.White)
              .backgroundColor(this.colors().error)
              .onClick(() => {
                ChatStore.get().deleteAllSessions();
                this.showDeleteConfirm = false;
              })
          }
          .width('100%')
          .margin({ top: 16 })
        }
        .width('100%')
        .padding(16)
        .borderRadius(14)
        .backgroundColor(this.colors().bgLayer3)
        .margin({ top: 12 })
      }
    }
    .width('100%')
    .alignItems(HorizontalAlign.Start)
  }

  build() {
    Stack({ alignContent: Alignment.Bottom }) {
      Column()
        .width('100%')
        .height('100%')
        .backgroundColor(this.colors().scrim)
        .onClick(() => {
          this.onClose();
        })
      Column() {
        Row() {
          Text(I18n.t('settings'))
            .fontSize(17)
            .fontWeight(FontWeight.Medium)
            .fontColor(this.colors().labelPrimary)
            .layoutWeight(1)
          Button() {
            Image($r('app.media.ic_close')).width(22).height(22)
              .fillColor(this.colors().labelPrimary)
          }
          .width(40).height(40).padding(0).backgroundColor(Color.Transparent)
          .onClick(() => {
            this.onClose();
          })
        }
        .width('100%')
        .height(56)
        Row({ space: 8 }) {
          this.tabButton(I18n.t('settingDialogAsideGeneralOptionLabel'),
            $r('app.media.ic_settings'), 'general')
          this.tabButton(I18n.t('settingDialogAsideDataOptionLabel'),
            $r('app.media.ic_data'), 'data')
        }
        .width('100%')
        .padding({ left: 8, right: 8, bottom: 8 })
        Scroll() {
          Column() {
            if (this.section === 'general') {
              this.generalSection()
            } else {
              this.dataSection()
            }
          }
          .width('100%')
          .height('100%')
          .justifyContent(FlexAlign.Start)
          .alignItems(HorizontalAlign.Start)
          .padding({ left: 16, right: 16, top: 8, bottom: this.bottomSafeHeight + 20 })
        }
        .layoutWeight(1)
        .align(Alignment.TopStart)
        .scrollBar(BarState.Auto)
      }
      .width('100%')
      .height('88%')
      .backgroundColor(this.colors().bgBase)
      .borderRadius({ topLeft: 24, topRight: 24 })
      .padding({ top: 4 })
    }
    .width('100%')
    .height('100%')
  }
}
