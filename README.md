# FastGPT DeepL Plugin

DeepL translation and source-language detection toolset for FastGPT. It uses the fixed DeepL Free API endpoint (`https://api-free.deepl.com`) and never accepts a user-provided endpoint.

## Tools

### `translateText`

Translate one or more text segments in a single request.

Inputs:

- `text`: 1-50 non-empty text segments, up to 30,000 characters each.
- `targetLang`: DeepL target language code such as `ZH`, `EN-US`, or `DE`.
- `sourceLang`: optional source language code; omit it for DeepL detection.
- `formality`: optional `default`, `more`, `less`, `prefer_more`, or `prefer_less`.
- `preserveFormatting`: optional formatting preservation flag.
- `splitSentences`: optional DeepL mode `0`, `1`, or `nonewlines`.

### `detectLanguage`

Detect the source language for one or more text segments. DeepL does not expose a separate detection endpoint; this tool sends a translation request to the selected preview target language (default `EN`) and returns DeepL's `detected_source_language` together with the translated preview.

Inputs:

- `text`: 1-50 text segments.
- `targetLang`: preview target language, default `EN`.

## Secrets

- `apiKey`: DeepL API key. Add it to FastGPT secrets; do not put it in source code, README examples, or request URLs.

## Security and error handling

- Requests go only to `https://api-free.deepl.com/v2/translate`.
- The API key is sent only in the `DeepL-Auth-Key` authorization header and is never returned in tool output.
- HTTP failures, invalid JSON, and malformed translation responses are reported as actionable errors.
- Unit tests mock the network and cover request construction, response parsing, missing data, and HTTP failures. No live credential integration test is included.

## Development

```bash
pnpm install --ignore-workspace
pnpm run type-check
pnpm test
pnpm build
pnpm check
pnpm run pack
```

`pnpm run pack` creates the FastGPT `.pkg` artifact after a successful build/check.
