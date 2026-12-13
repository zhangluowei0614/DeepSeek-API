import audio from "@ohos:multimedia.audio";
import abilityAccessCtrl from "@ohos:abilityAccessCtrl";
import type common from "@ohos:app.ability.common";
import type { Permissions } from "@ohos:abilityAccessCtrl";
import fs from "@ohos:file.fs";
import { AppRuntime } from "@normalized:N&&&entry/src/main/ets/core/AppRuntime&";
import { SettingsStore } from "@normalized:N&&&entry/src/main/ets/core/SettingsStore&";
import { DeepSeekApi } from "@normalized:N&&&entry/src/main/ets/service/DeepSeekApi&";
import { ChatRepository } from "@normalized:N&&&entry/src/main/ets/service/ChatRepository&";
import { I18n } from "@normalized:N&&&entry/src/main/ets/core/I18n&";
import { Actions } from "@normalized:N&&&entry/src/main/ets/core/Actions&";
const SAMPLE_RATE: number = 16000;
const CHANNELS: number = 1;
const BYTES_PER_SAMPLE: number = 2;
export class SpeechService {
    private static capturer: audio.AudioCapturer | null = null;
    private static renderer: audio.AudioRenderer | null = null;
    private static chunks: ArrayBuffer[] = [];
    private static recordTimer: number = -1;
    private static startedAt: number = 0;
    private static recording: boolean = false;
    private static transcribing: boolean = false;
    private static playing: boolean = false;
    private static pcmBuffer: ArrayBuffer = new ArrayBuffer(0);
    private static pcmOffset: number = 0;
    private static playingMessageId: string = '';
    static isRecording(): boolean {
        return SpeechService.recording;
    }
    static isTranscribing(): boolean {
        return SpeechService.transcribing;
    }
    static isPlaying(messageId: string): boolean {
        return SpeechService.playing && SpeechService.playingMessageId === messageId;
    }
    private static setRecordingState(recording: boolean, transcribing: boolean, seconds: number): void {
        AppStorage.setOrCreate<boolean>('isRecording', recording);
        AppStorage.setOrCreate<boolean>('isTranscribing', transcribing);
        AppStorage.setOrCreate<number>('recordingSeconds', seconds);
    }
    private static async ensureMicrophonePermission(): Promise<boolean> {
        try {
            const context = AppRuntime.ctx() as common.UIAbilityContext;
            const atManager = abilityAccessCtrl.createAtManager();
            const permissions: Array<Permissions> = ['ohos.permission.MICROPHONE'];
            const result = await atManager.requestPermissionsFromUser(context, permissions);
            return result.authResults.length > 0 && result.authResults[0] === 0;
        }
        catch (e) {
            return false;
        }
    }
    static async toggleRecording(): Promise<void> {
        if (SpeechService.transcribing) {
            return;
        }
        if (SpeechService.recording) {
            await SpeechService.stopAndTranscribe();
            return;
        }
        const granted = await SpeechService.ensureMicrophonePermission();
        if (!granted) {
            Actions.toast(I18n.t('voiceInputPermissionDenied'));
            return;
        }
        try {
            const options: audio.AudioCapturerOptions = {
                streamInfo: {
                    samplingRate: audio.AudioSamplingRate.SAMPLE_RATE_16000,
                    channels: audio.AudioChannel.CHANNEL_1,
                    sampleFormat: audio.AudioSampleFormat.SAMPLE_FORMAT_S16LE,
                    encodingType: audio.AudioEncodingType.ENCODING_TYPE_RAW
                },
                capturerInfo: {
                    source: audio.SourceType.SOURCE_TYPE_VOICE_RECOGNITION,
                    capturerFlags: 0
                }
            };
            const capturer = await audio.createAudioCapturer(options);
            SpeechService.capturer = capturer;
            SpeechService.chunks = [];
            capturer.on('readData', (buffer: ArrayBuffer) => {
                SpeechService.chunks.push(buffer.slice(0));
            });
            await capturer.start();
            SpeechService.recording = true;
            SpeechService.startedAt = Date.now();
            SpeechService.setRecordingState(true, false, 0);
            SpeechService.recordTimer = setInterval(() => {
                const seconds = Math.floor((Date.now() - SpeechService.startedAt) / 1000);
                SpeechService.setRecordingState(true, false, seconds);
                if (seconds >= 120) {
                    void SpeechService.stopAndTranscribe();
                }
            }, 500);
        }
        catch (e) {
            Actions.toast(I18n.t('voiceInputFailed'));
            await SpeechService.cleanupCapturer();
        }
    }
    static async cancelRecording(): Promise<void> {
        if (!SpeechService.recording) {
            return;
        }
        if (SpeechService.recordTimer >= 0) {
            clearInterval(SpeechService.recordTimer);
            SpeechService.recordTimer = -1;
        }
        await SpeechService.cleanupCapturer();
        SpeechService.recording = false;
        SpeechService.chunks = [];
        SpeechService.setRecordingState(false, false, 0);
    }
    private static async cleanupCapturer(): Promise<void> {
        if (SpeechService.capturer !== null) {
            try {
                await SpeechService.capturer.stop();
            }
            catch (e) {
                // already stopped
            }
            try {
                SpeechService.capturer.release();
            }
            catch (e) {
                // already released
            }
            SpeechService.capturer = null;
        }
    }
    private static wavFromChunks(): ArrayBuffer {
        let total = 0;
        for (let i = 0; i < SpeechService.chunks.length; i++) {
            total += SpeechService.chunks[i].byteLength;
        }
        const buffer = new ArrayBuffer(44 + total);
        const view = new DataView(buffer);
        const writeString = (offset: number, value: string): void => {
            for (let i = 0; i < value.length; i++) {
                view.setUint8(offset + i, value.charCodeAt(i));
            }
        };
        writeString(0, 'RIFF');
        view.setUint32(4, 36 + total, true);
        writeString(8, 'WAVE');
        writeString(12, 'fmt ');
        view.setUint32(16, 16, true);
        view.setUint16(20, 1, true);
        view.setUint16(22, CHANNELS, true);
        view.setUint32(24, SAMPLE_RATE, true);
        view.setUint32(28, SAMPLE_RATE * CHANNELS * BYTES_PER_SAMPLE, true);
        view.setUint16(32, CHANNELS * BYTES_PER_SAMPLE, true);
        view.setUint16(34, 16, true);
        writeString(36, 'data');
        view.setUint32(40, total, true);
        const bytes = new Uint8Array(buffer);
        let offset = 44;
        for (let i = 0; i < SpeechService.chunks.length; i++) {
            bytes.set(new Uint8Array(SpeechService.chunks[i]), offset);
            offset += SpeechService.chunks[i].byteLength;
        }
        return buffer;
    }
    static async stopAndTranscribe(): Promise<void> {
        if (!SpeechService.recording) {
            return;
        }
        if (SpeechService.recordTimer >= 0) {
            clearInterval(SpeechService.recordTimer);
            SpeechService.recordTimer = -1;
        }
        SpeechService.recording = false;
        SpeechService.transcribing = true;
        SpeechService.setRecordingState(false, true, 0);
        await SpeechService.cleanupCapturer();
        const wav = SpeechService.wavFromChunks();
        SpeechService.chunks = [];
        try {
            const apiKey = SettingsStore.get().apiKey;
            if (apiKey.length === 0) {
                Actions.toast(I18n.t('apiKeyRequired'));
                return;
            }
            const path = `${ChatRepository.get().basePath()}/voice_${Date.now()}.wav`;
            const file = fs.openSync(path, fs.OpenMode.CREATE | fs.OpenMode.WRITE_ONLY | fs.OpenMode.TRUNC);
            fs.writeSync(file.fd, wav);
            fs.closeSync(file.fd);
            const text = await DeepSeekApi.transcribe(apiKey, path);
            try {
                fs.unlinkSync(path);
            }
            catch (e) {
                // ignore cleanup failure
            }
            if (text.trim().length === 0) {
                Actions.toast(I18n.t('voiceInputEmpty'));
            }
            else {
                AppStorage.setOrCreate<string>('asrTranscript', text);
                AppStorage.setOrCreate<number>('asrVersion', Date.now());
            }
        }
        catch (e) {
            Actions.toast(I18n.t('voiceInputFailed'));
        }
        finally {
            SpeechService.transcribing = false;
            SpeechService.setRecordingState(false, false, 0);
        }
    }
    static async readAloud(messageId: string, text: string): Promise<void> {
        if (text.trim().length === 0) {
            return;
        }
        if (SpeechService.playing && SpeechService.playingMessageId === messageId) {
            await SpeechService.stopPlayback();
            return;
        }
        await SpeechService.stopPlayback();
        const apiKey = SettingsStore.get().apiKey;
        if (apiKey.length === 0) {
            Actions.toast(I18n.t('apiKeyRequired'));
            return;
        }
        try {
            const pcm = await DeepSeekApi.synthesize(apiKey, text, SettingsStore.get().ttsVoice);
            const options: audio.AudioRendererOptions = {
                streamInfo: {
                    samplingRate: audio.AudioSamplingRate.SAMPLE_RATE_24000,
                    channels: audio.AudioChannel.CHANNEL_1,
                    sampleFormat: audio.AudioSampleFormat.SAMPLE_FORMAT_S16LE,
                    encodingType: audio.AudioEncodingType.ENCODING_TYPE_RAW
                },
                rendererInfo: {
                    usage: audio.StreamUsage.STREAM_USAGE_VOICE_ASSISTANT,
                    rendererFlags: 0
                }
            };
            const renderer = await audio.createAudioRenderer(options);
            SpeechService.renderer = renderer;
            SpeechService.pcmBuffer = pcm;
            SpeechService.pcmOffset = 0;
            SpeechService.playing = true;
            SpeechService.playingMessageId = messageId;
            AppStorage.setOrCreate<string>('ttsMessageId', messageId);
            renderer.on('writeData', (data: ArrayBuffer) => {
                const target = new Uint8Array(data);
                const source = new Uint8Array(SpeechService.pcmBuffer);
                let written = 0;
                while (written < target.length && SpeechService.pcmOffset < source.length) {
                    target[written] = source[SpeechService.pcmOffset];
                    written++;
                    SpeechService.pcmOffset++;
                }
                if (SpeechService.pcmOffset >= source.length) {
                    setTimeout(() => {
                        void SpeechService.finishPlayback();
                    }, 0);
                }
            });
            await renderer.start();
        }
        catch (e) {
            await SpeechService.stopPlayback();
            Actions.toast(I18n.t('ttsFailed'));
        }
    }
    private static async finishPlayback(): Promise<void> {
        if (!SpeechService.playing) {
            return;
        }
        SpeechService.playing = false;
        SpeechService.playingMessageId = '';
        AppStorage.setOrCreate<string>('ttsMessageId', '');
        if (SpeechService.renderer !== null) {
            try {
                await SpeechService.renderer.stop();
            }
            catch (e) {
                // already stopped
            }
            try {
                SpeechService.renderer.release();
            }
            catch (e) {
                // already released
            }
            SpeechService.renderer = null;
        }
    }
    static async stopPlayback(): Promise<void> {
        await SpeechService.finishPlayback();
    }
}
