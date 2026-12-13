import { AppTheme, ThemeColors, Dimensions } from '../core/Theme';
import { I18n } from '../core/I18n';
import { SettingsStore } from '../core/SettingsStore';
import { ChatStore } from '../service/ChatStore';
import { ChatRepository } from '../service/ChatRepository';
import { FileAttachment, UploadState } from '../model/Models';
import { Actions } from '../core/Actions';
import { SpeechService } from '../service/SpeechService';

@Component
export struct Composer {
  @Prop @Watch('onSessionChanged') sessionId: string = '';
  @StorageLink('chatVersion') chatVersion: number = 0;
  @StorageProp('themeVersion') themeVersion: number = 0;
  @StorageProp('bottomSafeHeightVp') bottomSafeHeight: number = 0;
  @StorageLink('isRecording') isRecording: boolean = false;
  @StorageLink('isTranscribing') isTranscribing: boolean = false;
  @StorageLink('recordingSeconds') recordingSeconds: number = 0;
  @StorageLink('asrVersion') @Watch('onAsrResult') asrVersion: number = 0;
  @StorageProp('asrTranscript') asrTranscript: string = '';
  @State text: string = '';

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

  @Builder
  attachmentView(file: FileAttachment) {
    if (file.isImage) {
      Stack({ alignContent: Alignment.TopEnd }) {
        Image(ChatRepository.get().fileUriFor(file.localPath))
          .width(64)
          .height(64)
          .borderRadius(16)
          .objectFit(ImageFit.Cover)
          .backgroundColor(this.colors().skeleton)
        if (file.uploadState === UploadState.UPLOADING) {
          Column() {
            LoadingProgress().width(22).height(22).color(Color.White)
          }
          .width(64).height(64).borderRadius(16).backgroundColor('rgba(0,0,0,0.3)')
          .justifyContent(FlexAlign.Center)
        }
        Button() {
          Image($r('app.media.ic_close_fill')).width(12).height(12).fillColor(Color.White)
        }
        .width(18).height(18).borderRadius(9).padding(0)
        .backgroundColor(this.colors().buttonContrast)
        .margin({ top: 3, right: 3 })
        .onClick(() => {
          ChatStore.get().removeDraftFile(file.id);
        })
      }
      .width(64).height(64)
      .borderRadius(16)
      .borderWidth(file.uploadState === UploadState.ERROR ? 1 : 0)
      .borderColor(this.colors().error)
    } else {
      Stack({ alignContent: Alignment.TopEnd }) {
        Row() {
          Image($r('app.media.ic_paperclip')).width(22).height(22)
            .fillColor(this.colors().labelTertiary)
          Column() {
            Text(file.name)
              .fontSize(13)
              .maxLines(1)
              .textOverflow({ overflow: TextOverflow.Ellipsis })
              .fontColor(this.colors().labelPrimary)
              .width('100%')
            Text(`${this.extOf(file.name)} ${this.formatSize(file.size)}`)
              .fontSize(11)
              .fontColor(file.uploadState === UploadState.ERROR ? this.colors().error :
                this.colors().labelTertiary)
              .margin({ top: 2 })
          }
          .layoutWeight(1)
          .margin({ left: 8 })
          .alignItems(HorizontalAlign.Start)
        }
        .width(210)
        .height(64)
        .padding({ left: 12, right: 12 })
        .borderRadius(16)
        .borderWidth(1)
        .borderColor(file.uploadState === UploadState.ERROR ? this.colors().error :
          this.colors().borderL2)
        .backgroundColor(this.colors().inputMajor)
        if (file.uploadState === UploadState.UPLOADING) {
          LoadingProgress().width(18).height(18)
            .color(this.colors().labelTertiary)
            .position({ x: 92, y: 6 })
        }
        Button() {
          Image($r('app.media.ic_close_fill')).width(12).height(12).fillColor(Color.White)
        }
        .width(18).height(18).borderRadius(9).padding(0)
        .backgroundColor(this.colors().buttonContrast)
        .margin({ top: 4, right: 4 })
        .onClick(() => {
          ChatStore.get().removeDraftFile(file.id);
        })
      }
    }
  }

  @Builder
  toggleChip(label: string, icon: Resource, selected: boolean, onTap: () => void) {
    Row({ space: 4 }) {
      Image(icon).width(14).height(14)
        .fillColor(selected ? this.colors().brandText : this.colors().labelPrimary)
      Text(label)
        .fontSize(13)
        .fontWeight(FontWeight.Medium)
        .fontColor(selected ? this.colors().brandText : this.colors().labelPrimary)
    }
    .height(Dimensions.TOGGLE_HEIGHT)
    .padding({ left: 12, right: 12 })
    .borderRadius(Dimensions.TOGGLE_RADIUS)
    .borderWidth(1)
    .borderColor(selected ? this.colors().toggleActiveBorder : this.colors().borderL2)
    .backgroundColor(selected ? this.colors().toggleActiveFill : Color.Transparent)
    .onClick(onTap)
  }

  build() {
    Column() {
      if (this.files().length > 0) {
        Scroll() {
          Row({ space: 10 }) {
            ForEach(this.files(), (file: FileAttachment) => {
              this.attachmentView(file)
            }, (file: FileAttachment) => file.id + file.uploadState)
          }
          .padding({ left: 12, right: 12, top: 12 })
        }
        .scrollable(ScrollDirection.Horizontal)
        .width('100%')
      }
      TextArea({ text: this.text, placeholder: I18n.t('chatInputPlaceholderChat') })
        .fontSize(16)
        .fontColor(this.colors().labelPrimary)
        .placeholderColor(this.colors().labelCaption)
        .backgroundColor(Color.Transparent)
        .caretColor(this.colors().brandText)
        .width('100%')
        .constraintSize({ minHeight: 60, maxHeight: 132 })
        .padding({ left: 16, right: 12, top: 12 })
        .enterKeyType(EnterKeyType.Send)
        .onSubmit(() => {
          if (this.canSend()) {
            void this.send();
          }
        })
        .onChange((value: string) => {
          this.text = value;
          ChatStore.get().setDraftText(value);
        })
      if (this.isRecording || this.isTranscribing) {
        Row({ space: 8 }) {
          if (this.isRecording) {
            Circle().width(8).height(8).fill(this.colors().error)
            Text(I18n.t('voiceInputTimer', 0, `${this.recordingSeconds}`))
              .fontSize(14)
              .fontColor(this.colors().labelPrimary)
              .layoutWeight(1)
            Button(I18n.t('cancel'))
              .fontSize(12)
              .height(30)
              .fontColor(this.colors().labelSecondary)
              .backgroundColor(Color.Transparent)
              .onClick(() => {
                void SpeechService.cancelRecording();
              })
            Button(I18n.t('voiceInputStop'))
              .fontSize(12)
              .height(30)
              .fontColor(Color.White)
              .backgroundColor(this.colors().error)
              .onClick(() => {
                void SpeechService.stopAndTranscribe();
              })
          } else {
            LoadingProgress().width(18).height(18).color(this.colors().brand)
            Text(I18n.t('voiceInputCancel'))
              .fontSize(13)
              .fontColor(this.colors().labelSecondary)
          }
        }
        .width('100%')
        .padding({ left: 16, right: 12, top: 8, bottom: 4 })
      }
      Row() {
        this.toggleChip(I18n.t('thinkingSwitch'), $r('app.media.ic_think'),
          SettingsStore.get().thinking, () => {
            ChatStore.get().setThinking(!SettingsStore.get().thinking);
          })
        Row().width(10)
        this.toggleChip(I18n.t('search'), $r('app.media.ic_globe'),
          SettingsStore.get().search, () => {
            ChatStore.get().setSearch(!SettingsStore.get().search);
          })
        Blank()
        Button() {
          Image(this.isRecording ? $r('app.media.ic_mic_fill') : $r('app.media.ic_mic'))
            .width(20).height(20)
            .fillColor(this.isRecording ? this.colors().error : this.colors().labelPrimary)
        }
        .width(34).height(34).backgroundColor(Color.Transparent).padding(0)
        .onClick(() => {
          void SpeechService.toggleRecording();
        })
        Button() {
          Image($r('app.media.ic_paperclip')).width(20).height(20)
            .fillColor(this.colors().labelPrimary)
        }
        .width(34).height(34).backgroundColor(Color.Transparent).padding(0)
        .onClick(() => {
          if (SettingsStore.get().apiKey.length === 0) {
            Actions.toast(I18n.t('apiKeyRequired'));
            AppStorage.setOrCreate<boolean>('requestOpenSettings', true);
            return;
          }
          void ChatStore.get().pickFiles();
        })
        if (this.isStreaming()) {
          Button() {
            Image($r('app.media.ic_stop')).width(16).height(16).fillColor(Color.White)
          }
          .width(Dimensions.SEND_BUTTON).height(Dimensions.SEND_BUTTON).borderRadius(17)
          .backgroundColor(this.colors().brand)
          .margin({ left: 6 })
          .onClick(() => {
            ChatStore.get().stopReply();
          })
        } else {
          Button() {
            Image($r('app.media.ic_send')).width(16).height(16).fillColor(Color.White)
          }
          .width(Dimensions.SEND_BUTTON).height(Dimensions.SEND_BUTTON).borderRadius(17)
          .backgroundColor(this.colors().brand)
          .opacity(this.canSend() ? 1 : 0.4)
          .margin({ left: 6 })
          .onClick(() => {
            if (this.canSend()) {
              void this.send();
            }
          })
        }
      }
      .width('100%')
      .padding({ left: 12, right: 12, top: 4, bottom: 12 })
    }
    .width('100%')
    .backgroundColor(this.colors().inputMajor)
    .borderRadius(Dimensions.COMPOSER_RADIUS)
    .borderWidth(1)
    .borderColor(this.colors().inputBorder)
    .clip(true)
    .shadow({ radius: 20, color: 'rgba(72,104,178,0.05)', offsetY: 6 })
  }
}
