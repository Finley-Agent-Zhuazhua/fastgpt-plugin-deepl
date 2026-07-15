import { createToolHandler, defineToolSet } from '@fastgpt-plugin/sdk-factory';
import { detectLanguage, translateText } from './src/operations';
import {
  detectLanguageInputSchema,
  detectLanguageOutputSchema,
  secretSchema,
  translateInputSchema,
  translateOutputSchema,
  type DeepLSecrets
} from './src/schemas';

function requireApiKey(secrets: DeepLSecrets | undefined): string {
  const apiKey = secrets?.apiKey.trim();
  if (!apiKey) {
    throw new Error('DeepL apiKey secret is required');
  }
  return apiKey;
}

const translateHandler = createToolHandler({
  inputSchema: translateInputSchema,
  outputSchema: translateOutputSchema,
  secretSchema,
  handler: async (input, ctx) => translateText({ ...input, apiKey: requireApiKey(ctx.secrets) })
});

const detectLanguageHandler = createToolHandler({
  inputSchema: detectLanguageInputSchema,
  outputSchema: detectLanguageOutputSchema,
  secretSchema,
  handler: async (input, ctx) => detectLanguage({ ...input, apiKey: requireApiKey(ctx.secrets) })
});

export default defineToolSet({
  manifest: {
    pluginId: 'deepl',
    name: { en: 'DeepL', 'zh-CN': 'DeepL 翻译' },
    description: {
      en: 'Translate text and detect source languages with the DeepL API.',
      'zh-CN': '使用 DeepL API 翻译文本并检测源语言。'
    },
    version: '0.1.0',
    versionDescription: {
      en: 'Initial version with batch translation and source-language detection tools.',
      'zh-CN': '初始版本，支持批量文本翻译和源语言检测。'
    },
    toolDescription: 'Uses the fixed DeepL Free API endpoint. Store the API key as a FastGPT secret; it is sent only in the authorization header and never returned.',
    tutorialUrl: 'https://developers.deepl.com/docs/api-reference/translate',
    tags: ['tools', 'productivity'],
    permission: []
  },
  secretSchema,
  children: [
    {
      id: 'translateText',
      name: { en: 'Translate Text', 'zh-CN': '翻译文本' },
      description: {
        en: 'Translate one or more text segments into a target language.',
        'zh-CN': '将一个或多个文本片段翻译成目标语言。'
      },
      toolDescription: 'Translate up to 50 text segments in one request. The target language should be a DeepL language code such as ZH, EN-US, or DE.',
      handler: translateHandler
    },
    {
      id: 'detectLanguage',
      name: { en: 'Detect Language', 'zh-CN': '检测语言' },
      description: {
        en: 'Detect the source language of one or more text segments.',
        'zh-CN': '检测一个或多个文本片段的源语言。'
      },
      toolDescription: 'DeepL exposes source-language detection as part of translation responses, so this tool translates to the selected target language and returns the detected source language with a preview.',
      handler: detectLanguageHandler
    }
  ]
});
