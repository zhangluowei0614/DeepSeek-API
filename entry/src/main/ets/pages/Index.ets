import { common } from '@kit.AbilityKit';
import { window } from '@kit.ArkUI';
import { BusinessError } from '@kit.BasicServicesKit';
import { AppRuntime } from '../core/AppRuntime';
import { AppTheme, ThemeColors, Dimensions } from '../core/Theme';
import { I18n } from '../core/I18n';
import { SettingsStore } from '../core/SettingsStore';
import { ChatStore } from '../service/ChatStore';
import { ChatMessage, Session, SourceItem } from '../model/Models';
import { Composer } from '../components/Composer';
import { MessageItem } from '../components/MessageItem';
import { Sidebar } from '../components/Sidebar';
import { SettingsSheet } from '../components/SettingsSheet';
import { SearchPanel } from '../components/SearchPanel';

@Entry
@Component
struct Index {
  @StorageLink('chatVersion') @Watch('onChatChanged') chatVersion: number = 0;
  @StorageLink('themeVersion') @Watch('onThemeChanged') themeVersion: number = 0;
  @StorageLink('statusBarHeightVp') statusBarHeight: number = 0;
  @StorageLink('bottomSafeHeightVp') bottomSafeHeight: number = 0;
  @StorageLink('requestOpenSettings') @Watch('onSettingsRequest') requestOpenSettings: boolean = false;
  @StorageLink('toastId') @Watch('onToast') toastId: number = 0;
  @StorageLink('systemColorModeVersion') @Watch('onSystemColorMode') systemColorModeVersion: number = 0;
  @StorageProp('toastMessage') toastMessage: string = '';
  @StorageProp('isDark') isDark: boolean = false;
  @State ready: boolean = false;
  @State sidebarOpen: boolean = false;
  @State settingsOpen: boolean = false;
  @State settingsSection: string = 'general';
  @State searchOpen: boolean = false;
  @State searchSources: SourceItem[] = [];
  @State lastCount: number = 0;
  @State showConversation: boolean = false;
  @State screenWidth: number = 400;
  private scroller: Scroller = new Scroller();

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
      } catch (e) {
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
    } catch (e) {
      const error = e as BusinessError;
      console.info(`system bar theme update failed: ${error.message}`);
    }
  }

  openSearch(sources: SourceItem[]): void {
    this.searchSources = sources;
    this.searchOpen = true;
  }

  @Builder
  topBar() {
    Row() {
      Button() {
        Image($r('app.media.ic_menu')).width(20).height(20)
          .fillColor(this.colors().labelPrimary)
      }
      .width(44).height(44).padding(0).backgroundColor(Color.Transparent)
      .onClick(() => {
        this.sidebarOpen = true;
      })
      if (this.showConversation) {
        Text(this.sessionTitle())
          .fontSize(16)
          .fontWeight(FontWeight.Medium)
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis })
          .fontColor(this.colors().labelPrimary)
          .layoutWeight(1)
          .margin({ left: 4, right: 4 })
        Button() {
          Image($r('app.media.ic_new_chat')).width(20).height(20)
            .fillColor(this.colors().labelPrimary)
        }
        .width(44).height(44).padding(0).backgroundColor(Color.Transparent)
        .onClick(() => {
          ChatStore.get().newChat();
        })
      } else {
        Blank()
      }
    }
    .width('100%')
    .height(Dimensions.MOBILE_HEADER_HEIGHT)
    .padding({ left: 6, right: 6, top: 8 })
  }

  @Builder
  welcome() {
    Column() {
      Blank()
      Text(I18n.t('welcomeMessageChat250808'))
        .fontSize(20)
        .fontWeight(FontWeight.Medium)
        .textAlign(TextAlign.Center)
        .fontColor(this.colors().labelPrimary)
        .width('100%')
        .padding({ left: 24, right: 24 })
      Blank()
      Column() {
        Composer({ sessionId: ChatStore.get().activeId })
          .width('100%')
        Text(I18n.t('contentCaveat'))
          .fontSize(11)
          .lineHeight(16)
          .fontColor(this.colors().labelTertiary)
          .textAlign(TextAlign.Center)
          .width('100%')
          .margin({ top: 6, bottom: 8 })
      }
      .width('100%')
      .padding({ left: 16, right: 16 })
    }
    .width('100%')
    .layoutWeight(1)
  }

  @Builder
  conversation() {
    Column() {
      List({ scroller: this.scroller, space: 0 }) {
        ForEach(this.messages(), (message: ChatMessage, index: number) => {
          ListItem() {
            MessageItem({
              message: message,
              sessionId: ChatStore.get().activeId,
              isLast: index === this.messages().length - 1,
              onOpenSources: (sources: SourceItem[]) => {
                this.openSearch(sources);
              }
            })
          }
          .padding({ left: 20, right: 20 })
        }, (message: ChatMessage) => message.id + '_' + message.status + '_' + message.blocks.length)
      }
      .width('100%')
      .layoutWeight(1)
      .scrollBar(BarState.Off)
      .edgeEffect(EdgeEffect.Spring)
      Row() {
        Column() {
          Composer({ sessionId: ChatStore.get().activeId })
            .width('100%')
          Text(I18n.t('contentCaveat'))
            .fontSize(11)
            .lineHeight(16)
            .fontColor(this.colors().labelTertiary)
            .textAlign(TextAlign.Center)
            .width('100%')
            .margin({ top: 6, bottom: 8 })
        }
        .width('100%')
        .constraintSize({ maxWidth: 776 })
      }
      .width('100%')
      .justifyContent(FlexAlign.Center)
      .padding({ left: 16, right: 16, top: 8, bottom: this.bottomSafeHeight })
      .backgroundColor(this.colors().bgBase)
    }
    .width('100%')
    .layoutWeight(1)
  }

  build() {
    Stack({ alignContent: Alignment.Center }) {
      Column() {
        this.topBar()
        if (this.showConversation) {
          this.conversation()
        } else {
          this.welcome()
        }
      }
      .width('100%')
      .height('100%')
      .backgroundColor(this.colors().bgBase)
      .padding({ top: this.statusBarHeight })

      if (this.sidebarOpen) {
        Row() {
          Sidebar({
            onClose: () => {
              this.sidebarOpen = false;
            },
            onOpenSettings: () => {
              this.settingsSection = 'general';
              this.settingsOpen = true;
            }
          })
          Column()
            .layoutWeight(1)
            .height('100%')
            .backgroundColor(this.colors().scrim)
            .onClick(() => {
              this.sidebarOpen = false;
            })
        }
        .width('100%')
        .height('100%')
      }

      if (this.searchOpen) {
        SearchPanel({
          sources: this.searchSources,
          onClose: () => {
            this.searchOpen = false;
          }
        })
          .width('100%')
          .height('100%')
      }

      if (this.settingsOpen) {
        SettingsSheet({
          initialSection: this.settingsSection,
          onClose: () => {
            this.settingsOpen = false;
          }
        })
          .width('100%')
          .height('100%')
      }
    }
    .width('100%')
    .height('100%')
    .backgroundColor(this.colors().bgBase)
    .onAreaChange((oldValue: Area, newValue: Area) => {
      this.screenWidth = Number(newValue.width);
    })
  }
}
