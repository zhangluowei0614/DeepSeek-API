import { AppTheme, ThemeColors } from '../core/Theme';
import { I18n } from '../core/I18n';
import { Actions } from '../core/Actions';
import { SourceItem } from '../model/Models';

@Component
export struct SearchPanel {
  @Prop sources: SourceItem[] = [];
  @StorageProp('themeVersion') themeVersion: number = 0;
  @StorageProp('statusBarHeightVp') statusBarHeight: number = 0;
  @StorageProp('bottomSafeHeightVp') bottomSafeHeight: number = 0;
  onClose: () => void = () => {};

  colors(): ThemeColors {
    return AppTheme.c();
  }

  build() {
    Column() {
      Row() {
        Text(I18n.t('searchResult'))
          .fontSize(14)
          .fontWeight(FontWeight.Medium)
          .fontColor(this.colors().labelPrimary)
          .layoutWeight(1)
        Button() {
          Image($r('app.media.ic_close')).width(20).height(20)
            .fillColor(this.colors().labelPrimary)
        }
        .width(36).height(36).padding(0).backgroundColor(Color.Transparent)
        .onClick(() => {
          this.onClose();
        })
      }
      .width('100%')
      .height(60)
      .padding({ left: 20, right: 10, top: 12 })
      .border({ width: { bottom: 1 }, color: this.colors().borderL2 })

      List() {
        ForEach(this.sources, (source: SourceItem) => {
          ListItem() {
            Column() {
              Row() {
                Text(source.siteName.length > 0 ? source.siteName : this.hostOf(source.url))
                  .fontSize(12)
                  .fontColor(this.colors().labelTertiary)
                  .maxLines(1)
                  .textOverflow({ overflow: TextOverflow.Ellipsis })
                  .layoutWeight(1)
                if (source.pageAge.length > 0) {
                  Text(source.pageAge.substring(0, 10))
                    .fontSize(11)
                    .fontColor(this.colors().labelCaption)
                }
              }
              .width('100%')
              Text(source.title)
                .fontSize(15)
                .fontWeight(FontWeight.Medium)
                .lineHeight(22)
                .fontColor(this.colors().labelPrimary)
                .width('100%')
                .margin({ top: 4 })
                .maxLines(2)
                .textOverflow({ overflow: TextOverflow.Ellipsis })
              if (source.snippet.length > 0) {
                Text(source.snippet)
                  .fontSize(13)
                  .lineHeight(20)
                  .fontColor(this.colors().labelSecondary)
                  .width('100%')
                  .margin({ top: 6 })
                  .maxLines(3)
                  .textOverflow({ overflow: TextOverflow.Ellipsis })
              }
            }
            .width('100%')
            .alignItems(HorizontalAlign.Start)
            .padding(12)
            .borderRadius(12)
          }
          .padding({ left: 8, right: 8, top: 4, bottom: 2 })
          .onClick(() => {
            Actions.openUrl(source.url);
          })
        }, (source: SourceItem) => `${source.index}_${source.url}`)
      }
      .width('100%')
      .layoutWeight(1)
      .scrollBar(BarState.Auto)
    }
    .width('100%')
    .height('100%')
    .backgroundColor(this.colors().bgBase)
    .padding({ top: this.statusBarHeight, bottom: this.bottomSafeHeight })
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
}
