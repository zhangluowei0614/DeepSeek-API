import UIAbility from "@ohos:app.ability.UIAbility";
import ConfigurationConstant from "@ohos:app.ability.ConfigurationConstant";
import type { Configuration } from "@ohos:app.ability.Configuration";
import type { BusinessError } from "@ohos:base";
import hilog from "@ohos:hilog";
import window from "@ohos:window";
const DOMAIN: number = 0x0000;
const TAG: string = 'DeepSeekHarmony';
export default class EntryAbility extends UIAbility {
    private syncColorMode(): void {
        try {
            const mode = this.context.config.colorMode;
            const dark = mode === ConfigurationConstant.ColorMode.COLOR_MODE_DARK;
            AppStorage.setOrCreate<boolean>('systemDark', dark);
        }
        catch (e) {
            AppStorage.setOrCreate<boolean>('systemDark', false);
        }
    }
    onConfigurationUpdate(newConfig: Configuration): void {
        try {
            const dark = newConfig.colorMode === ConfigurationConstant.ColorMode.COLOR_MODE_DARK;
            AppStorage.setOrCreate<boolean>('systemDark', dark);
            AppStorage.setOrCreate<number>('systemColorModeVersion', Date.now());
        }
        catch (e) {
            // keep previous mode
        }
    }
    onWindowStageCreate(windowStage: window.WindowStage): void {
        this.syncColorMode();
        try {
            const mainWindow: window.Window = windowStage.getMainWindowSync();
            const avoidArea: window.AvoidArea = mainWindow.getWindowAvoidArea(window.AvoidAreaType.TYPE_SYSTEM);
            const statusBarHeightVp: number = px2vp(avoidArea.topRect.height);
            const bottomHeightVp: number = px2vp(avoidArea.bottomRect.height);
            AppStorage.setOrCreate<number>('statusBarHeightVp', statusBarHeightVp > 0 ? statusBarHeightVp : 0);
            AppStorage.setOrCreate<number>('bottomSafeHeightVp', bottomHeightVp > 0 ? bottomHeightVp : 0);
            mainWindow.setWindowLayoutFullScreen(true).then(() => {
                try {
                    const updated: window.AvoidArea = mainWindow.getWindowAvoidArea(window.AvoidAreaType.TYPE_SYSTEM);
                    const top: number = px2vp(updated.topRect.height);
                    const bottom: number = px2vp(updated.bottomRect.height);
                    if (top > 0 && top < 200) {
                        AppStorage.setOrCreate<number>('statusBarHeightVp', top);
                    }
                    if (bottom >= 0 && bottom < 200) {
                        AppStorage.setOrCreate<number>('bottomSafeHeightVp', bottom);
                    }
                }
                catch (error) {
                    hilog.debug(DOMAIN, TAG, '%{public}s', 'Unable to refresh avoid area.');
                }
            }).catch((error: BusinessError) => {
                hilog.warn(DOMAIN, TAG, 'Fullscreen failed: %{public}s', JSON.stringify(error));
            });
            mainWindow.setWindowSystemBarProperties({
                statusBarColor: '#00000000',
                statusBarContentColor: '#000000',
                navigationBarColor: '#00000000',
                navigationBarContentColor: '#000000'
            }).catch((error: BusinessError) => {
                hilog.warn(DOMAIN, TAG, 'System bar failed: %{public}s', JSON.stringify(error));
            });
        }
        catch (error) {
            const err = error as BusinessError;
            hilog.warn(DOMAIN, TAG, 'Window setup failed: %{public}d %{public}s', err.code, err.message);
        }
        windowStage.loadContent('pages/Index', (err) => {
            if (err && err.code) {
                hilog.error(DOMAIN, TAG, 'loadContent failed: %{public}s', JSON.stringify(err));
                return;
            }
            hilog.info(DOMAIN, TAG, '%{public}s', 'Index loaded');
        });
    }
}
