import pasteboard from "@ohos:pasteboard";
import type Want from "@ohos:app.ability.Want";
import { AppRuntime } from "@normalized:N&&&entry/src/main/ets/core/AppRuntime&";
export class Actions {
    static async copyText(text: string): Promise<boolean> {
        try {
            const data = pasteboard.createData(pasteboard.MIMETYPE_TEXT_PLAIN, text);
            await pasteboard.getSystemPasteboard().setData(data);
            return true;
        }
        catch (e) {
            return false;
        }
    }
    static openUrl(url: string): void {
        if (url.length === 0) {
            return;
        }
        try {
            const want: Want = {
                action: 'ohos.want.action.viewData',
                entities: ['entity.system.browsable'],
                uri: url
            };
            AppRuntime.ctx().startAbility(want).catch(() => {
                // No browser available.
            });
        }
        catch (e) {
            // Ignore invalid URLs.
        }
    }
    static toast(message: string): void {
        AppStorage.setOrCreate<string>('toastMessage', message);
        AppStorage.setOrCreate<number>('toastId', Date.now());
    }
}
