import assert from "node:assert/strict";
import { createHash, createPublicKey, verify } from "node:crypto";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";

const directory = resolve(process.argv[2]);
const read = (name) => readFileSync(join(directory, name));
const json = (name) => JSON.parse(read(name).toString("utf8"));
const digest = (algorithm, bytes, encoding = "hex") =>
  createHash(algorithm).update(bytes).digest(encoding);
const keyId = "SHA256:DhQ8wR5APBvFHLF/+Tc+AYvPOdTpcIDqOhxsBHRwC7U";
const keys = json("registry-keys.json").keys.filter((key) => key.keyid === keyId);
assert.equal(keys.length, 1, "expected pinned npm registry key");
const keyBytes = Buffer.from(keys[0].key, "base64");
// The registry key ID uses its own fingerprint representation. Pin the DER
// bytes separately, independently sourced from nodejs/corepack config.json:
// 7e613b84b079411cb9eab1f90b254597fb9ef70c.
assert.equal(keys[0].key, "MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEY6Ya7W++7aUPzvMTrezH6Ycx3c+HOKYCcNGybJZSCJq/fd7Qa8uuAKtdIkUQtQiEKERhAmE5lMMJhP8OkDOa2g==");
assert.equal(digest("sha256", keyBytes, "base64"), "+xkKRiEjRDUAy822UZYj5xeenzjYStTpNity0raLYsE=");
assert.equal(keys[0].keytype, "ecdsa-sha2-nistp256");
const key = createPublicKey({ key: keyBytes, format: "der", type: "spki" });
assert.equal(key.asymmetricKeyType, "ec");
assert.equal(key.asymmetricKeyDetails.namedCurve, "prime256v1");

const packages = [
  {
    name: "pnpm", version: "11.29.0", file: "pnpm.tgz",
    sha512: "d913f9b37cd5fe6780052e809774edabb7bdcf69a6e6d9b8fd3b38bc052fa8a7d891b6c201a38fb504a07ffce2e5e8c262ef54fb8f57db62f22d353a30bc8a96",
    size: 5877560,
  },
  {
    name: "typescript", version: "5.9.3", file: "typescript.tgz",
    sha512: "8e5d6f6733c38a72ebf5e52ddc9feded5e8580d130f508ef04f772b33f4a7d00c3e357d0ac2d98e2f290762694a454f86d795bd511e12e9a7cc2d9ba3394e04b",
    size: 4377468,
  },
];

for (const pkg of packages) {
  const metadata = json(pkg.name + ".json");
  const bytes = read(pkg.file);
  const integrity = "sha512-" + Buffer.from(pkg.sha512, "hex").toString("base64");
  assert.equal(bytes.length, pkg.size);
  assert.equal(digest("sha512", bytes), pkg.sha512);
  assert.equal(metadata.name, pkg.name);
  assert.equal(metadata.version, pkg.version);
  assert.equal(metadata.dist.tarball, "https://registry.npmjs.org/" + pkg.name + "/-/" + pkg.name + "-" + pkg.version + ".tgz");
  assert.equal(metadata.dist.integrity, integrity);
  const signatures = metadata.dist.signatures.filter((sig) => sig.keyid === keyId);
  assert.equal(signatures.length, 1);
  const signed = Buffer.from(pkg.name + "@" + pkg.version + ":" + integrity);
  const signature = Buffer.from(signatures[0].sig, "base64");
  assert.ok(verify("sha256", signed, key, signature), "invalid npm signature");
  assert.equal(verify("sha256", Buffer.concat([signed, Buffer.from("!")]), key, signature), false);
  if (pkg.name === "typescript") {
    assert.equal(metadata.gitHead, "c63de15a992d37f0d6cec03ac7631872838602cb");
    assert.equal(digest("sha256", bytes), "10e108c9cf7d5f2879053dff18515fb405abf2ccef63eaaf017d9c571687a1d3");
    const lock = readFileSync("pnpm-lock.yaml", "utf8");
    assert.ok(lock.includes("resolution: {integrity: " + integrity + "}"));
  }
  console.log("PROVENANCE registry-signature=PASS package=" + pkg.name + "@" + pkg.version + " bytes=" + bytes.length + " sha512=" + pkg.sha512 + " key=" + keyId);
}

// Use Sigstore and its TUF trust root from the signature-verified Node distribution.
// Do not install or execute pnpm/TypeScript to verify their own origin.
const npmRoot = join(dirname(dirname(process.execPath)), "lib/node_modules/npm");
const require = createRequire(join(npmRoot, "package.json"));
const verifierPath = require.resolve("sigstore");
assert.ok(verifierPath.startsWith(npmRoot + "/node_modules/"), "unexpected Sigstore implementation");
const sigstore = require(verifierPath);
const predicateType = "https://slsa.dev/provenance/v1";
const entries = json("pnpm-attestations.json").attestations.filter((entry) => entry.predicateType === predicateType);
assert.equal(entries.length, 1, "expected one pnpm release provenance bundle");
const bundle = entries[0].bundle;
assert.equal(bundle.dsseEnvelope.payloadType, "application/vnd.in-toto+json");
const workflow = "https://github.com/pnpm/pnpm/.github/workflows/release.yml@refs/tags/v11.29.0";
const policy = {
  certificateIssuer: "https://token.actions.githubusercontent.com",
  certificateIdentityURI: workflow,
  tlogThreshold: 1,
  ctLogThreshold: 1,
  tufCachePath: join(directory, "sigstore-cache"),
  retry: { retries: 1 },
  timeout: 15000,
};
await sigstore.verify(bundle, policy);
const statement = JSON.parse(Buffer.from(bundle.dsseEnvelope.payload, "base64").toString("utf8"));
assert.equal(statement._type, "https://in-toto.io/Statement/v1");
assert.equal(statement.predicateType, predicateType);
assert.equal(statement.subject.length, 1);
assert.equal(statement.subject[0].name, "pkg:npm/pnpm@11.29.0");
assert.equal(statement.subject[0].digest.sha512, packages[0].sha512);
const definition = statement.predicate.buildDefinition;
assert.equal(definition.buildType, "https://slsa-framework.github.io/github-actions-buildtypes/workflow/v1");
assert.equal(definition.externalParameters.workflow.repository, "https://github.com/pnpm/pnpm");
assert.equal(definition.externalParameters.workflow.path, ".github/workflows/release.yml");
assert.equal(definition.externalParameters.workflow.ref, "refs/tags/v11.29.0");
assert.ok(definition.resolvedDependencies.some((dependency) =>
  dependency.uri === "git+https://github.com/pnpm/pnpm@refs/tags/v11.29.0" &&
  dependency.digest.gitCommit === "2939f3827a5cfc0de8d1c4b678c7fae58a04cb9e"));
assert.equal(statement.predicate.runDetails.metadata.invocationId, "https://github.com/pnpm/pnpm/actions/runs/45020304413/attempts/3");
console.log("PROVENANCE pnpm-slsa=PASS issuer=" + policy.certificateIssuer + " workflow=" + workflow + " source=2939f3827a5cfc0de8d1c4b678c7fae58a04cb9e");

// The verified tarball is inspected as data, not imported or executed.
// Exact CLI digest plus two disjoint minimatch regions and four named walker
// methods bind the source backports to the artifact. These are static checks.
const cli = execFileSync("tar", ["-xOzf", join(directory, "pnpm.tgz"), "package/dist/pnpm.mjs"], { maxBuffer: 64 * 1024 * 1024 });
const cliHash = digest("sha256", cli);
assert.equal(cliHash, "5c9072ac7e8f6b464f3dac32ef7105ef90d708f65700d55822301d2fae3e9086");
const lines = cli.toString("utf8").split("\n");
// esbuild renames local variables; bind guards to the actual method
// parameter and the local destructured braceExpandMax alias, not source names.
const identifier = "[A-Za-z_$][A-Za-z0-9_$]*";
const escapeRegex = (value) => value.replace(/[.*+?^$\{\}()|[\]\\]/g, "\\$&");
function methodIn(region, name) {
  const header = new RegExp("^([ ]*)" + name + "\\s*\\(([^)]*)\\)\\s*\\{", "m");
  const match = header.exec(region);
  assert.ok(match, "missing method " + name);
  const rest = region.slice(match.index + match[0].length);
  const close = new RegExp("^" + match[1] + "\\}", "m").exec(rest);
  assert.ok(close, "missing method end " + name);
  const args = match[2].split(",").map((argument) => argument.trim());
  assert.ok(args.every((argument) => new RegExp("^" + identifier + "$").test(argument)), "unexpected method parameter");
  return { args, body: rest.slice(0, close.index) };
}
function inspectMinimatch(region) {
  const first = methodIn(region, "firstPhasePreProcess");
  const second = methodIn(region, "secondPhasePreProcess");
  assert.equal(first.args.length, 1);
  assert.equal(second.args.length, 1);
  const local = new RegExp("\\{\\s*braceExpandMax(?:\\s*:\\s*(" + identifier + "))?\\s*=\\s*(?:100_000|100000|1e5)\\s*\\}\\s*=\\s*this\\.options").exec(first.body);
  assert.ok(local, "missing braceExpandMax default binding");
  const max = escapeRegex(local[1] || "braceExpandMax");
  const firstParam = escapeRegex(first.args[0]);
  const secondParam = escapeRegex(second.args[0]);
  const expansion = new RegExp(firstParam + "\\.length\\s*>=\\s*" + max + "\\b[^;\\n]*\\)\\s*(?:\\{\\s*)?continue\\s*;");
  const dedup = new RegExp("if\\s*\\(\\s*" + secondParam + "\\.length\\s*>\\s*(?:1000|1e3)\\s*\\)\\s*(?:\\{\\s*)?return\\s+" + secondParam + "\\b");
  const expansionMatch = expansion.exec(first.body);
  const dedupMatch = dedup.exec(second.body);
  assert.ok(expansionMatch, "missing expansion cap bound to method parameter");
  assert.ok(dedupMatch, "missing large-set return bound to method parameter");
  return [expansionMatch[0], dedupMatch[0]];
}
for (const [label, start, end] of [
  ["standalone", 64160, 64420],
  ["embedded-glob", 361600, 361840],
]) {
  const region = lines.slice(start - 1, end).join("\n");
  const guards = inspectMinimatch(region);
  for (const guard of guards) {
    assert.throws(() => inspectMinimatch(region.replace(guard, "false;")));
  }
  console.log("BACKPORT AUD-007 " + label + " expansion/dedup=PASS negative-controls=PASS lines=" + start + "-" + end);
  console.log("BACKPORT guard evidence " + guards.join(" ; "));
}
const walker = lines.slice(363800 - 1, 364010).join("\n");
for (const method of ["walkCB", "walkCB2", "walkCBSync", "walkCB2Sync"]) {
  const { args, body } = methodIn(walker, method);
  assert.equal(args.length, method.includes("2") ? 4 : 3);
  const cb = escapeRegex(args[args.length - 1]);
  // The bundler may combine the two adjacent upstream early returns:
  // childrenIgnored(target) OR aborted. Require an independent abort
  // condition (never AND) and the actual callback parameter as return value.
  const aborted = "this\\.signal\\?\\.aborted";
  const ignored = "this\\.#" + identifier + "\\(\\s*" + escapeRegex(args[0]) + "\\s*\\)";
  const condition = "(?:" + aborted + "|" + ignored + "\\s*\\|\\|\\s*" + aborted + "|" + aborted + "\\s*\\|\\|\\s*" + ignored + ")";
  const abortReturn = new RegExp("if\\s*\\(\\s*" + condition + "\\s*\\)\\s*(?:\\{\\s*)?return\\s+" + cb + "\\s*\\(\\s*\\)");
  const guard = abortReturn.exec(body);
  if (!guard) {
    console.log("BACKPORT diagnostic " + method + " " + body.slice(0, 600).replace(/\s+/g, " "));
  }
  assert.ok(guard, "missing immediate abort return in " + method);
  assert.ok(!abortReturn.test(body.replace(guard[0], "false;")), "negative control did not remove guard");
  console.log("BACKPORT AUD-006 " + method + " abort-return=PASS negative-control=PASS " + guard[0]);
}
console.log("PROVENANCE pnpm-cli-sha256=" + cliHash + " static-backport-checks=PASS");
