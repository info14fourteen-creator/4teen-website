import { ungzip } from "pako";
import { compressedLocalization } from "../content/localization-runtime";

type LocaleContent = Record<string, unknown>;

const decodedLocales = new Map<string, LocaleContent>();

function getLocaleContent(locale: string): LocaleContent | undefined {
  if (!Object.hasOwn(compressedLocalization, locale)) return undefined;

  const decoded = decodedLocales.get(locale);
  if (decoded) return decoded;

  // Decode one locale on first use to limit cold-start CPU in Cloudflare.
  const bytes = atob(compressedLocalization[locale]);
  const compressed = new Uint8Array(bytes.length);
  for (let index = 0; index < bytes.length; index++) {
    compressed[index] = bytes.charCodeAt(index);
  }
  const content = JSON.parse(new TextDecoder().decode(ungzip(compressed))) as LocaleContent;

  decodedLocales.set(locale, content);
  return content;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

// Translations are JSON, while page content can also contain formatters and
// other runtime values. Merge translated strings onto the English object so
// those executable values are never erased by serialization.
function mergeLocalizedContent<T>(fallback: T, translated: unknown): T {
  if (translated === undefined) {
    return fallback;
  }

  if (Array.isArray(fallback) && Array.isArray(translated)) {
    return fallback.map((item, index) =>
      mergeLocalizedContent(item, translated[index]),
    ) as T;
  }

  if (isRecord(fallback) && isRecord(translated)) {
    const merged: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(fallback)) {
      merged[key] = mergeLocalizedContent(value, translated[key]);
    }
    return merged as T;
  }

  return translated as T;
}

export function getGeneratedPageContent<T>(
  locale: string,
  page: string,
  fallback: T,
): T {
  return mergeLocalizedContent(fallback, getLocaleContent(locale)?.[page]);
}

export function getGeneratedGlobalContent<T>(
  locale: string,
  section: "chrome" | "nav" | "search",
  fallback: T,
): T {
  const globalContent = getLocaleContent(locale)?.global as
    | Record<string, unknown>
    | undefined;

  return mergeLocalizedContent(fallback, globalContent?.[section]);
}
