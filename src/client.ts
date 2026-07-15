import type { TranslateInput } from './schemas';

export const DEEPL_API_BASE_URL = 'https://api-free.deepl.com';

type TranslateRequestInput = Omit<TranslateInput, 'sourceLang'> & { sourceLang?: string | undefined; apiKey: string };

export function buildTranslateRequest(input: TranslateRequestInput): { url: URL; body: Record<string, unknown> } {
  const body: Record<string, unknown> = {
    text: input.text,
    target_lang: input.targetLang.trim().toUpperCase()
  };

  if (input.sourceLang?.trim()) body.source_lang = input.sourceLang.trim().toUpperCase();
  if (input.formality) body.formality = input.formality;
  if (input.preserveFormatting !== undefined) body.preserve_formatting = input.preserveFormatting;
  if (input.splitSentences) body.split_sentences = input.splitSentences;

  return {
    url: new URL('/v2/translate', DEEPL_API_BASE_URL),
    body
  };
}

export async function requestTranslation(input: TranslateRequestInput): Promise<unknown> {
  const { url, body } = buildTranslateRequest(input);
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `DeepL-Auth-Key ${input.apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  });
  const responseText = await response.text();

  if (!response.ok) {
    throw new Error(`DeepL request failed (${response.status} ${response.statusText}): ${responseText.slice(0, 500) || 'empty response'}`);
  }

  try {
    return JSON.parse(responseText) as unknown;
  } catch {
    throw new Error('DeepL response was not valid JSON');
  }
}
