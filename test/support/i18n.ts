// api.i18n over one locale table, as core gives it: a key the table lacks
// shows as the English, placeholders filled. It records every key asked for,
// in any language.

import type { SafelightAPI } from "../../src/safelight";

type Values = Readonly<Record<string, string | number>>;

const fill = (text: string, values?: Values): string =>
  text.replace(/\{(\w+)\}/g, (token, name: string) => (values?.[name] === undefined ? token : String(values[name])));

export function fakeI18n(language = "en", messages: Readonly<Record<string, string>> = {}) {
  const asked = new Set<string>();
  const t = (key: string, values?: Values): string => {
    asked.add(key);
    return fill(messages[key] ?? key, values);
  };
  const i18n: SafelightAPI["i18n"] = {
    t,
    useT: () => t,
    language: () => language,
    useLanguage: () => language,
    onChange: () => () => undefined,
  };
  return { i18n, asked };
}
