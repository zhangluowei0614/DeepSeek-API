import { common } from '@kit.AbilityKit';
import { SettingsStore } from './SettingsStore';
import { ChatStore } from '../service/ChatStore';
import { ChatRepository } from '../service/ChatRepository';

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
