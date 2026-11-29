import assert from "node:assert/strict";
import test from "node:test";
import { validate, lookup, readReview } from "../../apps/site/src/build/contract.ts";
import { parseInput, maxBytes } from "../../apps/site/src/build/json.ts";
import { fixture, bytes, review, model, dictionaries, rtlFixture } from "./fixtures.mjs";

const invalid = async (change, options = {}) => {
  const input = fixture();
  const policy = review(input);
  change(input, policy);
  await assert.rejects(validate(bytes(input), options.mode ?? "preview", options.resources ?? dictionaries, policy),
    err => /^(?:input|config|content|review|mode)[a-zA-Z0-9.[\]]* \/ [a-z-]+$/.test(err.message));
};

test("bounded strict UTF-8 JSON, decoded duplicate keys, safe names and diagnostics", async () => {
  const input = fixture();
  const policy = review(input);
  const encoded = bytes(input);
  const limit = Buffer.alloc(maxBytes, 32);
  encoded.copy(limit);
  await validate(limit, "preview", dictionaries, policy);
  for (const bad of [Buffer.concat([limit, Buffer.from(" ")]), Buffer.from([0xc0, 0xaf]),
    Buffer.from([0xed, 0xa0, 0x80]), ...['{', '[]x','[1,]', '{"a":1,}', '01', '"\\x78"',
      '{"a":1,"a":2}', '{"x":[{"key":1,"k\\u0065y":2}]}', '"' + '\\udfff' + '"',
      '[{"\\ud800":0}]', "[".repeat(1000), '{"__proto__":null,"__proto__":{}}'].map(s => Buffer.from(s))]) {
    await assert.rejects(validate(bad, "preview", dictionaries, policy), /^Error: input \/ [a-z-]+$/);
  }
  for (const key of ['"heading"', '"he\\u0061ding"']) {
    const duplicate = encoded.toString("utf8").replace('"heading":', key + ':"Other","heading":');
    await assert.rejects(validate(Buffer.from(duplicate), "preview", dictionaries, policy),
      { message: "input / duplicate-key" });
  }
  const parsed = parseInput(Buffer.from('{"__proto__":{"marker":1},"constructor":{"n":1},"q":"a\\\"b\\\\c"}'));
  assert.equal(Object.getPrototypeOf(parsed), Object.prototype);
  assert.equal({}.marker, undefined);
  assert.equal(parsed.q, 'a"b\\c');
  for (const name of ["private-value-41", "__proto__", "constructor", "prototype", "mode", "approvals"]) {
    await invalid(d => Object.defineProperty(d.config, name, {value: true, enumerable: true}));
  }
  for (const field of ["mode", "approvals"]) await invalid(d => { d[field] = "production"; });
});

test("text, service identifiers, structural types and inclusive collection limits", async () => {
  const d = fixture();
  d.content[0].heading = "🟦".repeat(4096);
  for (const rec of d.content) {
    rec.services = Array.from({length: 32}, (_, i) => ({...rec.services[0], id: i === 0 ? "a".repeat(64) : "s-" + i}));
    rec.contacts = Array.from({length: 8}, () => rec.contacts[0]);
  }
  await model(d);
  for (const value of ["🟦".repeat(4097), "  ", "", "\u007f", "\u009f", "x\n", "\ud800", null, 1, [], {}]) {
    await invalid(d => { d.content[0].heading = value; });
  }
  for (const id of ["", "a".repeat(65), "-x", "x--a", "x-", "É", "abc\n", "x\u2028", "3_4", "a.b"]) {
    await invalid(d => { for (const rec of d.content) rec.services[0].id = id; });
  }
  for (const change of [d => { delete d.content[1].heading; }, d => { d.content[1].services[0].priceLabel = null; },
    d => { d.content[0].services = Array(33).fill(d.content[0].services[0]); },
    d => { d.content[1].contacts = Array(9).fill(d.content[1].contacts[0]); },
    d => { d.content[0].contacts[0].label = " "; }, d => { d.content[0].services[0].summary = false; },
    d => { d.content[0].services[0].extra = "hidden"; }, d => { d.config.studioName = []; },
    d => { d.content[1].contacts = {}; }]) await invalid(change);
});

test("locale coverage, full default lookup, resource direction and output collisions", async () => {
  const d = fixture();
  const site = await model(d);
  assert.deepEqual(site.pages.map(p => p.path), ["/", "/fr/"]);
  assert.equal(lookup(site, "de"), site.pages[0]);
  assert.equal(lookup(site, "fr").description, d.content[1].description);
  const rtl = await model(rtlFixture());
  assert.equal(lookup(rtl, "ar").ui.direction, "rtl");
  const tags = ["en","fr","de","es","pt","it","nl","sv","da","fi","pl","cs","hu","is","ro","tr"];
  const resources = Object.fromEntries(tags.map(tag => [tag, dictionaries.en]));
  d.config.locales = tags.map(tag => ({tag, direction: "ltr"}));
  d.content = tags.map(locale => ({...d.content[0], locale}));
  await model(d, "preview", review(d, resources), resources);
  d.config.locales.push({tag: "no", direction: "ltr"});
  await assert.rejects(model(d, "preview", review(d, resources), resources), /count/);
  for (const change of [d => { d.config.locales = []; }, d => { d.config.defaultLocale = "de"; },
    d => { d.config.locales[1].tag = "en"; }, d => { d.config.locales[0].tag = "en-us"; },
    d => { d.config.locales[1].tag = "fr-CA"; }, d => { d.config.locales[1].direction = "rtl"; },
    d => { d.config.locales[0].tag = "api"; }, (d,p) => { p.hostSegments = ["FR"]; },
    (d,p) => { p.hostSegments = ["EN"]; }, d => { d.content.pop(); },
    d => { d.content.push(d.content[0]); }, d => { d.content[1] = d.content[0]; },
    d => { d.content[1].locale = "de"; }]) await invalid(change);
  const broken = structuredClone(dictionaries);
  delete broken.fr.preview;
  await assert.rejects(model(fixture(), "preview", review(fixture()), broken), /missing/);
});

test("catalog sequence, production minima, exact content and dictionary review, price and legal", async () => {
  const d = fixture();
  await model(d, "production");
  d.content[1].services[0].priceLabel = "Prix fictif";
  d.content[1].legalNotice = "Mention fictive";
  const p = review(d);
  p.legal.fr = "required";
  const site = await model(d, "production", p);
  assert.equal(site.pages[0].services[0].priceLabel, undefined);
  assert.equal(site.pages[1].legalNotice, "Mention fictive");
  d.content[1].introduction += "!";
  await assert.rejects(model(d, "production", p), /unreviewed/);
  await assert.rejects(model(d, "preview", p), /unreviewed/);
  for (const change of [d => { d.content[1].contacts = []; }, (d,p) => { delete p.legal.fr; },
    (d,p) => { p.legal.fr = "required"; }, (d,p) => { delete p.dictionaryHash; },
    (d,p) => { delete p.inputHash; }, d => { delete d.config.canonicalOrigin; },
    d => { for (const r of d.content) r.services = []; }]) await invalid(change, {mode:"production"});
  const changedDictionary = structuredClone(dictionaries);
  changedDictionary.fr.skip += " !";
  await assert.rejects(model(fixture(), "production", review(fixture()), changedDictionary), /unreviewed/);
  for (const r of d.content) r.services.push({...r.services[0], id: "design"});
  await model(d);
  d.content[1].services.reverse();
  await assert.rejects(model(d), /sequence/);
  for (const change of [d => { d.content[1].services = []; }, d => { d.content[1].services[0].id = "design"; },
    d => { d.content[0].services.push(d.content[0].services[0]); },
    d => { d.content[1].services.push({...d.content[1].services[0], id:"design"}); }]) await invalid(change);
});

test("trusted mode, origin lexical and review checks, empty preview", async () => {
  const d = fixture();
  for (const mode of [undefined, null, "", "staging"]) await assert.rejects(validate(bytes(d), mode, dictionaries, review(d)), /mode/);
  for (const raw of ["http://site.invalid", "https://site.invalid/path", "https://site.invalid/?",
    "https://site.invalid/#", "https://@site.invalid", "https://user@site.invalid", "https://SITE.invalid",
    "https://site.invalid:443", "https://site.invalid/%2e", "https:\\\\site.invalid", "https://site.invalid//",
    "https://unapproved.invalid", null]) await invalid(d => { d.config.canonicalOrigin = raw; });
  d.config.canonicalOrigin += "/";
  assert.equal((await model(d)).origin, undefined);
  assert.equal((await model(d, "production")).origin, "https://site.invalid");
  delete d.config.canonicalOrigin;
  for (const r of d.content) { r.services = []; r.contacts = []; }
  assert.equal((await model(d)).pages[0].services.length, 0);
  await assert.rejects(model(d, "production"));
});

test("raw destinations and reviewed set share exact canonical validation", async () => {
  const check = async (kind, href, approved) => {
    const d = fixture(), p = review(d);
    d.content[0].contacts = [{kind, href, label:"Example"}];
    if (approved) p.destinations.push({kind, href});
    return model(d, "preview", p);
  };
  const website = "https://example.invalid/contact";
  for (const href of [website + "/", website + "?src=a", website + "#team", "https://other.invalid/contact"]) {
    await assert.rejects(check("website", href, false), /unreviewed/);
    await check("website", href, true);
  }
  for (const href of ["//example.invalid/contact","http://example.invalid/contact","https://@example.invalid/",
    "https://a:b@example.invalid/","https://example.invalid","https://example.invalid:443/contact",
    "https://example.invalid/a/../contact","https://example.invalid/./contact","https://EXAMPLE.invalid/contact",
    "HTTPS://example.invalid/","https://example.invalid/%41", website + "\\", website + " ",
    website + "\u0000", website + "é", "https:///example.invalid/", "https://"]) {
    await assert.rejects(check("website", href, true));
  }
  const longest = (website + "/").padEnd(2048, "a");
  await check("website", longest, true);
  await assert.rejects(check("website", longest + "a", true));
  await check("website", "https://example.invalid:8443/Contact?a=2&a=1#team", true);
  const email = "mailto:Equipe+demo@example.invalid";
  assert.equal((await check("email", email, false)).pages[0].contacts[0].href, email);
  await assert.rejects(check("email", email.toLowerCase(), false), /unreviewed/);
  for (const href of [email+"?",email+"?subject=Hello",email+"#",email+" ","MAILTO:a@a.io",
    "mailto:a@EXAMPLE.invalid","mailto:a@localhost","mailto:a@a..io","mailto:a@-x.io","mailto:a@x-.io",
    "mailto:a@x_y.io","mailto:a@a.io,b@b.io","mailto:A <a@a.io>","mailto:a@@a.io","mailto:.a@a.io",
    "mailto:a..b@a.io","mailto:a.@a.io", ...["a,b","a%2Cb","a%252Cb","a%0Db","a;b","a:b","a/b","a b"].map(s => "mailto:"+s+"@a.io"),
    "mailto:a@"+"a".repeat(64)+".io","mailto:"+"a".repeat(65)+"@a.io"]) await assert.rejects(check("email", href, true));
  const domain = ["a".repeat(63),"b".repeat(63),"c".repeat(61)].join(".");
  const maxMailbox = "mailto:" + "a".repeat(64) + "@" + domain;
  assert.equal(maxMailbox.length - 7, 254);
  await check("email", maxMailbox, true);
  await assert.rejects(check("email", maxMailbox+"d", true));
  await invalid((d,p) => { p.destinations.push({kind:"email",href:website}); });
  await invalid(d => { d.content[1].contacts[0].kind = "website"; });
});

test("private release document binds exact bytes and dictionaries", async () => {
  const d = fixture(), p = review(d);
  const policy = readReview(bytes(p));
  await model(d, "production", policy);
  for (const change of [p => { delete p.origin; }, p => { p.inputHash = "invalid"; },
    p => { p.destinations[0].href = "wrong"; }, p => { p.legal.en = null; },
    p => { p.approvals = true; }, p => { p.hostSegments = ["a/b"]; }]) {
    const broken = structuredClone(p);
    change(broken);
    assert.throws(() => readReview(bytes(broken)));
  }
});
