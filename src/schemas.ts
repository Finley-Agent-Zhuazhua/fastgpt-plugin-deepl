import type { InputSchemaMetaType, OutputSchemaMetaType, SecretSchemaMetaType } from '@fastgpt-plugin/sdk-factory';
import z from 'zod';

const languageCode = (title: string, description: string) => z.string().trim().min(2).max(10).meta({
  title,
  description,
  toolDescription: description
} satisfies InputSchemaMetaType);

const textSegments = z.array(z.string().trim().min(1).max(30_000)).min(1).max(50).meta({
  title: 'Text segments',
  description: 'One to 50 non-empty text segments. Each segment can contain up to 30,000 characters.',
  toolDescription: 'Text segments to send to DeepL.'
} satisfies InputSchemaMetaType);

export const secretSchema = z.object({
  apiKey: z.string().trim().min(10).meta({
    title: 'DeepL API key',
    description: 'DeepL API key. Store it as a secret in FastGPT.',
    isSecret: true
  } satisfies SecretSchemaMetaType)
});

export const translateInputSchema = z.object({
  text: textSegments,
  targetLang: languageCode('Target language', 'DeepL target language code, for example ZH, EN-US, or DE.'),
  sourceLang: languageCode('Source language', 'Optional source language code. Omit it to let DeepL detect the source language.').optional(),
  formality: z.enum(['default', 'more', 'less', 'prefer_more', 'prefer_less']).optional().meta({
    title: 'Formality',
    description: 'Optional translation formality preference.',
    toolDescription: 'DeepL formality option.'
  } satisfies InputSchemaMetaType),
  preserveFormatting: z.boolean().optional().meta({
    title: 'Preserve formatting',
    description: 'Whether to preserve HTML and formatting markers where supported.',
    toolDescription: 'Preserve formatting in the translation.'
  } satisfies InputSchemaMetaType),
  splitSentences: z.enum(['0', '1', 'nonewlines']).optional().meta({
    title: 'Split sentences',
    description: 'DeepL sentence splitting mode.',
    toolDescription: 'DeepL sentence splitting mode.'
  } satisfies InputSchemaMetaType)
});

export const detectLanguageInputSchema = z.object({
  text: textSegments,
  targetLang: languageCode('Preview target language', 'Target language used for the required DeepL translation request. Defaults to EN.')
    .default('EN')
});

const success = z.literal(true).meta({ title: 'Success' } satisfies OutputSchemaMetaType);
const detectedSourceLanguage = z.string().optional().meta({
  title: 'Detected source language',
  description: 'DeepL detected source language code.',
  toolDescription: 'Detected source language code.'
} satisfies OutputSchemaMetaType);

const translation = z.object({
  text: z.string().meta({ title: 'Translated text' } satisfies OutputSchemaMetaType),
  detectedSourceLanguage
});

export const translateOutputSchema = z.object({
  success,
  translations: z.array(translation).meta({ title: 'Translations' } satisfies OutputSchemaMetaType)
});

const detection = z.object({
  index: z.number().int().nonnegative().meta({ title: 'Text index' } satisfies OutputSchemaMetaType),
  detectedSourceLanguage,
  translatedPreview: z.string().meta({ title: 'Translated preview' } satisfies OutputSchemaMetaType)
});

export const detectLanguageOutputSchema = z.object({
  success,
  targetLang: z.string().meta({ title: 'Preview target language' } satisfies OutputSchemaMetaType),
  detections: z.array(detection).meta({ title: 'Detections' } satisfies OutputSchemaMetaType)
});

export type DeepLSecrets = z.output<typeof secretSchema>;
export type TranslateInput = z.output<typeof translateInputSchema>;
export type DetectLanguageInput = z.output<typeof detectLanguageInputSchema>;
export type TranslateOutput = z.output<typeof translateOutputSchema>;
export type DetectLanguageOutput = z.output<typeof detectLanguageOutputSchema>;
