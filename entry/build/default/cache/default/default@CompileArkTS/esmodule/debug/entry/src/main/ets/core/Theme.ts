export class ThemeColors {
    bgBase: string = '#FFFFFF';
    bgLayer2: string = '#FFFFFF';
    bgLayer3: string = '#FFFFFF';
    borderL1: string = 'rgba(0,0,0,0.04)';
    borderL2: string = 'rgba(0,0,0,0.10)';
    borderL3: string = 'rgba(0,0,0,0.12)';
    labelPrimary: string = '#0F1115';
    labelSecondary: string = '#61666B';
    labelTertiary: string = '#81858C';
    labelCaption: string = '#ADB2B8';
    labelDimmed: string = '#E1E5EE';
    labelPrimaryInverted: string = '#FFFFFF';
    brand: string = '#3964FE';
    brandText: string = '#3964FE';
    brandInvert: string = '#3964FE';
    bubble: string = '#EDF3FE';
    inputMajor: string = '#FFFFFF';
    inputBorder: string = 'rgba(0,0,0,0.10)';
    sidebarFill: string = '#F9FAFB';
    sidebarBorder: string = 'rgba(0,0,0,0.04)';
    sidebarItemActive: string = '#E4EDFD';
    sidebarItemHover: string = '#F1F3F5';
    selector: string = '#F1F3F5';
    codeBlock: string = '#F9FAFB';
    codeBanner: string = '#F9FAFB';
    inlineCode: string = '#EBEEF2';
    markdownCitation: string = '#EBEEF2';
    markdownPlaceholder: string = '#F5F6F7';
    markdownTag: string = '#F1F3F5';
    buttonElevated: string = '#FFFFFF';
    buttonContrast: string = '#61666B';
    interactiveHover: string = 'rgba(38,49,72,0.06)';
    interactiveActive: string = 'rgba(38,49,72,0.10)';
    error: string = '#EC1313';
    errorSecondary: string = '#F25A5A';
    errorHover: string = 'rgba(236,19,19,0.05)';
    toastBg: string = '#353638';
    success: string = '#22C55E';
    warning: string = '#F5A623';
    toggleActiveFill: string = '#EDF3FE';
    toggleActiveBorder: string = '#B7C8FE';
    skeleton: string = 'rgba(0,0,0,0.04)';
    scrim: string = 'rgba(0,0,0,0.45)';
    white: string = '#FFFFFF';
    codeKeyword: string = '#C0392B';
    codeString: string = '#1A7F37';
    codeComment: string = '#8B949E';
    codeNumber: string = '#8250DF';
    codeFunction: string = '#0550AE';
    codeType: string = '#953800';
    glass: string = 'rgba(255,255,255,0.9)';
}
export class DarkThemeColors extends ThemeColors {
    constructor() {
        super();
        this.bgBase = '#151517';
        this.bgLayer2 = '#2C2C2E';
        this.bgLayer3 = '#353638';
        this.borderL1 = 'rgba(255,255,255,0.06)';
        this.borderL2 = 'rgba(255,255,255,0.12)';
        this.borderL3 = 'rgba(255,255,255,0.16)';
        this.labelPrimary = '#F9FAFB';
        this.labelSecondary = '#CFD3D6';
        this.labelTertiary = '#ADB2B8';
        this.labelCaption = '#81858C';
        this.labelDimmed = '#43454A';
        this.labelPrimaryInverted = '#353638';
        this.brand = '#5686FE';
        this.brandText = '#679EFE';
        this.brandInvert = '#FFFFFF';
        this.bubble = '#2C2C2E';
        this.inputMajor = '#2C2C2E';
        this.inputBorder = 'rgba(255,255,255,0.06)';
        this.sidebarFill = '#1B1B1C';
        this.sidebarBorder = 'rgba(255,255,255,0.06)';
        this.sidebarItemActive = '#353638';
        this.sidebarItemHover = '#2C2C2E';
        this.selector = '#43454A';
        this.codeBlock = '#1B1B1C';
        this.codeBanner = '#2C2C2E';
        this.inlineCode = '#2C2C2E';
        this.markdownCitation = '#2C2C2E';
        this.markdownPlaceholder = '#2C2C2E';
        this.markdownTag = '#2C2C2E';
        this.buttonElevated = '#43454A';
        this.buttonContrast = '#F9FAFB';
        this.interactiveHover = 'rgba(255,255,255,0.08)';
        this.interactiveActive = 'rgba(255,255,255,0.14)';
        this.error = '#F25A5A';
        this.errorSecondary = '#F25A5A';
        this.errorHover = 'rgba(242,90,90,0.15)';
        this.toastBg = '#43454A';
        this.toggleActiveFill = '#283142';
        this.toggleActiveBorder = '#4868B2';
        this.skeleton = 'rgba(255,255,255,0.08)';
        this.scrim = 'rgba(0,0,0,0.6)';
        this.glass = 'rgba(21,21,23,0.9)';
        this.codeKeyword = '#FF7B72';
        this.codeString = '#7EE787';
        this.codeComment = '#8B949E';
        this.codeNumber = '#D2A8FF';
        this.codeFunction = '#79C0FF';
        this.codeType = '#FFA657';
    }
}
export class AppTheme {
    static isDark: boolean = false;
    static light: ThemeColors = new ThemeColors();
    static dark: DarkThemeColors = new DarkThemeColors();
    static colors: ThemeColors = AppTheme.light;
    static setDark(dark: boolean): void {
        AppTheme.isDark = dark;
        AppTheme.colors = dark ? AppTheme.dark : AppTheme.light;
    }
    static c(): ThemeColors {
        return AppTheme.colors;
    }
}
export class Dimensions {
    static readonly SIDEBAR_WIDTH: number = 261;
    static readonly MOBILE_SIDEBAR_WIDTH: number = 300;
    static readonly HEADER_HEIGHT: number = 60;
    static readonly MOBILE_HEADER_HEIGHT: number = 60;
    static readonly COMPOSER_RADIUS: number = 24;
    static readonly COMPOSER_MAX_WIDTH: number = 776;
    static readonly MESSAGE_COLUMN_MAX: number = 840;
    static readonly MESSAGE_COLUMN_PADDING: number = 44;
    static readonly MOBILE_MESSAGE_PADDING: number = 20;
    static readonly USER_BUBBLE_RADIUS: number = 22;
    static readonly TOGGLE_HEIGHT: number = 34;
    static readonly TOGGLE_RADIUS: number = 18;
    static readonly SEND_BUTTON: number = 34;
    static readonly SETTINGS_SHEET_RADIUS: number = 24;
    static readonly CODE_RADIUS: number = 12;
    static readonly CARD_RADIUS: number = 16;
}
