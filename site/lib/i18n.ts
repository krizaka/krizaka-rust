/* i18n: every user-facing string lives in messages/<locale>.json. en.json is the reference: its shape is the TranslationDictionary
   type, a key missing from fr.json fails type-checking, and `npm run lint` runs `krizaka-i18n check messages`. */

import { createI18n } from "@krizaka/i18n";
import en from "@/messages/en.json";
import frMessages from "@/messages/fr.json";
import { DEFAULT_LOCALE, type Locale } from "./locale";

export type TranslationDictionary = typeof en;
const fr: TranslationDictionary = frMessages;

const i18n = createI18n<TranslationDictionary, Locale>({ en, fr }, { defaultLocale: DEFAULT_LOCALE });
export const getDictionary = (locale: Locale): TranslationDictionary => i18n.getDictionary(locale);
