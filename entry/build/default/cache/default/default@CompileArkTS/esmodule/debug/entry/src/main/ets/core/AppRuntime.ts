import type common from "@ohos:app.ability.common";
import { SettingsStore } from "@normalized:N&&&entry/src/main/ets/core/SettingsStore&";
import { ChatStore } from "@normalized:N&&&entry/src/main/ets/service/ChatStore&";
import { ChatRepository } from "@normalized:N&&&entry/src/main/ets/service/ChatRepository&";
export class AppRuntime {
    private static context: common.UIAbilityContext | null = null;
    private static initialized: boolean = false;
    static async initialize(context: common.UIAbilityContext): Promise<void> {
        AppRuntime.context = context;
        if (AppRuntime.initialized) {
            return;
        }
        AppRuntime.initialized = true;
        ChatRepository.get().initialize(context);
        await SettingsStore.get().initialize(context);
        ChatStore.get().initialize();
    }
    static ctx(): common.UIAbilityContext {
        return AppRuntime.context as common.UIAbilityContext;
    }
    static isReady(): boolean {
        return AppRuntime.initialized;
    }
}
