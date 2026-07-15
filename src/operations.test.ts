import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildTranslateRequest, DEEPL_API_BASE_URL } from './client';
import { detectLanguage, translateText } from './operations';
import { secretSchema, translateInputSchema } from './schemas';

const apiKey = 'unit-test-deepl-key';

function json(body: unknown, status = 200, statusText = 'OK'): Response {
  return new Response(JSON.stringify(body), { status, statusText, headers: { 'Content-Type': 'application/json' } });
}

afterEach(() => vi.restoreAllMocks());

describe('DeepL schemas and request construction', () => {
  it('requires a secret API key and validates bounded text input', () => {
    expect(() => secretSchema.parse({ apiKey: 'short' })).toThrow();
    expect(secretSchema.parse({ apiKey }).apiKey).toBe(apiKey);
    expect(() => translateInputSchema.parse({ text: [], targetLang: 'ZH' })).toThrow();
    expect(translateInputSchema.parse({ text: ['hello'], targetLang: 'zh-cn' }).targetLang).toBe('zh-cn');
  });

  it('uses the fixed DeepL endpoint and keeps the API key out of the request body and URL', () => {
    const request = buildTranslateRequest({
      text: ['Hello'],
      targetLang: 'zh-cn',
      sourceLang: 'en',
      formality: 'more',
      preserveFormatting: true,
      splitSentences: 'nonewlines',
      apiKey
    });

    expect(request.url.origin).toBe(DEEPL_API_BASE_URL);
    expect(request.url.pathname).toBe('/v2/translate');
    expect(request.body).toEqual({
      text: ['Hello'],
      target_lang: 'ZH-CN',
      source_lang: 'EN',
      formality: 'more',
      preserve_formatting: true,
      split_sentences: 'nonewlines'
    });
    expect(JSON.stringify(request.body)).not.toContain(apiKey);
  });
});

describe('DeepL API operations', () => {
  it('normalizes translation responses and sends the auth header', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(json({
      translations: [
        { detected_source_language: 'EN', text: '你好' },
        { text: '世界' }
      ]
    }));

    await expect(translateText({ text: ['Hello', 'world'], targetLang: 'ZH', apiKey })).resolves.toEqual({
      success: true,
      translations: [
        { detectedSourceLanguage: 'EN', text: '你好' },
        { text: '世界' }
      ]
    });

    const [url, init] = fetchMock.mock.calls[0]!;
    expect(String(url)).toBe('https://api-free.deepl.com/v2/translate');
    expect(init?.method).toBe('POST');
    expect(init?.headers).toMatchObject({ Authorization: `DeepL-Auth-Key ${apiKey}` });
    expect(String(init?.body)).not.toContain(apiKey);
  });

  it('uses translation responses for source-language detection', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(json({
      translations: [{ detected_source_language: 'DE', text: 'Hello' }]
    }));

    await expect(detectLanguage({ text: ['Guten Tag'], targetLang: 'en', apiKey })).resolves.toEqual({
      success: true,
      targetLang: 'EN',
      detections: [{ index: 0, detectedSourceLanguage: 'DE', translatedPreview: 'Hello' }]
    });
  });

  it('reports HTTP, malformed JSON, and malformed response errors', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(json({ message: 'quota exceeded' }, 456, 'Unknown'))
      .mockResolvedValueOnce(new Response('not-json', { status: 200 }))
      .mockResolvedValueOnce(json({ translations: [{ text: 42 }] }));
    const input = { text: ['hello'], targetLang: 'DE', apiKey };

    await expect(translateText(input)).rejects.toThrow(/quota exceeded/);
    await expect(translateText(input)).rejects.toThrow(/not valid JSON/);
    await expect(translateText(input)).rejects.toThrow(/index 0 did not contain text/);
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });
});
