import { AppTheme, ThemeColors } from '../core/Theme';
import { I18n } from '../core/I18n';
import { Actions } from '../core/Actions';
import { ChatStore } from '../service/ChatStore';
import { ChatRepository } from '../service/ChatRepository';
import { ChatTree, MessageVersions } from '../service/ChatTree';
import { ReplyBuilder, ReplyStep, ReplyView } from '../service/ReplyModel';
import { SpeechService } from '../service/SpeechService';
import {
  ChatMessage,
  FileAttachment,
  ReplyStatus,
  SourceItem,
  UploadState
} from '../model/Models';
import { MarkdownView } from './MarkdownView';

@Component
export struct MessageItem {
  @Prop message: ChatMessage = {} as ChatMessage;
  @Prop sessionId: string = '';
  @Prop isLast: boolean = false;
  @StorageLink('chatVersion') chatVersion: number = 0;
  @StorageProp('themeVersion') themeVersion: number = 0;
  @StorageLink('ttsMessageId') ttsMessageId: string = '';
  @State editing: boolean = false;
  @State editText: string = '';
  @State reasoningOpen: boolean = true;
  onOpenSources: (sources: SourceItem[]) => void = () => {};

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

  @Builder
  userFiles() {
    Flex({ wrap: FlexWrap.Wrap, justifyContent: FlexAlign.End, alignItems: ItemAlign.End }) {
      ForEach(this.message.files, (file: FileAttachment) => {
        if (file.isImage) {
          Image(ChatRepository.get().fileUriFor(file.localPath))
            .width(this.message.files.length > 1 ? 90 : 120)
            .height(this.message.files.length > 1 ? 90 : 120)
            .borderRadius(14)
            .objectFit(ImageFit.Cover)
            .backgroundColor(this.colors().skeleton)
            .onClick(() => {
              if (file.localPath.length > 0) {
                Actions.openUrl(ChatRepository.get().fileUriFor(file.localPath));
              }
            })
        } else {
          Row({ space: 8 }) {
            Image($r('app.media.ic_paperclip')).width(20).height(20)
              .fillColor(this.colors().labelTertiary)
            Column() {
              Text(file.name)
                .fontSize(13)
                .maxLines(1)
                .textOverflow({ overflow: TextOverflow.Ellipsis })
                .fontColor(this.colors().labelPrimary)
              Text(`${this.extOf(file.name)} ${this.formatSize(file.size)}`)
                .fontSize(11)
                .fontColor(this.colors().labelTertiary)
                .margin({ top: 2 })
            }
            .layoutWeight(1)
            .alignItems(HorizontalAlign.Start)
          }
          .width(218)
          .height(58)
          .padding({ left: 12, right: 12 })
          .backgroundColor(this.colors().inputMajor)
          .borderRadius(14)
          .borderWidth(1)
          .borderColor(this.colors().borderL2)
        }
      }, (file: FileAttachment) => file.id)
    }
    .width('100%')
    .constraintSize({ maxWidth: '86%' })
    .margin({ bottom: 8 })
  }

  @Builder
  branchSwitcher() {
    if (this.versions().ids.length > 1) {
      Row({ space: 2 }) {
        Image($r('app.media.ic_chevron_left')).width(16).height(16)
          .fillColor(this.colors().labelTertiary)
          .opacity(this.versions().index > 0 ? 1 : 0.25)
          .onClick(() => {
            const v = this.versions();
            if (v.index > 0) {
              ChatStore.get().selectVersion(v.ids[v.index - 1]);
            }
          })
        Text(`${this.versions().index + 1} / ${this.versions().ids.length}`)
          .fontSize(13)
          .fontColor(this.colors().labelTertiary)
        Image($r('app.media.ic_chevron_right')).width(16).height(16)
          .fillColor(this.colors().labelTertiary)
          .opacity(this.versions().index < this.versions().ids.length - 1 ? 1 : 0.25)
          .onClick(() => {
            const v = this.versions();
            if (v.index < v.ids.length - 1) {
              ChatStore.get().selectVersion(v.ids[v.index + 1]);
            }
          })
      }
      .height(28)
    }
  }

  @Builder
  actionIcon(icon: Resource, onClick: () => void) {
    Button() {
      Image(icon).width(17).height(17).fillColor(this.colors().labelSecondary)
    }
    .width(30).height(30).padding(0).backgroundColor(Color.Transparent)
    .onClick(onClick)
  }

  @Builder
  stepRow(step: ReplyStep) {
    if (step.type === 'thinking') {
      Row() {
        Column() {
          Circle().width(5).height(5).fill(this.colors().brand)
        }
        .width(16)
        .padding({ top: 8 })
        Column() {
          MarkdownView({ content: step.thinking, thinking: true })
        }
        .layoutWeight(1)
      }
      .width('100%')
      .alignItems(VerticalAlign.Top)
      .padding({ top: 3, bottom: 5 })
    } else if (step.type === 'search') {
      Row({ space: 7 }) {
        Image(step.status === 'failed' ? $r('app.media.ic_warning') : $r('app.media.ic_search'))
          .width(15).height(15)
          .fillColor(step.status === 'failed' ? this.colors().error : this.colors().labelSecondary)
        Text(this.searchStepText(step))
          .fontSize(14)
          .lineHeight(22)
          .fontColor(this.colors().labelSecondary)
          .layoutWeight(1)
        if (step.results.length > 0) {
          Image($r('app.media.ic_chevron_right')).width(14).height(14)
            .fillColor(this.colors().labelTertiary)
        }
      }
      .width('100%')
      .height(34)
      .onClick(() => {
        if (step.results.length > 0) {
          this.onOpenSources(step.results);
        }
      })
    } else if (step.type === 'read_link' || step.type === 'open' || step.type === 'find') {
      Row({ space: 7 }) {
        Image(step.type === 'read_link' ? $r('app.media.ic_link') : $r('app.media.ic_globe'))
          .width(15).height(15).fillColor(this.colors().labelSecondary)
        Text(this.toolStepText(step))
          .fontSize(14)
          .lineHeight(22)
          .fontColor(this.colors().labelSecondary)
          .layoutWeight(1)
          .maxLines(2)
          .textOverflow({ overflow: TextOverflow.Ellipsis })
      }
      .width('100%')
      .padding({ top: 5, bottom: 5 })
    } else if (step.type === 'text') {
      MarkdownView({ content: step.markdown, thinking: true })
        .width('100%')
    }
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

  @Builder
  reasoningArea() {
    Column() {
      Row({ space: 6 }) {
        Image($r('app.media.ic_think')).width(16).height(16)
          .fillColor(this.isStreaming() && !this.view().hasAnswer ? this.colors().brand :
            this.colors().labelSecondary)
        Text(this.reasoningTitle())
          .fontSize(16)
          .fontColor(this.colors().labelSecondary)
          .layoutWeight(1)
        Image(this.reasoningOpen ? $r('app.media.ic_chevron_down') :
          $r('app.media.ic_chevron_right'))
          .width(14).height(14).fillColor(this.colors().labelTertiary)
      }
      .width('100%')
      .height(34)
      .onClick(() => {
        this.reasoningOpen = !this.reasoningOpen;
      })
      if (this.reasoningOpen) {
        Column() {
          ForEach(this.view().steps, (step: ReplyStep, index: number) => {
            this.stepRow(step)
          }, (step: ReplyStep, index: number) => `${index}_${step.type}_${step.key}`)
        }
        .width('100%')
        .padding({ left: 4, right: 4, bottom: 4 })
      }
    }
    .width('100%')
    .margin({ bottom: 6 })
  }

  @Builder
  notice() {
    if (this.message.status === ReplyStatus.ERROR && this.message.errorMessage.length > 0) {
      Row({ space: 6 }) {
        Image($r('app.media.ic_warning')).width(16).height(16).fillColor(this.colors().error)
        Column() {
          Text(this.errorText())
            .fontSize(14)
            .lineHeight(22)
            .fontColor(this.colors().error)
          if (this.message.errorStatus === 401 || this.message.errorStatus === 403) {
            Text(I18n.t('changeApiKey'))
              .fontSize(14)
              .fontColor(this.colors().brandText)
              .margin({ top: 2 })
              .onClick(() => {
                AppStorage.setOrCreate<boolean>('requestOpenSettings', true);
              })
          }
        }
        .alignItems(HorizontalAlign.Start)
        .layoutWeight(1)
      }
      .width('100%')
      .margin({ top: 8 })
    }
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

  @Builder
  sourceSummary() {
    if (!this.isStreaming() && this.view().searchResults.length > 0) {
      Row({ space: 6 }) {
        Stack() {
          ForEach(this.view().searchResults.slice(0, 3), (source: SourceItem, index: number) => {
            Text(source.siteName.length > 0 ? source.siteName.substring(0, 1).toUpperCase() : 'W')
              .fontSize(10)
              .fontColor(this.colors().labelPrimary)
              .width(20).height(20).borderRadius(10)
              .textAlign(TextAlign.Center)
              .backgroundColor(this.colors().bgLayer3)
              .borderWidth(1)
              .borderColor(this.colors().bgBase)
              .position({ x: index * 12, y: 0 })
          }, (source: SourceItem) => source.url)
        }
        .width(44)
        .height(20)
        Text(I18n.t('messageSearchSummaries', this.view().searchResults.length))
          .fontSize(14)
          .fontColor(this.colors().labelPrimary)
      }
      .height(30)
      .padding({ left: 4, right: 10 })
      .borderRadius(100)
      .borderWidth(1)
      .borderColor(this.colors().borderL2)
      .margin({ top: 10 })
      .onClick(() => {
        this.onOpenSources(this.view().searchResults);
      })
    }
  }

  @Builder
  userMessage() {
    Column() {
      if (this.message.files.length > 0) {
        this.userFiles()
      }
      if (this.editing) {
        Column() {
          TextArea({ text: this.editText })
            .fontSize(16)
            .fontColor(this.colors().labelPrimary)
            .backgroundColor(Color.Transparent)
            .width('100%')
            .constraintSize({ minHeight: 52, maxHeight: 150 })
            .padding(12)
            .onChange((value: string) => {
              this.editText = value;
            })
          Row({ space: 8 }) {
            Blank()
            Button(I18n.t('cancel'))
              .fontSize(13)
              .fontColor(this.colors().labelPrimary)
              .height(32)
              .backgroundColor(Color.Transparent)
              .borderWidth(1)
              .borderColor(this.colors().borderL2)
              .onClick(() => {
                this.editing = false;
              })
            Button(I18n.t('send'))
              .fontSize(13)
              .fontColor(Color.White)
              .height(32)
              .backgroundColor(this.colors().brand)
              .enabled(this.editText.trim().length > 0 && !ChatStore.get().isStreaming())
              .onClick(() => {
                if (ChatStore.get().editMessage(this.message.id, this.editText.trim())) {
                  this.editing = false;
                }
              })
          }
          .width('100%')
          .padding({ left: 8, right: 8, bottom: 8 })
        }
        .width('100%')
        .borderRadius(18)
        .borderWidth(1)
        .borderColor(this.colors().brand)
        .backgroundColor(this.colors().bgBase)
      } else {
        if (this.message.content.length > 0) {
          Text(this.message.content)
            .fontSize(16)
            .lineHeight(24)
            .fontColor(this.colors().labelPrimary)
            .padding({ left: 16, right: 16, top: 10, bottom: 10 })
            .backgroundColor(this.colors().bubble)
            .borderRadius(22)
            .constraintSize({ maxWidth: '82%' })
        }
        Row({ space: 2 }) {
          Blank()
          this.branchSwitcher()
          this.actionIcon($r('app.media.ic_copy'), () => {
            Actions.copyText(this.message.content).then((ok: boolean) => {
              Actions.toast(ok ? I18n.t('copied') : I18n.t('copyFailed'));
            });
          })
          this.actionIcon($r('app.media.ic_edit'), () => {
            this.editText = this.message.content;
            this.editing = true;
          })
        }
        .width('100%')
        .height(30)
        .margin({ top: 2 })
      }
    }
    .width('100%')
    .alignItems(HorizontalAlign.End)
    .margin({ top: 18, bottom: 12 })
  }

  @Builder
  assistantMessage() {
    Column() {
      if (this.message.stopReason === 'refusal') {
        MarkdownView({ content: I18n.t('replyRefused') })
      } else {
        if (this.shouldShowReasoning()) {
          this.reasoningArea()
        }
        if (this.view().hasAnswer) {
          MarkdownView({ content: this.view().answerMarkdown })
        } else if (this.isStreaming()) {
          Row({ space: 5 }) {
            Circle().width(6).height(6).fill(this.colors().labelDimmed)
            Circle().width(6).height(6).fill(this.colors().labelDimmed)
            Circle().width(6).height(6).fill(this.colors().labelDimmed)
          }
          .height(32)
        }
        this.notice()
        this.sourceSummary()
        Row({ space: 4 }) {
          this.branchSwitcher()
          this.actionIcon($r('app.media.ic_copy'), () => {
            Actions.copyText(ReplyBuilder.textOf(this.message)).then((ok: boolean) => {
              Actions.toast(ok ? I18n.t('copied') : I18n.t('copyFailed'));
            });
          })
          this.actionIcon(this.ttsMessageId === this.message.id ? $r('app.media.ic_stop') :
            $r('app.media.ic_play_media'), () => {
            void SpeechService.readAloud(this.message.id, ReplyBuilder.textOf(this.message));
          })
          this.actionIcon($r('app.media.ic_refresh'), () => {
            ChatStore.get().regenerateReply(this.message.id);
          })
          Blank()
          if (this.canContinue()) {
            Button(I18n.t('continueGenerating'))
              .fontSize(13)
              .fontColor(this.colors().labelPrimary)
              .height(32)
              .borderRadius(16)
              .borderWidth(1)
              .borderColor(this.colors().borderL2)
              .backgroundColor(Color.Transparent)
              .onClick(() => {
                ChatStore.get().continueReply(this.message.id);
              })
          }
        }
        .width('100%')
        .height(36)
        .margin({ top: 6 })
      }
    }
    .width('100%')
    .alignItems(HorizontalAlign.Start)
    .margin({ top: 8, bottom: 18 })
  }

  build() {
    Column() {
      if (this.message.role === 'user') {
        this.userMessage()
      } else {
        this.assistantMessage()
      }
    }
    .width('100%')
  }
}
