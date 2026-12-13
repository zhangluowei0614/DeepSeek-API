import preferences from "@ohos:data.preferences";
import type common from "@ohos:app.ability.common";
import { I18n } from "@normalized:N&&&entry/src/main/ets/core/I18n&";
import { AppTheme } from "@normalized:N&&&entry/src/main/ets/core/Theme&";
import type { ThemeColors } from "@normalized:N&&&entry/src/main/ets/core/Theme&";
import { LocaleValue, ThemeValue } from "@normalized:N&&&entry/src/main/ets/model/Models&";
import type { UserLocation } from "@normalized:N&&&entry/src/main/ets/model/Models&";
const PREF_NAME: string = 'deepseek_settings';
const KEY_API = 'chat-demo:api-key';
const KEY_LOCALE = 'chat-demo:locale';
const KEY_THEME = 'chat-demo:theme-preference';
const KEY_LOCATION = 'chat-demo:location';
const KEY_TTS = 'chat-demo:tts-voice';
const KEY_THINKING = 'chat-demo:thinking';
const KEY_SEARCH = 'chat-demo:search';
const KEY_SIDER = 'chat-demo:sider-collapsed';
export class SettingsStore {
    private static instance: SettingsStore | null = null;
    private prefs: preferences.Preferences | null = null;
    private version: number = 0;
    apiKey: string = '';
    locale: string = LocaleValue.ZH;
    themePreference: string = ThemeValue.SYSTEM;
    location: UserLocation | null = null;
    ttsVoice: string = 'stella';
    thinking: boolean = false;
    search: boolean = false;
    siderCollapsed: boolean = false;
    loaded: boolean = false;
    static get(): SettingsStore {
        if (SettingsStore.instance === null) {
            SettingsStore.instance = new SettingsStore();
        }
        return SettingsStore.instance;
    }
    async initialize(context: common.UIAbilityContext): Promise<void> {
        if (this.loaded) {
            return;
        }
        try {
            this.prefs = await preferences.getPreferences(context, PREF_NAME);
            const api = await this.prefs.get(KEY_API, '') as string;
            const locale = await this.prefs.get(KEY_LOCALE, '') as string;
            const theme = await this.prefs.get(KEY_THEME, '') as string;
            const loc = await this.prefs.get(KEY_LOCATION, '') as string;
            const tts = await this.prefs.get(KEY_TTS, '') as string;
            const thinking = await this.prefs.get(KEY_THINKING, 'false') as string;
            const search = await this.prefs.get(KEY_SEARCH, 'false') as string;
            const sider = await this.prefs.get(KEY_SIDER, 'false') as string;
            this.apiKey = api;
            this.locale = locale === LocaleValue.EN || locale === LocaleValue.ZH ? locale : LocaleValue.ZH;
            this.themePreference = theme === ThemeValue.LIGHT || theme === ThemeValue.DARK ? theme
                : ThemeValue.SYSTEM;
            this.location = this.parseLocation(loc);
            this.ttsVoice = tts === 'tide' ? 'tide' : 'stella';
            this.thinking = thinking === 'true';
            this.search = search === 'true';
            this.siderCollapsed = sider === 'true';
        }
        catch (e) {
            // Preferences unavailable: keep in-memory defaults.
        }
        this.loaded = true;
        I18n.setLocale(this.locale);
        this.applyTheme();
    }
    private parseLocation(raw: string): UserLocation | null {
        if (raw.length === 0) {
            return null;
        }
        try {
            const parsed = JSON.parse(raw) as UserLocation;
            if (parsed === null || parsed.region === undefined || parsed.region.length === 0) {
                return null;
            }
            return parsed;
        }
        catch (e) {
            return null;
        }
    }
    private async put(key: string, value: string): Promise<void> {
        if (this.prefs === null) {
            return;
        }
        try {
            await this.prefs.put(key, value);
            await this.prefs.flush();
        }
        catch (e) {
            // Keep memory value even if persistence is unavailable.
        }
    }
    applyTheme(): void {
        const systemDark: boolean = AppStorage.get<boolean>('systemDark') ?? false;
        const dark: boolean = this.themePreference === ThemeValue.DARK ||
            (this.themePreference === ThemeValue.SYSTEM && systemDark);
        AppTheme.setDark(dark);
        AppStorage.setOrCreate<boolean>('isDark', dark);
        AppStorage.setOrCreate<string>('themeBackground', AppTheme.c().bgBase);
        this.bump();
    }
    bump(): void {
        this.version++;
        AppStorage.setOrCreate<number>('themeVersion', this.version);
    }
    async setApiKey(key: string): Promise<void> {
        this.apiKey = key.trim();
        await this.put(KEY_API, this.apiKey);
    }
    async setLocale(locale: string): Promise<void> {
        this.locale = locale;
        I18n.setLocale(locale);
        await this.put(KEY_LOCALE, locale);
        this.bump();
        AppStorage.setOrCreate<number>('localeVersion', Date.now());
    }
    async setThemePreference(pref: string): Promise<void> {
        this.themePreference = pref;
        this.applyTheme();
        await this.put(KEY_THEME, pref);
    }
    async setLocation(location: UserLocation | null): Promise<void> {
        this.location = location;
        await this.put(KEY_LOCATION, location === null ? '' : JSON.stringify(location));
        this.bump();
    }
    async setTtsVoice(voice: string): Promise<void> {
        this.ttsVoice = voice;
        await this.put(KEY_TTS, voice);
        this.bump();
    }
    async setThinking(value: boolean): Promise<void> {
        this.thinking = value;
        await this.put(KEY_THINKING, value ? 'true' : 'false');
        this.bump();
    }
    async setSearch(value: boolean): Promise<void> {
        this.search = value;
        await this.put(KEY_SEARCH, value ? 'true' : 'false');
        this.bump();
    }
    async setSiderCollapsed(value: boolean): Promise<void> {
        this.siderCollapsed = value;
        await this.put(KEY_SIDER, value ? 'true' : 'false');
        this.bump();
    }
    colors(): ThemeColors {
        return AppTheme.c();
    }
    systemDarkChanged(): void {
        this.applyTheme();
    }
}
