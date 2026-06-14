/**
 * SignCommute — Speech Synthesis
 *
 * Wraps the Web Speech API for text-to-speech output.
 * Supports English, Hindi, and Bengali.
 */

import type { SupportedLanguage } from "@/types";

const LANG_CODES: Record<SupportedLanguage, string> = {
  en: "en-IN",
  hi: "hi-IN",
  bn: "bn-IN",
};

interface SpeakOptions {
  language: SupportedLanguage;
  rate?: number;
  pitch?: number;
  volume?: number;
}

class SpeechSynthesizer {
  private synth: SpeechSynthesis | null = null;
  private voices: SpeechSynthesisVoice[] = [];
  private voicesLoaded = false;

  constructor() {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      this.synth = window.speechSynthesis;
      this.loadVoices();
    }
  }

  private loadVoices() {
    const load = () => {
      this.voices = this.synth!.getVoices();
      this.voicesLoaded = true;
    };

    if (this.synth!.getVoices().length > 0) {
      load();
    } else {
      this.synth!.addEventListener("voiceschanged", load, { once: true });
    }
  }

  private getBestVoice(language: SupportedLanguage): SpeechSynthesisVoice | null {
    const langCode = LANG_CODES[language];

    // Prefer exact match
    let voice = this.voices.find((v) => v.lang === langCode);
    if (voice) return voice;

    // Try language prefix match
    const prefix = langCode.split("-")[0];
    voice = this.voices.find((v) => v.lang.startsWith(prefix));
    if (voice) return voice;

    // Fall back to any English voice
    return this.voices.find((v) => v.lang.startsWith("en")) ?? null;
  }

  isSupported(): boolean {
    return this.synth !== null;
  }

  speak(text: string, options: SpeakOptions): void {
    if (!this.synth || !text.trim()) return;

    // Cancel any ongoing speech
    this.synth.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    const voice = this.getBestVoice(options.language);

    if (voice) utterance.voice = voice;
    utterance.lang = LANG_CODES[options.language];
    utterance.rate = options.rate ?? 1.0;
    utterance.pitch = options.pitch ?? 1.0;
    utterance.volume = options.volume ?? 1.0;

    this.synth.speak(utterance);
  }

  stop(): void {
    this.synth?.cancel();
  }

  isSpeaking(): boolean {
    return this.synth?.speaking ?? false;
  }

  getAvailableLanguages(): SupportedLanguage[] {
    const available: SupportedLanguage[] = ["en"]; // Always available as fallback
    const langCodes = this.voices.map((v) => v.lang);

    if (langCodes.some((c) => c.startsWith("hi"))) available.push("hi");
    if (langCodes.some((c) => c.startsWith("bn"))) available.push("bn");

    return available;
  }
}

// Singleton
let synthInstance: SpeechSynthesizer | null = null;

export function getSpeechSynthesizer(): SpeechSynthesizer {
  if (!synthInstance) {
    synthInstance = new SpeechSynthesizer();
  }
  return synthInstance;
}
