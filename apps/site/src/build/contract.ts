import { parseInput, reject } from "./json.ts";

type Fields = Record<string, unknown>;
export type Direction = "ltr" | "rtl";
export type Dictionary = { direction: Direction } & Record<typeof labels[number], string>;
const labels = ["language", "skip", "sections", "languages", "preview", "services", "contacts",
  "home", "missing", "recovery"] as const;
export type Dictionaries = Readonly<Record<string, Dictionary>>;
type Destination = { kind: "website" | "email"; href: string };
export type Review = {
  destinations: readonly Destination[];
  origin?: string;
  inputHash?: string;
  dictionaryHash?: string;
  legal?: Readonly<Record<string, "required" | "optional">>;
  hostSegments?: readonly string[];
};

function fields(value: unknown, path: string, required: string[], optional: string[] = []): Fields {
  if (value === null || typeof value !== "object" || Array.isArray(value)) reject(path, "object");
  const result = value as Fields;
  if (Object.keys(result).some(key => !required.includes(key) && !optional.includes(key))) reject(path, "unknown-field");
  for (const key of required) if (!Object.hasOwn(result, key)) reject(path + "." + key, "missing");
  return result;
}
function plain(value: unknown, path: string): string {
  if (typeof value !== "string" || !value.trim() || [...value].length > 4096 ||
      /[\u0000-\u001f\u007f-\u009f\ud800-\udfff]/u.test(value)) reject(path, "text");
  return value;
}
function list(value: unknown, path: string, min: number, max: number): unknown[] {
  if (!Array.isArray(value) || value.length < min || value.length > max) reject(path, "count");
  return value;
}
function tag(value: unknown, path: string) {
  if (typeof value !== "string") reject(path, "locale");
  let canonical: string | undefined;
  try { [canonical] = Intl.getCanonicalLocales(value); } catch { reject(path, "locale"); }
  if (value !== canonical) reject(path, "locale");
  return value;
}
function asciiURL(value: unknown, path: string): string {
  if (typeof value !== "string" || value.length > 2048 || !value || /[^\x21-\x7e]|[%\\]/.test(value)) reject(path, "url");
  return value;
}
function https(raw: string, path: string) {
  let url: URL;
  try { url = new URL(raw); } catch { return reject(path, "url"); }
  if (url.protocol !== "https:" || !url.hostname || url.username || url.password ||
      !raw.startsWith("https://") || raw.slice(8).split(/[/?#]/, 1)[0]?.includes("@")) reject(path, "url");
  return url;
}
function origin(value: unknown, path: string) {
  const raw = asciiURL(value, path);
  const canonical = https(raw, path).origin;
  if (raw !== canonical && raw !== canonical + "/") reject(path, "origin");
  return canonical;
}
function destination(kind: unknown, value: unknown, path: string): Destination {
  const href = asciiURL(value, path + ".href");
  if (kind === "website") {
    if (https(href, path + ".href").href !== href) reject(path + ".href", "canonical");
  } else if (kind === "email") {
    const mailbox = href.slice(7);
    const [local, domain, ...extra] = mailbox.split("@");
    if (!href.startsWith("mailto:") || mailbox.length > 254 || extra.length || !local ||
        local.length > 64 || !/^[A-Za-z0-9_+-]+(?:\.[A-Za-z0-9_+-]+)*$/.test(local) ||
        !domain || domain.length > 253 || !domain.includes(".") ||
        domain.split(".").some(part => !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(part))) {
      reject(path + ".href", "mailbox");
    }
  } else return reject(path + ".kind", "kind");
  return { kind, href };
}

// The deployment owner mounts this private document alongside the reviewed public input.
export function readReview(bytes: Uint8Array): Review {
  const r = fields(parseInput(bytes), "review", ["origin", "destinations", "inputHash", "dictionaryHash", "legal"], ["hostSegments"]);
  const o = origin(r.origin, "review.origin");
  function fingerprint(value: unknown, path: string) {
    if (typeof value !== "string" || value.length !== 64 || /[^0-9a-f]/.test(value)) reject(path, "digest");
    return value;
  }
  const destinations = list(r.destinations, "review.destinations", 1, 16 * 8).map((item, i) => {
    const path = "review.destinations[" + i + "]";
    const d = fields(item, path, ["kind", "href"]);
    return destination(d.kind, d.href, path);
  });
  if (!r.legal || typeof r.legal !== "object" || Array.isArray(r.legal)) reject("review.legal", "object");
  const legal: Record<string, "required" | "optional"> = Object.create(null);
  for (const [key, value] of Object.entries(r.legal)) {
    tag(key, "review.legal");
    if (value !== "optional" && value !== "required") reject("review.legal", "applicability");
    legal[key] = value;
  }
  const hostSegments = "hostSegments" in r ? list(r.hostSegments, "review.hostSegments", 0, 262144).map(value => {
    if (typeof value !== "string" || !value || /[^a-zA-Z0-9._~-]/.test(value)) reject("review.hostSegments", "segment");
    return value;
  }) : [];
  return { origin: o, destinations, legal, hostSegments, inputHash: fingerprint(r.inputHash, "review.inputHash"),
    dictionaryHash: fingerprint(r.dictionaryHash, "review.dictionaryHash") };
}

const reserved = ["api", "assets", "_astro", ".well-known", "robots.txt", "sitemap.xml", "favicon.ico", "404.html", "index.html"];
async function hash(bytes: Uint8Array) {
  const digest = await crypto.subtle.digest("SHA-256", new Uint8Array(bytes));
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
}

export async function validate(bytes: Uint8Array, mode: unknown, dictionaries: Dictionaries, review: Review) {
  if (mode !== "preview" && mode !== "production") reject("mode", "unknown");
  const production = mode === "production";
  const root = fields(parseInput(bytes), "input", ["config", "content"]);
  const c = fields(root.config, "config", ["studioName", "locales", "defaultLocale"], ["canonicalOrigin"]);
  const studioName = plain(c.studioName, "config.studioName");
  const defaultLocale = tag(c.defaultLocale, "config.defaultLocale");
  const claimed = new Set(reserved);
  for (const segment of review.hostSegments ?? []) claimed.add(segment.toLowerCase());
  const registry = list(c.locales, "config.locales", 1, 16).map((item, i) => {
    const path = "config.locales[" + i + "]";
    const record = fields(item, path, ["tag", "direction"]);
    const locale = tag(record.tag, path + ".tag");
    if (claimed.has(locale.toLowerCase())) reject(path + ".tag", "route-collision");
    claimed.add(locale.toLowerCase());
    const ui = Object.hasOwn(dictionaries, locale) ? dictionaries[locale] : undefined;
    if (!ui) reject(path, "dictionary");
    fields(ui, path, ["direction", ...labels]);
    for (const key of labels) plain(ui[key], path + ".dictionary." + key);
    if ((ui.direction !== "ltr" && ui.direction !== "rtl") || ui.direction !== record.direction) reject(path, "direction");
    return { locale, ui, path: locale === defaultLocale ? "/" : "/" + locale + "/" };
  });
  if (!registry.some(r => r.locale === defaultLocale)) reject("config.defaultLocale", "unregistered");
  const suppliedOrigin = "canonicalOrigin" in c ? origin(c.canonicalOrigin, "config.canonicalOrigin") : undefined;
  if (suppliedOrigin && (!review.origin || suppliedOrigin !== origin(review.origin, "review.origin"))) reject("config.canonicalOrigin", "unreviewed");
  if (production && !suppliedOrigin) reject("config.canonicalOrigin", "required-for-publication");
  const reviewed = review.destinations.map((d, i) => destination(d.kind, d.href, "review.destinations[" + i + "]"));
  let needsCopyReview = production;
  const records = list(root.content, "content", registry.length, registry.length).map((item, i) => {
    const p = "content[" + i + "]";
    const r = fields(item, p, ["locale", "title", "description", "heading", "introduction", "services", "contacts"], ["legalNotice"]);
    const locale = tag(r.locale, p + ".locale");
    const entry = registry.find(e => e.locale === locale);
    if (!entry) reject(p + ".locale", "unregistered");
    const ids = new Set<string>();
    const services = list(r.services, p + ".services", production ? 1 : 0, 32).map((item, j) => {
      const path = p + ".services[" + j + "]";
      const s = fields(item, path, ["id", "title", "summary"], ["priceLabel"]);
      const id = s.id;
      if (typeof id !== "string" || id.length > 64 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) ||
          /[^a-z0-9-]/.test(id) || ids.has(id)) reject(path + ".id", "service-id");
      ids.add(id);
      const priceLabel = "priceLabel" in s ? plain(s.priceLabel, path + ".priceLabel") : undefined;
      if (priceLabel) needsCopyReview = true;
      return { id, title: plain(s.title, path + ".title"), summary: plain(s.summary, path + ".summary"), priceLabel };
    });
    const contacts = list(r.contacts, p + ".contacts", production ? 1 : 0, 8).map((item, j) => {
      const path = p + ".contacts[" + j + "]";
      const d = fields(item, path, ["label", "kind", "href"]);
      const dest = destination(d.kind, d.href, path);
      if (!reviewed.some(a => a.kind === dest.kind && a.href === dest.href)) reject(path, "unreviewed");
      return { ...dest, label: plain(d.label, path + ".label") };
    });
    const legalNotice = "legalNotice" in r ? plain(r.legalNotice, p + ".legalNotice") : undefined;
    if (legalNotice) needsCopyReview = true;
    const applicable = review.legal?.[locale];
    if (production && applicable !== "optional" && !(applicable === "required" && legalNotice)) reject(p + ".legalNotice", "legal-review");
    return { ...entry, title: plain(r.title, p + ".title"), description: plain(r.description, p + ".description"),
      heading: plain(r.heading, p + ".heading"), introduction: plain(r.introduction, p + ".introduction"),
      services, contacts, legalNotice };
  });
  const pages = registry.map(entry => {
    const matches = records.filter(r => r.locale === entry.locale);
    if (matches.length !== 1 || !matches[0]) reject("content", "locale-coverage");
    return matches[0];
  });
  const home = pages.find(p => p.locale === defaultLocale)!;
  for (const page of pages) {
    if (page.services.length !== home.services.length || page.services.some((s, i) => home.services[i]?.id !== s.id)) reject("content", "service-sequence");
  }
  if (needsCopyReview && review.inputHash !== await hash(bytes)) reject("review.input", "unreviewed");
  if (production && review.dictionaryHash !== await hash(new TextEncoder().encode(JSON.stringify(registry.map(r => r.ui))))) reject("review.dictionary", "unreviewed");
  const inventory = [...pages.map(page => page.path.slice(1) + "index.html"), "404.html"];
  if (production) inventory.push("sitemap.xml");
  return { studioName, defaultLocale, pages, origin: production ? suppliedOrigin : undefined, preview: !production, inventory };
}
export type Site = Awaited<ReturnType<typeof validate>>;
export type Page = Site["pages"][number];
export function lookup(site: Site, tag?: string) {
  return site.pages.find(p => p.locale === tag) ?? site.pages.find(p => p.locale === site.defaultLocale)!;
}
