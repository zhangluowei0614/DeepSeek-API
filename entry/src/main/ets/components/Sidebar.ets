import { AppTheme, ThemeColors, Dimensions } from '../core/Theme';
import { I18n } from '../core/I18n';
import { ChatStore, SessionGroup } from '../service/ChatStore';
import { Session } from '../model/Models';

@Component
export struct Sidebar {
  @StorageLink('chatVersion') chatVersion: number = 0;
  @StorageProp('themeVersion') themeVersion: number = 0;
  @StorageProp('statusBarHeightVp') statusBarHeight: number = 0;
  @State menuSessionId: string = '';
  @State renamingId: string = '';
  @State renameText: string = '';
  @State deleteId: string = '';
  onClose: () => void = () => {};
  onOpenSettings: () => void = () => {};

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

  @Builder
  sessionRow(session: Session) {
    if (this.renamingId === session.id) {
      TextInput({ text: this.renameText })
        .fontSize(16)
        .fontColor(this.colors().labelPrimary)
        .height(44)
        .width('100%')
        .padding({ left: 12, right: 12 })
        .borderRadius(16)
        .borderWidth(1)
        .borderColor(this.colors().brand)
        .backgroundColor(this.colors().inputMajor)
        .margin({ top: 2, bottom: 2 })
        .onChange((value: string) => {
          this.renameText = value;
        })
        .onSubmit(() => {
          this.finishRename();
        })
        .onBlur(() => {
          this.finishRename();
        })
    } else {
      Row() {
        Text(session.title.length > 0 ? session.title : I18n.t('untitledChat'))
          .fontSize(16)
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis })
          .fontColor(session.id === ChatStore.get().activeId ? this.colors().brandInvert :
            this.colors().labelPrimary)
          .layoutWeight(1)
        Button() {
          Image($r('app.media.ic_more')).width(18).height(18)
            .fillColor(session.id === ChatStore.get().activeId ? this.colors().brandInvert :
              this.colors().labelSecondary)
        }
        .width(32).height(32).padding(0).backgroundColor(Color.Transparent)
        .onClick(() => {
          this.menuSessionId = this.menuSessionId === session.id ? '' : session.id;
        })
      }
      .width('100%')
      .height(44)
      .padding({ left: 12, right: 6 })
      .borderRadius(16)
      .backgroundColor(session.id === ChatStore.get().activeId ?
        this.colors().sidebarItemActive : Color.Transparent)
      .onClick(() => {
        ChatStore.get().selectSession(session.id);
        this.menuSessionId = '';
        this.onClose();
      })
      if (this.menuSessionId === session.id) {
        Row({ space: 4 }) {
          Button(I18n.t('rename'))
            .fontSize(14)
            .height(34)
            .layoutWeight(1)
            .fontColor(this.colors().labelPrimary)
            .backgroundColor(this.colors().inputMajor)
            .borderWidth(1)
            .borderColor(this.colors().borderL2)
          Button(I18n.t('delete'))
            .fontSize(14)
            .height(34)
            .layoutWeight(1)
            .fontColor(this.colors().error)
            .backgroundColor(this.colors().errorHover)
            .onClick(() => {
              this.deleteId = session.id;
              this.menuSessionId = '';
            })
          Button(I18n.t('cancel'))
            .fontSize(14)
            .height(34)
            .layoutWeight(1)
            .fontColor(this.colors().labelSecondary)
            .backgroundColor(Color.Transparent)
        }
        .width('100%')
        .padding({ left: 8, right: 8, bottom: 6 })
      }
    }
  }

  build() {
    Stack({ alignContent: Alignment.Center }) {
      Column() {
        Row() {
          Text(I18n.t('appName'))
            .fontSize(20)
            .fontWeight(600)
            .fontColor(this.colors().brand)
            .layoutWeight(1)
            .maxLines(1)
            .textOverflow({ overflow: TextOverflow.Ellipsis })
          Button() {
            Image($r('app.media.ic_panel_left')).width(20).height(20)
              .fillColor(this.colors().labelPrimary)
          }
          .width(40).height(40).padding(0).backgroundColor(Color.Transparent)
          .onClick(() => {
            this.onClose();
          })
        }
        .width('100%')
        .padding({ left: 12, right: 8, top: 20, bottom: 10 })

        Button() {
          Row({ space: 6 }) {
            Image($r('app.media.ic_new_chat')).width(17).height(17)
              .fillColor(this.colors().labelPrimary)
            Text(I18n.t('newChat'))
              .fontSize(15)
              .fontWeight(FontWeight.Medium)
              .fontColor(this.colors().labelPrimary)
          }
        }
        .width('100%')
        .height(40)
        .borderRadius(100)
        .backgroundColor(this.colors().buttonElevated)
        .shadow({ radius: 4, color: 'rgba(106,111,117,0.10)', offsetY: 2 })
        .onClick(() => {
          ChatStore.get().newChat();
          this.onClose();
        })

        List() {
          ForEach(this.groups(), (group: SessionGroup) => {
            ListItemGroup({ header: this.groupHeader(group) }) {
              ForEach(group.sessions, (session: Session) => {
                ListItem() {
                  this.sessionRow(session)
                }
              }, (session: Session) => session.id + '_' + session.title)
            }
          }, (group: SessionGroup) => group.key)
        }
        .width('100%')
        .layoutWeight(1)
        .margin({ top: 12 })
        .scrollBar(BarState.Auto)

        Row() {
          Button() {
            Row({ space: 10 }) {
              Image($r('app.media.ic_settings')).width(20).height(20)
                .fillColor(this.colors().labelPrimary)
              Text(I18n.t('settings'))
                .fontSize(16)
                .fontColor(this.colors().labelPrimary)
            }
          }
          .height(44)
          .width('100%')
          .backgroundColor(Color.Transparent)
          .padding({ left: 10 })
          .onClick(() => {
            this.onClose();
            this.onOpenSettings();
          })
        }
        .width('100%')
        .padding({ top: 10, bottom: 16 })
      }
      .width(Dimensions.MOBILE_SIDEBAR_WIDTH)
      .height('100%')
      .padding({ left: 12, right: 12, top: this.statusBarHeight })
      .backgroundColor(this.colors().sidebarFill)
      .alignItems(HorizontalAlign.Start)
      .position({ x: 0, y: 0 })

      if (this.deleteId.length > 0) {
        Column() {
          Column() {
            Text(I18n.t('deleteSessionModalContentTitle'))
              .fontSize(17)
              .fontWeight(600)
              .fontColor(this.colors().labelPrimary)
            Text(I18n.t('deleteSessionWithFilesDescription'))
              .fontSize(14)
              .lineHeight(22)
              .fontColor(this.colors().labelSecondary)
              .margin({ top: 10 })
            Row({ space: 8 }) {
              Blank()
              Button(I18n.t('cancel'))
                .fontSize(14)
                .fontColor(this.colors().labelPrimary)
                .backgroundColor(Color.Transparent)
                .borderWidth(1)
                .borderColor(this.colors().borderL2)
                .height(36)
                .onClick(() => {
                  this.deleteId = '';
                })
              Button(I18n.t('delete'))
                .fontSize(14)
                .fontColor(Color.White)
                .backgroundColor(this.colors().error)
                .height(36)
                .onClick(() => {
                  ChatStore.get().deleteSession(this.deleteId);
                  this.deleteId = '';
                })
            }
            .width('100%')
            .margin({ top: 20 })
          }
          .width(280)
          .padding(20)
          .borderRadius(18)
          .backgroundColor(this.colors().bgBase)
        }
        .width('100%')
        .height('100%')
        .justifyContent(FlexAlign.Center)
        .backgroundColor(this.colors().scrim)
      }
    }
    .width('100%')
    .height('100%')
  }

  @Builder
  groupHeader(group: SessionGroup) {
    Text(group.label)
      .fontSize(13)
      .fontColor(this.colors().labelTertiary)
      .padding({ left: 10, right: 10, top: 12, bottom: 5 })
  }
}
