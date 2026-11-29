import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { validate } from "../../apps/site/src/build/contract.ts";

const contract = readFileSync(new URL("../../docs/backend/static-content-config.md", import.meta.url), "utf8");
const example = contract.match(/^```json\n([\s\S]+?)\n```$/m);
if (!example) throw new Error("fixture / missing");
export const fixture = () => JSON.parse(example[1]);
export const dictionaries = {
  en: { direction: "ltr", language: "English", skip: "Skip to content", sections: "Sections",
    languages: "Languages", preview: "Internal preview · sample content", services: "Services",
    contacts: "Contacts", home: "Home", missing: "Page not found", recovery: "Return to the home page." },
  fr: { direction: "ltr", language: "Français", skip: "Aller au contenu", sections: "Rubriques",
    languages: "Langues", preview: "Aperçu interne · contenu fictif", services: "Services",
    contacts: "Contacts", home: "Accueil", missing: "Page introuvable", recovery: "Revenir à la page d’accueil." },
  kk: { direction: "ltr", language: "Қазақша", skip: "Мазмұнға өту", sections: "Бөлімдер",
    languages: "Тілдер", preview: "Ішкі қаралым · сынақ мәтіні", services: "Бағыттар",
    contacts: "Байланыс", home: "Басты бет", missing: "Бет табылмады", recovery: "Басты бетке оралыңыз." },
  ar: { direction: "rtl", language: "العربية", skip: "انتقل إلى المحتوى", sections: "الأقسام",
    languages: "اللغات", preview: "معاينة داخلية · محتوى تجريبي", services: "الخدمات",
    contacts: "التواصل", home: "الرئيسية", missing: "الصفحة غير موجودة", recovery: "العودة إلى الصفحة الرئيسية." },
};
export const bytes = value => Buffer.from(JSON.stringify(value));
const sha = data => createHash("sha256").update(data).digest("hex");
export function review(input, resources = dictionaries) {
  return {
    destinations: fixture().content.flatMap(r => r.contacts.map(({kind, href}) => ({kind, href}))),
    origin: "https://site.invalid",
    inputHash: sha(bytes(input)),
    dictionaryHash: sha(bytes(input.config.locales.map(l => resources[l.tag]))),
    legal: Object.fromEntries(input.config.locales.map(l => [l.tag, "optional"])),
  };
}
export function model(input = fixture(), mode = "preview", policy = review(input), resources = dictionaries) {
  return validate(bytes(input), mode, resources, policy);
}
export function rtlFixture() {
  const input = fixture();
  input.config.locales.push({tag: "ar", direction: "rtl"});
  input.content.push({locale: "ar", title: "مثال تجريبي", description: "دليل تجريبي", heading: "تصميم تجريبي",
    introduction: "نموذج لاختبار عرض المحتوى.", services: [{id: "web", title: "موقع", summary: "صفحة تجريبية."}], contacts: []});
  return input;
}
