export const maxBytes = 262144;

export function reject(path: string, category: string): never {
  throw new Error(path + " / " + category);
}

// Keys must be compared after decoding, while both occurrences are still visible.
// The deepest valid record is a service/contact object. Cap malformed nesting too.
export function parseInput(bytes: Uint8Array): unknown {
  if (bytes.byteLength > maxBytes) reject("input", "size");
  let source: string;
  try {
    source = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes);
  } catch {
    return reject("input", "encoding");
  }
  let offset = 0;
  const malformed = (): never => reject("input", "json");
  const whitespace = /[\x20\t\n\r]*/y;
  const primitive = /(?:true|false|null|-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?)/y;
  function skip() {
    whitespace.lastIndex = offset;
    whitespace.exec(source);
    offset = whitespace.lastIndex;
  }
  function take(symbol: string) {
    skip();
    if (source[offset] !== symbol) return false;
    offset++;
    return true;
  }
  function string(): string {
    const start = offset;
    if (source[offset++] !== '"') return malformed();
    while (offset < source.length) {
      const ch = source[offset++];
      if (ch === "\\") offset++;
      if (ch !== '"') continue;
      let decoded: string;
      try {
        decoded = JSON.parse(source.slice(start, offset));
      } catch {
        return malformed();
      }
      if (/[\uD800-\uDFFF]/u.test(decoded)) reject("input", "surrogate");
      return decoded;
    }
    return malformed();
  }
  function value(depth: number): unknown {
    if (depth > 6) reject("input", "depth");
    skip();
    if (source[offset] === '"') return string();
    if (take("{")) {
      const entries = new Map<string, unknown>();
      if (!take("}")) {
        do {
          skip();
          const key = string();
          if (entries.has(key)) reject("input", "duplicate-key");
          if (!take(":")) malformed();
          entries.set(key, value(depth + 1));
        } while (take(","));
        if (!take("}")) malformed();
      }
      return Object.fromEntries(entries);
    }
    if (take("[")) {
      const list: unknown[] = [];
      if (!take("]")) {
        do { list.push(value(depth + 1)); } while (take(","));
        if (!take("]")) malformed();
      }
      return list;
    }
    primitive.lastIndex = offset;
    const match = primitive.exec(source);
    if (!match) return malformed();
    offset = primitive.lastIndex;
    return JSON.parse(match[0]);
  }
  const parsed = value(0);
  skip();
  if (offset !== source.length) malformed();
  return parsed;
}
