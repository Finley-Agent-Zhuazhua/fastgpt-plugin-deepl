import { requestTranslation } from './client';
import type {
  DetectLanguageInput,
  DetectLanguageOutput,
  TranslateInput,
  TranslateOutput
} from './schemas';

export async function translateText(input: TranslateInput & { apiKey: string }): Promise<TranslateOutput> {
  const response = await requestTranslation(input);
  const translations = parseTranslations(response);
  return { success: true, translations };
}

export async function detectLanguage(input: DetectLanguageInput & { apiKey: string }): Promise<DetectLanguageOutput> {
  const response = await requestTranslation({
    text: input.text,
    targetLang: input.targetLang,
    apiKey: input.apiKey
  });
  const translations = parseTranslations(response);

  return {
    success: true,
    targetLang: input.targetLang.trim().toUpperCase(),
    detections: translations.map((translation, index) => ({
      index,
      detectedSourceLanguage: translation.detectedSourceLanguage,
      translatedPreview: translation.text
    }))
  };
}

function parseTranslations(response: unknown): Array<{ text: string; detectedSourceLanguage?: string }> {
  const row = asRecord(response);
  if (!Array.isArray(row.translations)) {
    throw new Error('DeepL response did not contain a translations array');
  }

  return row.translations.map((item, index) => {
    const translation = asRecord(item);
    if (typeof translation.text !== 'string') {
      throw new Error(`DeepL translation at index ${index} did not contain text`);
    }

    const detected = typeof translation.detected_source_language === 'string'
      ? translation.detected_source_language
      : undefined;
    return detected ? { text: translation.text, detectedSourceLanguage: detected } : { text: translation.text };
  });
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, unknown>
    : {};
}
