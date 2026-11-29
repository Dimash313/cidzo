import type { Dictionaries } from "../build/contract.ts";

export const dictionaries = {
  ru: {
    direction: "ltr", language: "Русский", skip: "К основному содержанию", sections: "Разделы",
    languages: "Язык страницы", preview: "Внутренний просмотр · тестовое содержание",
    services: "Направления", contacts: "Контакты", home: "На главную",
    missing: "Страница не найдена", recovery: "Проверьте адрес или вернитесь на главную страницу студии.",
  },
} satisfies Dictionaries;
